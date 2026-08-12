"""
Tool schemas in TWO formats, since providers differ:
  - TOOLS_OPENAI_FORMAT: used by Cerebras and Groq (both OpenAI-compatible)
  - TOOLS_GEMINI_FORMAT: used by Gemini (google-genai SDK's own format)

Keeping one canonical tool definition and generating both formats from it
would be cleaner long-term, but for a hackathon these two static
definitions are easier to read and debug.
"""
from google.genai import types as gtypes

# ---------------------------------------------------------------------------
# OpenAI-compatible format (Cerebras, Groq)
# ---------------------------------------------------------------------------
TOOLS_OPENAI_FORMAT = [
    {
        "type": "function",
        "function": {
            "name": "get_schema",
            "description": (
                "Retrieve the database schema: all tables, their columns, column types, "
                "and foreign key relationships. Call this first if you don't already know "
                "the schema, before writing any SQL."
            ),
            "parameters": {"type": "object", "properties": {}, "required": []},
        },
    },
    {
        "type": "function",
        "function": {
            "name": "execute_query",
            "description": (
                "Execute a read-only SQL SELECT query against the database and return the "
                "resulting rows. Only SELECT statements are allowed. Use get_schema first "
                "if you're unsure of table/column names."
            ),
            "parameters": {
                "type": "object",
                "properties": {
                    "sql": {"type": "string", "description": "A single valid SQL SELECT statement."}
                },
                "required": ["sql"],
            },
        },
    },
    {
        "type": "function",
        "function": {
            "name": "generate_chart",
            "description": (
                "Generate a chart (bar, line, pie, or scatter) from tabular data, typically "
                "the rows returned by execute_query. Renders inline in the chat."
            ),
            "parameters": {
                "type": "object",
                "properties": {
                    "chart_type": {"type": "string", "enum": ["bar", "line", "pie", "scatter"]},
                    "data": {
                        "type": "array",
                        "items": {"type": "object"},
                        "description": "List of row objects, e.g. the 'rows' field from execute_query.",
                    },
                    "x_field": {"type": "string", "description": "Key to use for the x-axis / labels."},
                    "y_field": {"type": "string", "description": "Key to use for the y-axis / values."},
                    "title": {"type": "string", "description": "Chart title (optional)."},
                },
                "required": ["chart_type", "data", "x_field", "y_field"],
            },
        },
    },
    {
        "type": "function",
        "function": {
            "name": "generate_flowchart",
            "description": (
                "Generate a Mermaid diagram: an entity-relationship diagram ('er'), a process "
                "flow ('flow'), or a decision tree ('decision')."
            ),
            "parameters": {
                "type": "object",
                "properties": {
                    "diagram_type": {"type": "string", "enum": ["er", "flow", "decision"]},
                    "spec": {
                        "type": "object",
                        "description": (
                            "For 'er': {entities: {table: [cols]}, relationships: [[a,b,label]]}. "
                            "For 'flow': {steps: [str,...], edges?: [[from,to],...]}. "
                            "For 'decision': {root: str, branches: [[condition,outcome],...]}."
                        ),
                    },
                },
                "required": ["diagram_type", "spec"],
            },
        },
    },
    {
        "type": "function",
        "function": {
            "name": "explain_data",
            "description": (
                "Compute a factual numeric summary (min/max/avg/sum per numeric column, row "
                "count) of a dataset so you can explain it accurately in prose."
            ),
            "parameters": {
                "type": "object",
                "properties": {
                    "data": {"type": "array", "items": {"type": "object"}},
                    "context": {"type": "string", "description": "What this data represents."},
                },
                "required": ["data"],
            },
        },
    },
]

# ---------------------------------------------------------------------------
# Gemini format
# ---------------------------------------------------------------------------
TOOLS_GEMINI_FORMAT = [
    gtypes.Tool(function_declarations=[
        gtypes.FunctionDeclaration(
            name="get_schema",
            description=(
                "Retrieve the database schema: all tables, their columns, column types, "
                "and foreign key relationships. Call this first if you don't already know "
                "the schema, before writing any SQL."
            ),
            parameters=gtypes.Schema(type=gtypes.Type.OBJECT, properties={}, required=[]),
        ),
        gtypes.FunctionDeclaration(
            name="execute_query",
            description=(
                "Execute a read-only SQL SELECT query against the database and return the "
                "resulting rows. Only SELECT statements are allowed. Use get_schema first "
                "if you're unsure of table/column names."
            ),
            parameters=gtypes.Schema(
                type=gtypes.Type.OBJECT,
                properties={
                    "sql": gtypes.Schema(type=gtypes.Type.STRING, description="A single valid SQL SELECT statement.")
                },
                required=["sql"],
            ),
        ),
        gtypes.FunctionDeclaration(
            name="generate_chart",
            description=(
                "Generate a chart (bar, line, pie, or scatter) from tabular data, typically "
                "the rows returned by execute_query. Renders inline in the chat."
            ),
            parameters=gtypes.Schema(
                type=gtypes.Type.OBJECT,
                properties={
                    "chart_type": gtypes.Schema(type=gtypes.Type.STRING, enum=["bar", "line", "pie", "scatter"]),
                    "data": gtypes.Schema(
                        type=gtypes.Type.ARRAY,
                        items=gtypes.Schema(type=gtypes.Type.OBJECT),
                        description="List of row objects, e.g. the 'rows' field from execute_query.",
                    ),
                    "x_field": gtypes.Schema(type=gtypes.Type.STRING, description="Key for x-axis/labels."),
                    "y_field": gtypes.Schema(type=gtypes.Type.STRING, description="Key for y-axis/values."),
                    "title": gtypes.Schema(type=gtypes.Type.STRING, description="Chart title (optional)."),
                },
                required=["chart_type", "data", "x_field", "y_field"],
            ),
        ),
        gtypes.FunctionDeclaration(
            name="generate_flowchart",
            description=(
                "Generate a Mermaid diagram: an entity-relationship diagram ('er'), a process "
                "flow ('flow'), or a decision tree ('decision')."
            ),
            parameters=gtypes.Schema(
                type=gtypes.Type.OBJECT,
                properties={
                    "diagram_type": gtypes.Schema(type=gtypes.Type.STRING, enum=["er", "flow", "decision"]),
                    "spec": gtypes.Schema(
                        type=gtypes.Type.OBJECT,
                        description=(
                            "For 'er': {entities: {table: [cols]}, relationships: [[a,b,label]]}. "
                            "For 'flow': {steps: [str,...], edges?: [[from,to],...]}. "
                            "For 'decision': {root: str, branches: [[condition,outcome],...]}."
                        ),
                    ),
                },
                required=["diagram_type", "spec"],
            ),
        ),
        gtypes.FunctionDeclaration(
            name="explain_data",
            description=(
                "Compute a factual numeric summary (min/max/avg/sum per numeric column, row "
                "count) of a dataset so you can explain it accurately in prose."
            ),
            parameters=gtypes.Schema(
                type=gtypes.Type.OBJECT,
                properties={
                    "data": gtypes.Schema(type=gtypes.Type.ARRAY, items=gtypes.Schema(type=gtypes.Type.OBJECT)),
                    "context": gtypes.Schema(type=gtypes.Type.STRING, description="What this data represents."),
                },
                required=["data"],
            ),
        ),
    ])
]
