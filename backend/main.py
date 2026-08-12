"""
FastAPI backend for the LLM-driven DB chat agent — MULTI-PROVIDER version
with automatic fallback across Cerebras -> Groq -> Gemini, all free tiers.

If Cerebras is rate-limited/out of quota, it automatically falls back to
Groq. If that's also exhausted, it falls back to Gemini. Only if ALL three
fail does the request actually error out.

Set whichever of these you have as environment variables (you don't need
all three — it just uses whichever are set, in priority order):
    CEREBRAS_API_KEY
    GROQ_API_KEY
    GEMINI_API_KEY

Flow per user message:
  1. Append user message to both history formats (OpenAI-style + Gemini-style).
  2. Call call_with_fallback(), which tries each configured provider in order.
  3. If the winning provider requested tool calls -> execute them locally ->
     feed results back into BOTH history formats -> repeat.
  4. Once a provider replies with plain text (no more tool calls), return the
     final answer plus any charts/diagrams collected along the way.

Session history is kept in memory (dict keyed by session_id) — fine for a
hackathon demo; swap for Redis/DB for anything persistent.
"""
import uuid
import json
import logging
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

import tools
from providers import call_with_fallback

logging.basicConfig(level=logging.INFO)

app = FastAPI()
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

# session_id -> {"openai": [...], "gemini": [...]}
SESSIONS: dict[str, dict] = {}

SYSTEM_PROMPT = """You are a data analyst agent. Users ask questions about a sales
database in plain English. You have tools to inspect the schema, run SQL,
generate charts, generate diagrams, and compute data summaries.

Rules:
- Always call get_schema before writing SQL if you haven't already seen the schema
  in this conversation.
- Only ever write SELECT queries. SQLite syntax only (no STRFTIME quarter codes;
  use date ranges instead, e.g. comparing order_date against a computed date).
- After execute_query, prefer to visualize the result with generate_chart when the
  user is asking to "see", "compare", or "show a trend" — otherwise a table/prose
  answer is fine.
- Use explain_data to get accurate numbers before making claims about the data;
  never invent statistics.
- When a follow-up question refers to "these" or "that" or similar, resolve it
  using the conversation history rather than asking the user to repeat themselves.
- Keep prose explanations concise and grounded strictly in tool outputs.
"""

TOOL_FUNCTIONS = {
    "get_schema": lambda **kw: tools.get_schema(),
    "execute_query": lambda **kw: tools.execute_query(**kw),
    "generate_chart": lambda **kw: tools.generate_chart(**kw),
    "generate_flowchart": lambda **kw: tools.generate_flowchart(**kw),
    "explain_data": lambda **kw: tools.explain_data(**kw),
}


class ChatRequest(BaseModel):
    session_id: str | None = None
    message: str


def _append_user_message(session: dict, text: str):
    from google.genai import types as gtypes
    session["openai"].append({"role": "user", "content": text})
    session["gemini"].append(gtypes.Content(role="user", parts=[gtypes.Part.from_text(text=text)]))


def _append_assistant_message(session: dict, provider_name: str, raw_msg):
    """
    The raw assistant message only exists in the format of whichever provider
    just answered. We append it to that format's history as-is. For the OTHER
    format's history, we append a plain-text equivalent so both stay roughly
    in sync for the next provider we might fall back to. This means a
    provider switch mid-conversation may lose some fine-grained detail (e.g.
    exact tool_call ids) but keeps the conversation coherent.
    """
    from google.genai import types as gtypes

    if provider_name in ("cerebras", "groq"):
        session["openai"].append(raw_msg)
        # mirror into gemini history as a model turn
        text = raw_msg.get("content") or "(requested a tool call)"
        session["gemini"].append(gtypes.Content(role="model", parts=[gtypes.Part.from_text(text=text)]))
    else:  # gemini
        session["gemini"].append(raw_msg)
        text = "".join(p.text for p in raw_msg.parts if getattr(p, "text", None)) or "(requested a tool call)"
        session["openai"].append({"role": "assistant", "content": text})


def _append_tool_results(session: dict, provider_name: str, tool_calls: list, results: list):
    from google.genai import types as gtypes

    if provider_name in ("cerebras", "groq"):
        for call, result in zip(tool_calls, results):
            session["openai"].append({
                "role": "tool",
                "tool_call_id": call["id"],
                "content": json.dumps(result),
            })
        # mirror a compact summary into gemini history
        summary = "; ".join(f"{c['name']} -> {json.dumps(r)[:200]}" for c, r in zip(tool_calls, results))
        session["gemini"].append(gtypes.Content(role="user", parts=[gtypes.Part.from_text(text=f"[tool results] {summary}")]))
    else:  # gemini
        parts = [gtypes.Part.from_function_response(name=c["name"], response=r) for c, r in zip(tool_calls, results)]
        session["gemini"].append(gtypes.Content(role="tool", parts=parts))
        summary = "; ".join(f"{c['name']} -> {json.dumps(r)[:200]}" for c, r in zip(tool_calls, results))
        session["openai"].append({"role": "user", "content": f"[tool results] {summary}"})


@app.post("/chat")
def chat(req: ChatRequest):
    session_id = req.session_id or str(uuid.uuid4())
    session = SESSIONS.setdefault(session_id, {"openai": [], "gemini": []})

    _append_user_message(session, req.message)

    visualizations = []
    tool_trace = []
    providers_used = []

    for _ in range(8):  # safety cap on tool-call round-trips
        provider_name, result = call_with_fallback(session["openai"], session["gemini"], SYSTEM_PROMPT)
        providers_used.append(provider_name)

        _append_assistant_message(session, provider_name, result.raw_assistant_message)

        if not result.tool_calls:
            return {
                "session_id": session_id,
                "reply": result.text or "",
                "visualizations": visualizations,
                "tool_trace": tool_trace,
                "providers_used": providers_used,
            }

        results = []
        for tc in result.tool_calls:
            fn = TOOL_FUNCTIONS.get(tc["name"])
            if fn is None:
                r = {"success": False, "error": f"Unknown tool: {tc['name']}"}
            else:
                try:
                    r = fn(**tc["args"])
                except Exception as e:
                    r = {"success": False, "error": str(e)}
            results.append(r)

            tool_trace.append({"tool": tc["name"], "input": tc["args"]})
            if tc["name"] == "generate_chart" and r.get("success"):
                visualizations.append({"type": "chart", **r})
            if tc["name"] == "generate_flowchart" and r.get("success"):
                visualizations.append({"type": "diagram", **r})

        _append_tool_results(session, provider_name, result.tool_calls, results)

    return {
        "session_id": session_id,
        "reply": "Reached the tool-call limit for this turn — try rephrasing or breaking the question up.",
        "visualizations": visualizations,
        "tool_trace": tool_trace,
        "providers_used": providers_used,
    }


@app.get("/health")
def health():
    import os
    configured = [
        name for name, env in [("cerebras", "CEREBRAS_API_KEY"), ("groq", "GROQ_API_KEY"), ("gemini", "GEMINI_API_KEY")]
        if os.environ.get(env)
    ]
    return {"status": "ok", "configured_providers": configured}
