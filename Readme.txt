Zodiac AI — Multi-Agent Analytics Platform

Zodiac AI is an enterprise-grade AI analytics and chat platform designed for multi-agent workflows, interactive data visualization, and live query execution.

Key Architectural Highlights

Frontend: Built with React 18, TypeScript, Vite, Tailwind CSS, TanStack Router, and Shadcn UI components. Features real-time rendering for Plotly charts, interactive agent execution flows, and responsive chat UI states.  
ZIP
+ 1

Backend: Powered by Python and FastAPI to orchestrate multi-agent workflows. Features dynamic schema building, database integration via SQLite (sales.db), and customizable LLM model providers.  
ZIP
+ 1

System Architecture

                      +-----------------------------+
                      |   React + TypeScript UI     |
                      |        (Zodiac AI)          |
                      +--------------+--------------+
                                     |
                                REST / WebSocket
                                     v
                      +-----------------------------+
                      |    FastAPI Engine           |
                      |   (Backend Service)         |
                      +-------+-------------+-------+
                              |             |
                     LLM Tools|             | SQLite / ORM
                              v             v
                     +----------------+  +----------+
                     |  Agent Flow &  |  | Sales    |
                     | Provider Tools |  | Database |
                     +----------------+  +----------+
Repository Structure
.
├── zodiac-star-chat-main/          # Zodiac AI Frontend Application
│   ├── src/
│   │   ├── components/
│   │   │   ├── chat/              # Chat UI, Agent Flow & Chart Renderers
│   │   │   └── ui/                # UI primitives
│   │   ├── hooks/                 # Custom React hooks
│   │   ├── lib/                   # API utilities & error handling
│   │   └── routes/                # TanStack file-based routing
│   ├── package.json
│   └── vite.config.ts
│
└── hackathon-starter/             # Zodiac AI Backend & Data Engine
    ├── backend/
    │   ├── main.py                # FastAPI server entrypoint
    │   ├── providers.py           # LLM provider abstractions
    │   ├── tools.py               # Tool execution handlers
    │   └── tool_schemas.py        # Dynamic tool schema definitions
    └── data/
        ├── create_db.py           # Database initialization script
        └── sales.db               # SQLite database
Getting Started
Prerequisites
Node.js (v18+) or Bun

Python (v3.10+)

1. Backend Setup
Bash
cd hackathon-starter

# Create and activate virtual environment
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Initialize database
python data/create_db.py

# Launch FastAPI server
uvicorn backend.main:app --reload --port 8000
2. Frontend Setup
Bash
cd zodiac-star-chat-main

# Install dependencies
bun install   # Or npm install

# Start development server
bun dev       # Or npm run dev
The application will be running at http://localhost:5173.

Core Capabilities
Multi-Agent Orchestration: Inspect agent reasoning steps, execution graphs, and tool calls in real time.

Dynamic Data Visualization: Integrated Plotly.js charts rendered automatically based on agent responses.

Database Querying: Execute dynamic SQL queries against structured business data seamlessly.