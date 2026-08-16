# 🔮 Zodiac AI

**A conversational agent that talks to your database — and answers with tables, live charts, and diagrams, not guesses.**

---

## Table of Contents

- [🌟 Executive Summary & Vision](#-executive-summary--vision)
- [🧰 Tech Stack](#-tech-stack)
- [🤖 Agent Framework & Multi-Provider AI Architecture](#-agent-framework--multi-provider-ai-architecture)
- [🛠️ The 5 Agent Tools](#️-the-5-agent-tools)
  - [1. get_schema](#1-get_schema)
  - [2. execute_query](#2-execute_query)
  - [3. generate_chart](#3-generate_chart)
  - [4. generate_flowchart](#4-generate_flowchart)
  - [5. explain_data](#5-explain_data)
- [🗄️ Database Architecture & Dataset Details](#️-database-architecture--dataset-details)
- [🚀 Getting Started](#-getting-started)
  - [1. Clone Repository & Install Dependencies](#1-clone-repository--install-dependencies)
  - [2. Configure Environment Variables](#2-configure-environment-variables)
  - [3. Verify & Seed Database](#3-verify--seed-database)
  - [4. Launch Development Servers](#4-launch-development-servers)
- [⚙️ Environment Configuration Guide](#️-environment-configuration-guide)
- [🧪 Valid Query Categories & Sample Prompts](#-valid-query-categories--sample-prompts)
- [📁 Project Directory Layout](#-project-directory-layout)
- [📄 License](#-license)

---

## 🌟 Executive Summary & Vision

Traditional BI tools require non-technical stakeholders to depend on data
engineering teams to write SQL, build dashboards, and prepare static
reports. **Zodiac AI** removes that friction by acting as an autonomous,
conversational interface sitting directly on top of a relational database.

By combining deterministic multi-tool orchestration with real generative
explanation, Zodiac AI lets users ask complex analytical questions —
like *"Show me the top 5 products by revenue and chart it"* — and get an
immediate, multi-modal answer back:

1. **Exact, safe, read-only SQL statements** — every query is validated
   before it ever touches the database.
2. **Interactive Plotly visualizations** (bar, line, pie, scatter).
3. **Live Mermaid diagrams** (entity-relationship diagrams, process flows,
   decision trees).
4. **Grounded explanations** — numeric summaries computed from the actual
   data, never invented by the model.

---

## 🧰 Tech Stack

| Layer | Technology | Notes |
|---|---|---|
| Frontend framework | React + [TanStack Start](https://tanstack.com/start) | File-based routing, SSR-ready |
| Styling | Tailwind CSS + shadcn/ui | Dark theme, blue accent palette |
| Charts | Plotly.js (`react-plotly.js`) | Bar, line, pie, scatter |
| Diagrams | Mermaid.js | ER diagrams, flowcharts, decision trees |
| Icons | Lucide React | Lightweight icon suite |
| Animation | Framer Motion | Page transitions, message animations |
| Backend framework | FastAPI (Python) | Async, auto-generated OpenAPI docs |
| Database | SQLite | Sample sales dataset — customers, products, orders, order_items |
| AI providers | Cerebras · Groq · Gemini | Free-tier, automatic multi-provider fallback |
| Validation | Pydantic | Request/response schema validation |

---

## 🤖 Agent Framework & Multi-Provider AI Architecture

Zodiac AI implements a multi-provider LLM pipeline in `backend/providers.py`.
The agent loop (`backend/main.py`) runs iteratively, feeding tool results
back to the model for up to 8 steps per turn until it produces a final
answer.

```
[ User Message ]
       │
       ▼
┌─────────────────────────┐
│   FastAPI /chat route     │
└────────────┬─────────────┘
             │
             ▼
┌─────────────────────────┐
│  Multi-Provider Fallback   │
│         Router              │
│                              │
│  1. Cerebras (fastest)      │
│  2. Groq (fast)              │
│  3. Gemini (fallback)        │
└────────────┬─────────────┘
             │
             ▼
┌─────────────────────────┐
│      Agent Tool Loop        │
│   (max 8 steps, temp = 0)   │
└────────────┬─────────────┘
             │
   ┌─────────┼──────────┬─────────────┬──────────────┐
   ▼         ▼          ▼             ▼              ▼
get_schema execute_query generate_chart generate_flowchart explain_data
             │
             ▼
      SQLite Database
```

If the active provider hits a free-tier rate limit, quota error, auth
failure, or server error, the router automatically retries the same
request on the next provider in the chain — the user never sees a failure
unless all three are exhausted simultaneously. Only one provider key is
required for the app to run; additional keys widen the safety margin.

Every `/chat` response includes a `providers_used` field showing exactly
which provider(s) answered that turn, and `/health` reports which
providers currently have valid keys configured.

---

## 🛠️ The 5 Agent Tools

Defined in `backend/tools.py` (implementations) and `backend/tool_schemas.py`
(schemas, provided in both OpenAI-compatible and Gemini-native formats).

### 1. `get_schema`

- **Description:** Introspects the SQLite database via `PRAGMA` — returns
  all tables, their columns, column types, and foreign key relationships.
  Always called before the model writes SQL against a schema it hasn't
  seen yet in the current conversation.
- **Parameters:** none
- **Return format:**
```json
{
  "success": true,
  "schema": {
    "products": {
      "columns": [{ "name": "product_id", "type": "INTEGER", "primary_key": true }, ...],
      "foreign_keys": []
    }
  }
}
```

### 2. `execute_query`

- **Description:** Executes a read-only SQL query. Statements that aren't
  `SELECT` — `DROP`, `DELETE`, `UPDATE`, `INSERT`, `ALTER`, `TRUNCATE`,
  `ATTACH` — are rejected at the code level before reaching the database,
  not just filtered by prompt instruction.
- **Parameters:**
```python
{
  "sql": str  # a single valid SQL SELECT statement
}
```
- **Return format:** `{ "success": true, "columns": [...], "rows": [...], "row_count": int }`

### 3. `generate_chart`

- **Description:** Converts tabular data (typically `execute_query`'s
  `rows`) into an interactive Plotly chart.
- **Parameters:**
```python
{
  "chart_type": Literal["bar", "line", "pie", "scatter"],
  "data": list[dict],
  "x_field": str,
  "y_field": str,
  "title": str | None
}
```
- **Return format:** Plotly figure JSON (`chart_json`) hydrated client-side by `ChartRenderer.tsx`.

### 4. `generate_flowchart`

- **Description:** Generates Mermaid diagram source for entity-relationship
  diagrams, process flows, or decision trees.
- **Parameters:**
```python
{
  "diagram_type": Literal["er", "flow", "decision"],
  "spec": dict  # shape depends on diagram_type — see tools.py docstring
}
```
- **Return format:** Mermaid syntax string (`mermaid`) rendered client-side by `DiagramRenderer.tsx`.

### 5. `explain_data`

- **Description:** Computes real statistics (min, max, avg, sum per numeric
  column, row count) so the model's prose explanation is grounded in actual
  numbers instead of guesses.
- **Parameters:**
```python
{
  "data": list[dict],
  "context": str | None  # what this data represents
}
```
- **Return format:** `{ "success": true, "row_count": int, "numeric_summary": {...} }`

---

## 🗄️ Database Architecture & Dataset Details

A sample sales dataset (`data/sales.db`), generated by `data/create_db.py`:

| Table | Description |
|---|---|
| `customers` | Customer records with region and signup date |
| `products` | Product catalog with category and unit price |
| `orders` | Order headers linked to customers, spanning a full year |
| `order_items` | Line items linking orders to products with quantities |

Enough relational structure to exercise joins, ER diagrams, and
time-series charts. Regenerate anytime with:

```bash
cd data
python create_db.py
```

---

## 🚀 Getting Started

### Prerequisites

- **Python:** 3.10 or higher
- **Node.js:** v18 or higher
- **npm:** v9.0.0 or higher

### 1. Clone Repository & Install Dependencies

```bash
git clone https://github.com/YourUsername/zodiac-ai.git
cd zodiac-ai

# Backend
cd backend
pip install fastapi uvicorn plotly pandas python-multipart cerebras_cloud_sdk groq google-genai
cd ..

# Frontend
npm install
```

### 2. Configure Environment Variables

Set at least one AI provider key (see [Environment Configuration Guide](#️-environment-configuration-guide) below).

**PowerShell:**
```powershell
$env:CEREBRAS_API_KEY="your-key-here"
```

**macOS/Linux:**
```bash
export CEREBRAS_API_KEY="your-key-here"
```

### 3. Verify & Seed Database

```bash
cd data
python create_db.py
cd ..
```

### 4. Launch Development Servers

**Terminal 1 — backend:**
```bash
cd backend
python -m uvicorn main:app --reload --port 8000
```

**Terminal 2 — frontend:**
```bash
npm run dev
```

Check `http://localhost:8000/health` to confirm which providers were
detected, then open the frontend URL printed in Terminal 2.

---

## ⚙️ Environment Configuration Guide

Zodiac AI needs **at least one** of the following. All three are free tier,
no credit card required. Configuring more than one enables automatic
fallback if a provider's quota runs out.

| Variable | Provider | Get a key |
|---|---|---|
| `CEREBRAS_API_KEY` | Cerebras (fastest, 1M tokens/day free) | [cloud.cerebras.ai](https://cloud.cerebras.ai) |
| `GROQ_API_KEY` | Groq (fast, generous free tier) | [console.groq.com](https://console.groq.com) |
| `GEMINI_API_KEY` | Google Gemini (fallback) | [aistudio.google.com/apikey](https://aistudio.google.com/apikey) |

Priority order (first configured key tried first) is set in
`backend/providers.py` → `PROVIDER_CHAIN`.

---

## 🧪 Valid Query Categories & Sample Prompts

```
What tables are in the database?
Show me the top 5 products by revenue
Now show me the trend for these products over the last year
Draw an ER diagram of the schema
Give me a pie chart of revenue by category
```

The second prompt above is a genuine multi-turn test — "these products"
resolves correctly only because the full conversation, including prior
tool calls, is replayed to the model each turn.

---

## 📁 Project Directory Layout

```
zodiac-ai/
├── backend/
│   ├── main.py              # FastAPI app + agent loop
│   ├── providers.py          # multi-provider fallback router
│   ├── tool_schemas.py       # tool schemas (OpenAI + Gemini formats)
│   └── tools.py               # implementations of all 5 agent tools
├── data/
│   ├── create_db.py          # generates the sample SQLite database
│   └── sales.db                # sample database file
├── src/
│   ├── components/chat/
│   │   ├── ChatApp.tsx        # main chat page shell
│   │   ├── ChatMessage.tsx    # message bubble rendering
│   │   ├── ChatInput.tsx      # message composer
│   │   ├── ChartRenderer.tsx  # Plotly chart hydration
│   │   ├── DiagramRenderer.tsx # Mermaid diagram hydration
│   │   ├── PlotlyChart.tsx    # low-level Plotly wrapper
│   │   ├── AgentFlow.tsx      # tool-call trace UI
│   │   └── Sidebar.tsx        # session sidebar
│   ├── lib/
│   │   ├── api.ts              # frontend → backend API client
│   │   └── error-reporting.ts # runtime error logging
│   └── routes/                  # landing page + /chat route
└── public/
    └── zodiac-mark.png        # logo
```

---

## 📄 License

Distributed under the MIT License.
