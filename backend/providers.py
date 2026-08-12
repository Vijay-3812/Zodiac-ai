"""
Multi-provider LLM abstraction with automatic fallback.

Each provider is tried in order (Cerebras -> Groq -> Gemini by default).
If a provider's call fails for a retryable reason (rate limit, quota
exceeded, auth error, timeout, server error), we move to the next one
automatically. If ALL providers fail, we raise so the caller can show a
real error instead of hanging forever.

Each provider function takes the conversation history in ITS OWN native
format and returns a normalized dict:
    {
        "text": str | None,              # final answer text, if no tool calls
        "tool_calls": [                  # list of requested tool calls, if any
            {"id": str, "name": str, "args": dict}, ...
        ],
        "raw_assistant_message": <provider-native message to append to history>,
    }

Because Cerebras/Groq share message history format (OpenAI-style) and
Gemini uses its own (google-genai types.Content), the caller keeps TWO
separate history lists — one per format family — and only the currently
active provider's history actually gets used/extended each turn. See
main.py for how these are kept in sync.
"""
import os
import json
import logging
from dataclasses import dataclass

logger = logging.getLogger("providers")

# Exceptions that mean "try the next provider" rather than "crash".
# We check by string content since each SDK has its own exception classes,
# and this keeps the fallback logic simple and provider-agnostic.
RETRYABLE_SIGNS = (
    "429", "rate limit", "quota", "resource_exhausted", "resource exhausted",
    "500", "502", "503", "504", "timeout", "unavailable", "overloaded",
    "401", "403", "invalid api key", "authentication",
)


def _is_retryable(exc: Exception) -> bool:
    msg = str(exc).lower()
    return any(sign in msg for sign in RETRYABLE_SIGNS)


@dataclass
class ProviderResult:
    text: str | None
    tool_calls: list[dict]
    raw_assistant_message: object


# ---------------------------------------------------------------------------
# Cerebras (OpenAI-compatible)
# ---------------------------------------------------------------------------
def call_cerebras(history_openai: list, tools_openai: list, system_prompt: str) -> ProviderResult:
    from cerebras.cloud.sdk import Cerebras

    api_key = os.environ.get("CEREBRAS_API_KEY")
    if not api_key:
        raise RuntimeError("CEREBRAS_API_KEY not set")

    client = Cerebras(api_key=api_key)
    messages = history_openai
    if not messages or messages[0].get("role") != "system":
        messages = [{"role": "system", "content": system_prompt}] + messages

    response = client.chat.completions.create(
        model="llama-3.3-70b",
        messages=messages,
        tools=tools_openai,
        tool_choice="auto",
    )
    msg = response.choices[0].message
    tool_calls = []
    if msg.tool_calls:
        for call in msg.tool_calls:
            try:
                args = json.loads(call.function.arguments)
            except json.JSONDecodeError:
                args = {}
            tool_calls.append({"id": call.id, "name": call.function.name, "args": args})

    return ProviderResult(
        text=msg.content,
        tool_calls=tool_calls,
        raw_assistant_message=msg.model_dump(exclude_none=True),
    )


# ---------------------------------------------------------------------------
# Groq (OpenAI-compatible)
# ---------------------------------------------------------------------------
def call_groq(history_openai: list, tools_openai: list, system_prompt: str) -> ProviderResult:
    from groq import Groq

    api_key = os.environ.get("GROQ_API_KEY")
    if not api_key:
        raise RuntimeError("GROQ_API_KEY not set")

    client = Groq(api_key=api_key)
    messages = history_openai
    if not messages or messages[0].get("role") != "system":
        messages = [{"role": "system", "content": system_prompt}] + messages

    response = client.chat.completions.create(
        model="llama-3.3-70b-versatile",
        messages=messages,
        tools=tools_openai,
        tool_choice="auto",
    )
    msg = response.choices[0].message
    tool_calls = []
    if msg.tool_calls:
        for call in msg.tool_calls:
            try:
                args = json.loads(call.function.arguments)
            except json.JSONDecodeError:
                args = {}
            tool_calls.append({"id": call.id, "name": call.function.name, "args": args})

    return ProviderResult(
        text=msg.content,
        tool_calls=tool_calls,
        raw_assistant_message=msg.model_dump(exclude_none=True),
    )


# ---------------------------------------------------------------------------
# Gemini (its own format)
# ---------------------------------------------------------------------------
def call_gemini(history_gemini: list, tools_gemini: list, system_prompt: str) -> ProviderResult:
    from google import genai
    from google.genai import types

    api_key = os.environ.get("GEMINI_API_KEY")
    if not api_key:
        raise RuntimeError("GEMINI_API_KEY not set")

    client = genai.Client(api_key=api_key)
    config = types.GenerateContentConfig(system_instruction=system_prompt, tools=tools_gemini)

    response = client.models.generate_content(
        model="gemini-3.5-flash",
        contents=history_gemini,
        config=config,
    )
    candidate_content = response.candidates[0].content

    tool_calls = []
    for fc in (response.function_calls or []):
        tool_calls.append({"id": fc.name, "name": fc.name, "args": dict(fc.args) if fc.args else {}})

    return ProviderResult(
        text=response.text if not tool_calls else None,
        tool_calls=tool_calls,
        raw_assistant_message=candidate_content,
    )


# ---------------------------------------------------------------------------
# Provider registry + fallback order
# ---------------------------------------------------------------------------
# Order matters: first entry is tried first. Reorder this list to change
# priority (e.g. put Groq first if you want to save Cerebras quota).
PROVIDER_CHAIN = [
    ("cerebras", call_cerebras, "openai"),
    ("groq", call_groq, "openai"),
    ("gemini", call_gemini, "gemini"),
]


def call_with_fallback(history_openai: list, history_gemini: list, system_prompt: str) -> tuple[str, "ProviderResult"]:
    """
    Tries each configured provider in order. Returns (provider_name, ProviderResult)
    from the first one that succeeds. Raises RuntimeError if all fail.
    """
    from tool_schemas import TOOLS_OPENAI_FORMAT, TOOLS_GEMINI_FORMAT

    errors = []
    for name, fn, fmt in PROVIDER_CHAIN:
        key_env = {"cerebras": "CEREBRAS_API_KEY", "groq": "GROQ_API_KEY", "gemini": "GEMINI_API_KEY"}[name]
        if not os.environ.get(key_env):
            logger.info(f"Skipping {name}: {key_env} not set")
            continue

        try:
            if fmt == "openai":
                result = fn(history_openai, TOOLS_OPENAI_FORMAT, system_prompt)
            else:
                result = fn(history_gemini, TOOLS_GEMINI_FORMAT, system_prompt)
            logger.info(f"Provider {name} succeeded")
            return name, result
        except Exception as e:
            logger.warning(f"Provider {name} failed: {e}")
            errors.append(f"{name}: {e}")
            if not _is_retryable(e):
                # Non-retryable (e.g. a bug in our own request) — still try
                # the next provider rather than crashing, but log it clearly.
                logger.warning(f"{name} error did not match known retryable patterns, trying next provider anyway")
            continue

    raise RuntimeError(
        "All configured providers failed or none are configured. Details: " + " | ".join(errors)
    )
