export const API_BASE_URL = "http://localhost:8000";

export type Visualization =
  | { type: "chart"; chart_json: string }
  | { type: "diagram"; mermaid: string };

export type ToolTrace = { tool: string; input: Record<string, unknown> };

export type ChatResponse = {
  session_id: string;
  reply: string;
  visualizations: Visualization[];
  tool_trace: ToolTrace[];
};

export async function sendChat(
  sessionId: string | null,
  message: string,
): Promise<ChatResponse> {
  let response: Response;
  try {
    response = await fetch(`${API_BASE_URL}/chat`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ session_id: sessionId, message }),
    });
  } catch {
    throw new Error(
      `Couldn't reach the Zodiac backend at ${API_BASE_URL}. Make sure it's running.`,
    );
  }

  if (!response.ok) {
    const detail = await response.text().catch(() => "");
    throw new Error(
      `Backend responded with ${response.status}${detail ? `: ${detail.slice(0, 200)}` : ""}`,
    );
  }

  return (await response.json()) as ChatResponse;
}
