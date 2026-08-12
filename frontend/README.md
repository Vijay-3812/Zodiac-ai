# Zodiac AI Chat

Build a React + Vite frontend for my AI agent called "Zodiac AI". This connects to a

FastAPI backend I already have running at http://localhost:8000 with a single endpoint:

POST /chat

  body: { "session_id": string | null, "message": string }

  response: {

    "session_id": string,

    "reply": string,

    "visualizations": [

      { "type": "chart", "chart_json": "<plotly figure JSON string>" },

      { "type": "diagram", "mermaid": "<mermaid diagram source string>" }

    ],

    "tool_trace": [ { "tool": string, "input": object } ]

  }

=== BRAND ===

- Name: "Zodiac AI"

- Logo: a minimalist black crosshair/compass mark (circle + cross, brushstroke style) —

  I'll provide the actual image file, use it as the logo mark in the nav/header and as a

  favicon. Recolor or treat it as a monochrome icon that fits a blue-accent dark theme

  (e.g. render it in white or the accent blue via a mask/filter, don't just paste it on

  a black background as pure black-on-black).

- Tone: clean, minimal, confident — similar spirit to Claude's own web app (calm, lots

  of negative space, not flashy).

=== VISUAL THEME ===

- Background: near-black (#0a0a0a or #0d0d0f), not pure #000

- Primary accent: blue (pick a clean, slightly electric blue — around #3b82f6 to #5b8def

  range) used for buttons, links, focus states, active nav items, and the logo glow

- Text: off-white/light gray for primary text (#e5e5e5 range), muted gray for secondary

  text (#9a9a9a range)

- Cards/panels: very dark gray (#151517 range), subtle 1px border in a slightly lighter

  gray, soft rounded corners (10-14px)

- Font: a clean modern sans-serif (Inter, or system-ui stack)

- Overall feel: dark mode SaaS product, generous padding, minimal borders, no gradients

  except a very subtle one behind the hero/logo if it helps it pop

=== PAGES / STRUCTURE ===

1. Landing page ("/")

   - Header: logo mark + "Zodiac AI" wordmark, top-right nav (e.g. "Chat", maybe

     "GitHub" link placeholder)

   - Hero section: logo centered or left-aligned, headline like "Ask your data

     anything.", short subheading describing it as a conversational agent that queries

     databases and generates charts/diagrams on the fly

   - A "Start chatting" button that routes to /chat

   - Optional: 3-4 small feature cards (Natural language SQL, Instant charts,

     Auto-generated diagrams, Multi-turn context) — icons can be simple line icons

     (lucide-react), not necessarily the logo itself

2. Chat page ("/chat")

   - Left sidebar (collapsible on mobile): Zodiac AI logo + name at top, "New chat"

     button below it, and below that a placeholder list area for past sessions (static

     for now, just UI — no need to wire up persistence beyond current session)

   - Main chat panel:

     - Message list: user messages right-aligned in a blue-tinted bubble, agent

       messages left-aligned in a dark card, both with generous line-height

     - When an agent message includes visualizations, render them below that message:

       - "chart" type -> render with react-plotly.js using the chart_json (parse it

         as a Plotly figure object)

       - "diagram" type -> render with the mermaid npm package, dark theme config to

         match the page background

     - A subtle "thinking..." indicator (animated dots or pulsing text) while waiting

       for the /chat response

     - Optional collapsible "Show reasoning" section per agent message that lists the

       tool_trace (tool name + a compact view of its input) for transparency — collapsed

       by default

   - Bottom input bar: rounded input field with placeholder text like "Ask about your

     data...", send button using the accent blue, Enter to send

=== TECHNICAL REQUIREMENTS ===

- React + Vite, functional components, hooks only (no class components)

- React Router for the / and /chat routes

- Use react-plotly.js (and plotly.js-dist-min) for charts

- Use the mermaid npm package for diagrams, initialize once with dark theme variables

  matching this palette

- Use lucide-react for any icons

- Keep state simple: useState/useReducer for chat messages and session_id, no need for

  Redux/Zustand

- Fetch calls go to http://localhost:8000/chat — put the base URL in a single constant

  at the top of a small api.js/api.ts helper so it's easy to change later

- Fully responsive: sidebar collapses to a hamburger/drawer on mobile, chat bubbles

  reflow to ~90% width on small screens

- Clean component structure: separate components for Header, Sidebar, ChatMessage,

  ChatInput, ChartRenderer, DiagramRenderer, LandingHero, FeatureCard

- Add basic loading and error states (e.g. if the backend isn't reachable, show a

  friendly inline error, not a crash)

Set up the full project structure, install needed dependencies, and get both pages

rendering with realistic placeholder content so I can see the look before wiring in

real chat behavior.

This project was built with [Lovable](https://lovable.dev).

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/95d2cd72-89d9-43be-876b-700b3ce96be3).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```
