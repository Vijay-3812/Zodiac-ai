<div align="center">

<img src="assets/zodiac-hero.svg" alt="Zodiac  ai — animated identity" width="100%" />

**ASK YOUR DATA ANYTHING** · TABLES, CHARTS & DIAGRAMS — NOT GUESSES

</div>

<img src="assets/rule.svg" alt="" width="100%" />

## 01 / IDENTITY & MOTION

A dry-brush crosshair set inside a 72-tick optical reticle. An editorial serif paired with an industrial grotesque. The name **Zodiac  ai** is drawn as true vector outlines — each letter traces its contour in Trojan blue, fills from the baseline, then takes a single calibrated specular pass. The dot of the `i` in `ai` is the Zodiac crosshair itself.

<div align="center">

<img src="assets/zodiac-wordmark.svg" alt="Zodiac  ai — animated wordmark" width="760" />
<br/><br/>
<img src="assets/zodiac-mark.svg" alt="Zodiac  ai — animated emblem" width="132" />

</div>

| Specification | Value |
| :--- | :--- |
| Primary | `Trojan Blue` · `#1D62FF` |
| Signal | `Signal Blue` · `#62A3FF` |
| Depth | `Deep Blue` · `#0A2A75` |
| Ground | `Obsidian Black` · `#02050B` |
| Display | `Instrument Serif` — *Zodiac* |
| Monogram | `Syne 800` — **ai** |
| Technical | `IBM Plex Mono` — labels & coordinates |
| Motion | contour trace → baseline wipe → reticle lock → specular pass |

All identity SVGs are self-contained: embedded vector paths, embedded brush artwork, no scripts and no external requests, so they animate directly inside GitHub's image renderer and honour `prefers-reduced-motion`.

<details>
<summary><code>scripts/generate-identity.mjs</code> — regenerate the identity assets</summary>

Vector glyph outlines live in `assets/wordmark-paths.json`, the brush crosshair in `assets/zodiac-mark.png`, and the OFL-licensed source fonts in `assets/fonts/`. Run:

```sh
node scripts/generate-identity.mjs
```

This rebuilds `assets/zodiac-hero.svg`, `assets/zodiac-wordmark.svg`, `assets/zodiac-mark.svg`, `assets/zodiac-architecture.svg`, `assets/rule.svg` and `assets/social-preview.svg`.

</details>

<img src="assets/rule.svg" alt="" width="100%" />

## 02 / THE SYSTEM

**Zodiac  ai** is a conversational analytics agent that sits on top of a relational database. It translates plain-language questions into SQL, executes them against the warehouse, keeps context across turns, and returns the answer with interactive charts and flow diagrams rendered inline — so the result arrives already explained.

| Layer | Stack |
| :--- | :--- |
| Frontend | React 19, TypeScript, Vite, TanStack Router, Tailwind CSS, Shadcn UI |
| Visualization | Plotly.js figures, Mermaid diagrams, inline agent execution flows |
| Backend | Python, FastAPI (`backend/main.py`) |
| Data | SQLite (`data/sales.db`), dynamic schema introspection |
| Intelligence | Multi-provider LLM abstraction with deterministic tool orchestration |

<img src="assets/rule.svg" alt="" width="100%" />

## 03 / ARCHITECTURE

<img src="assets/zodiac-architecture.svg" alt="Zodiac  ai system architecture" width="100%" />

## 04 / AGENT TOOLS

| Tool | Purpose |
| :--- | :--- |
| `get_schema` | Introspects tables, columns and relationships before querying |
| `execute_query` | Runs dynamically generated SQL against the warehouse |
| `generate_chart` | Produces Plotly figure JSON from query results |
| `generate_flowchart` | Emits Mermaid diagram source for schemas and pipelines |
| `explain_data` | Composes the natural-language explanation of the result |

## 05 / QUICKSTART

**1. Backend**

```sh
cd backend
python -m venv venv && source venv/bin/activate
pip install -r requirements.txt
python ../data/create_db.py
uvicorn backend.main:app --reload --port 8000
```

**2. Frontend**

```sh
cd frontend
npm install
npm run dev
```

The UI runs at `http://localhost:5173` and talks to the FastAPI engine on port `8000`.

## 06 / API CONTRACT

```http
POST /chat
Content-Type: application/json
```

```json
{
  "session_id": null,
  "message": "Show me the top 5 products by revenue and chart it"
}
```

```json
{
  "session_id": "string",
  "reply": "string",
  "visualizations": [
    { "type": "chart", "chart_json": "<plotly figure JSON>" },
    { "type": "diagram", "mermaid": "<mermaid diagram source>" }
  ],
  "tool_trace": [{ "tool": "string", "input": {} }]
}
```

## 07 / REPOSITORY LAYOUT

```text
.
├── assets/                 # Animated identity, architecture diagram, OFL fonts
├── scripts/                # Identity asset generator
├── backend/                # FastAPI engine, providers, tool schemas & handlers
│   ├── main.py
│   ├── providers.py
│   ├── tool_schemas.py
│   └── tools.py
├── data/                   # SQLite dataset & seed script
│   ├── create_db.py
│   └── sales.db
├── frontend/               # React + TypeScript application
│   └── src/
│       ├── components/     # UI primitives, landing, chat, charts & diagrams
│       ├── lib/            # API client & utilities
│       └── routes/         # TanStack Router routes
├── Readme.md.txt
└── Readme.txt
```

<img src="assets/rule.svg" alt="" width="100%" />

<p align="center"><code>TROJAN BLUE / OBSIDIAN BLACK</code> · CONVERSATIONAL ANALYTICS · ZODIAC  AI</p>
