"""
Agent tools for the LLM to call. Each function:
  - takes plain arguments (the LLM never touches SQL connections directly)
  - returns a JSON-serializable dict
  - never raises — errors come back as {"error": "..."} so the LLM can recover
"""
import sqlite3
import json
import re
import plotly.graph_objects as go
import plotly.io as pio

DB_PATH = "../data/sales.db"


def _connect():
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    return conn


# ---------------------------------------------------------------------------
# Tool 1: get_schema
# ---------------------------------------------------------------------------
def get_schema() -> dict:
    """
    Retrieve the full database schema: tables, columns, types, and foreign keys.
    No arguments needed.
    """
    try:
        conn = _connect()
        cur = conn.cursor()
        cur.execute("SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%'")
        tables = [r["name"] for r in cur.fetchall()]

        schema = {}
        for table in tables:
            cur.execute(f"PRAGMA table_info({table})")
            columns = [
                {"name": row["name"], "type": row["type"], "primary_key": bool(row["pk"])}
                for row in cur.fetchall()
            ]
            cur.execute(f"PRAGMA foreign_key_list({table})")
            fks = [
                {"column": row["from"], "references_table": row["table"], "references_column": row["to"]}
                for row in cur.fetchall()
            ]
            schema[table] = {"columns": columns, "foreign_keys": fks}

        conn.close()
        return {"success": True, "schema": schema}
    except Exception as e:
        return {"success": False, "error": str(e)}


# ---------------------------------------------------------------------------
# Tool 2: execute_query
# ---------------------------------------------------------------------------
_FORBIDDEN = re.compile(r"\b(DROP|DELETE|UPDATE|INSERT|ALTER|TRUNCATE|ATTACH)\b", re.IGNORECASE)

def execute_query(sql: str) -> dict:
    """
    Execute a read-only SQL query against the database and return results.
    Only SELECT statements are permitted; mutating statements are rejected.
    """
    if not sql.strip().upper().startswith("SELECT"):
        return {"success": False, "error": "Only SELECT queries are allowed."}
    if _FORBIDDEN.search(sql):
        return {"success": False, "error": "Query contains a forbidden keyword."}

    try:
        conn = _connect()
        cur = conn.cursor()
        cur.execute(sql)
        rows = [dict(r) for r in cur.fetchall()]
        columns = [d[0] for d in cur.description] if cur.description else []
        conn.close()
        return {
            "success": True,
            "columns": columns,
            "rows": rows,
            "row_count": len(rows),
        }
    except sqlite3.Error as e:
        return {"success": False, "error": f"SQL error: {e}"}
    except Exception as e:
        return {"success": False, "error": str(e)}


# ---------------------------------------------------------------------------
# Tool 3: generate_chart
# ---------------------------------------------------------------------------
def generate_chart(chart_type: str, data: list, x_field: str, y_field: str, title: str = "") -> dict:
    """
    Generate a chart from tabular data.
    chart_type: one of "bar", "line", "pie", "scatter"
    data: list of row dicts (e.g. from execute_query's "rows")
    x_field / y_field: keys within each row to plot
    """
    try:
        if not data:
            return {"success": False, "error": "No data provided to chart."}

        x_vals = [row.get(x_field) for row in data]
        y_vals = [row.get(y_field) for row in data]

        if chart_type == "bar":
            fig = go.Figure(go.Bar(x=x_vals, y=y_vals))
        elif chart_type == "line":
            fig = go.Figure(go.Scatter(x=x_vals, y=y_vals, mode="lines+markers"))
        elif chart_type == "pie":
            fig = go.Figure(go.Pie(labels=x_vals, values=y_vals))
        elif chart_type == "scatter":
            fig = go.Figure(go.Scatter(x=x_vals, y=y_vals, mode="markers"))
        else:
            return {"success": False, "error": f"Unsupported chart_type: {chart_type}"}

        fig.update_layout(title=title or f"{y_field} by {x_field}", template="plotly_white")

        return {
            "success": True,
            "chart_type": chart_type,
            "chart_json": pio.to_json(fig),
            "chart_html_div": pio.to_html(fig, full_html=False, include_plotlyjs=False),
        }
    except Exception as e:
        return {"success": False, "error": str(e)}


# ---------------------------------------------------------------------------
# Tool 4: generate_flowchart
# ---------------------------------------------------------------------------
def generate_flowchart(diagram_type: str, spec: dict) -> dict:
    """
    Generate a Mermaid diagram definition.
    diagram_type: "er" (entity-relationship), "flow" (process flow), or "decision" (decision tree)
    spec: structured description of the diagram (see docstring examples below)

    spec formats:
      er:       {"entities": {"table": ["col1","col2"]}, "relationships": [["table_a","table_b","label"]]}
      flow:     {"steps": ["Step 1","Step 2",...], "edges": [["Step 1","Step 2"],...]} (edges optional -> linear chain)
      decision: {"root": "question", "branches": [["condition_label", "outcome_or_subquestion"], ...]}
    """
    try:
        if diagram_type == "er":
            lines = ["erDiagram"]
            for table, cols in spec.get("entities", {}).items():
                lines.append(f"    {table} {{")
                for c in cols:
                    lines.append(f"        string {c}")
                lines.append("    }")
            for a, b, label in spec.get("relationships", []):
                lines.append(f'    {a} ||--o{{ {b} : "{label}"')
            mermaid = "\n".join(lines)

        elif diagram_type == "flow":
            steps = spec.get("steps", [])
            edges = spec.get("edges") or [[steps[i], steps[i+1]] for i in range(len(steps)-1)]
            lines = ["flowchart TD"]
            ids = {s: f"n{i}" for i, s in enumerate(steps)}
            for s, i in ids.items():
                lines.append(f'    {i}["{s}"]')
            for a, b in edges:
                lines.append(f"    {ids.get(a, a)} --> {ids.get(b, b)}")
            mermaid = "\n".join(lines)

        elif diagram_type == "decision":
            root = spec.get("root", "Decision")
            lines = ["flowchart TD", f'    root["{root}"]']
            for i, (label, outcome) in enumerate(spec.get("branches", [])):
                lines.append(f'    o{i}["{outcome}"]')
                lines.append(f'    root -->|{label}| o{i}')
            mermaid = "\n".join(lines)

        else:
            return {"success": False, "error": f"Unsupported diagram_type: {diagram_type}"}

        return {"success": True, "diagram_type": diagram_type, "mermaid": mermaid}
    except Exception as e:
        return {"success": False, "error": str(e)}


# ---------------------------------------------------------------------------
# Tool 5: explain_data
# ---------------------------------------------------------------------------
def explain_data(data: list, context: str = "") -> dict:
    """
    Generate a natural-language statistical summary of tabular data
    (row count, numeric column stats, notable min/max) as structured
    facts. The LLM turns these facts into prose in its final reply —
    this tool just computes the numbers so they're trustworthy.
    """
    try:
        if not data:
            return {"success": False, "error": "No data to explain."}

        row_count = len(data)
        numeric_fields = {}
        for key in data[0].keys():
            vals = [row[key] for row in data if isinstance(row.get(key), (int, float))]
            if vals:
                numeric_fields[key] = {
                    "min": min(vals),
                    "max": max(vals),
                    "avg": round(sum(vals) / len(vals), 2),
                    "sum": round(sum(vals), 2),
                }

        return {
            "success": True,
            "row_count": row_count,
            "numeric_summary": numeric_fields,
            "context": context,
        }
    except Exception as e:
        return {"success": False, "error": str(e)}
