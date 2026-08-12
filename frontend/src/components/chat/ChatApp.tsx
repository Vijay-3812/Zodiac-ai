import { Menu } from "lucide-react";
import { useEffect, useRef, useState } from "react";

import { ChatInput } from "@/components/chat/ChatInput";
import {
  ChatMessage,
  ThinkingIndicator,
  type Message,
} from "@/components/chat/ChatMessage";
import { Sidebar } from "@/components/chat/Sidebar";
import { SplitText } from "@/components/SplitText";

import { ZodiacMark } from "@/components/ZodiacMark";
import { sendChat } from "@/lib/api";

const DEMO_CHART = JSON.stringify({
  data: [
    {
      type: "bar",
      x: ["North", "South", "EMEA", "APAC"],
      y: [412000, 287000, 531000, 196000],
      name: "Revenue",
    },
  ],
  layout: { title: { text: "Revenue by region — Q3" } },
});

const DEMO_DIAGRAM = `flowchart LR
  A[User question] --> B[Planner]
  B --> C[(Warehouse)]
  B --> D[Chart builder]
  C --> E[Answer]
  D --> E`;

function demoMessages(): Message[] {
  return [
    {
      id: "demo-1",
      role: "user",
      text: "How did revenue break down by region last quarter, and how does the pipeline work?",
    },
    {
      id: "demo-2",
      role: "agent",
      text: "EMEA led Q3 at $531k, followed by North America at $412k. APAC trailed at $196k, down 8% quarter over quarter. Here's the breakdown along with how I resolved the question.",
      visualizations: [
        { type: "chart", chart_json: DEMO_CHART },
        { type: "diagram", mermaid: DEMO_DIAGRAM },
      ],
      toolTrace: [
        {
          tool: "sql_query",
          input: {
            sql: "select region, sum(amount) from orders where quarter = 'Q3' group by 1",
          },
        },
        { tool: "make_chart", input: { kind: "bar", x: "region", y: "revenue" } },
      ],
    },
  ];
}

let messageCounter = 0;
const nextId = () => `m-${Date.now()}-${messageCounter++}`;

export function ChatApp() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [messages, setMessages] = useState<Message[]>(demoMessages);
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);
  const cancelled = useRef(false);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  const handleNewChat = () => {
    setMessages([]);
    setSessionId(null);
    setSidebarOpen(false);
  };

  const handleStop = () => {
    cancelled.current = true;
    setLoading(false);
  };


  const handleSend = async (text: string) => {
    cancelled.current = false;
    setMessages((prev) => [...prev, { id: nextId(), role: "user", text }]);
    setLoading(true);

    try {
      const response = await sendChat(sessionId, text);
      if (cancelled.current) return;
      setSessionId(response.session_id);
      setMessages((prev) => [
        ...prev,
        {
          id: nextId(),
          role: "agent",
          text: response.reply,
          visualizations: response.visualizations ?? [],
          toolTrace: response.tool_trace ?? [],
        },
      ]);
    } catch (error) {
      if (cancelled.current) return;
      setMessages((prev) => [
        ...prev,
        {
          id: nextId(),
          role: "agent",
          text:
            error instanceof Error
              ? error.message
              : "Something went wrong talking to the backend.",
          error: true,
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative flex h-screen overflow-hidden bg-transparent">
      <Sidebar

        open={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        onNewChat={handleNewChat}
      />

      <main className="flex min-w-0 flex-1 flex-col">
        <div className="flex items-center gap-3 border-b border-border px-4 py-3 md:hidden">
          <button
            type="button"
            onClick={() => setSidebarOpen(true)}
            aria-label="Open menu"
            className="tactile rounded-md p-1.5 text-muted-foreground hover:bg-secondary hover:text-foreground"
          >
            <Menu className="h-5 w-5" />
          </button>
          <span className="text-sm font-semibold">Zodiac AI</span>
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto scroll-smooth">
          <div className="mx-auto w-full max-w-3xl space-y-6 px-4 py-8 sm:px-6">
            {messages.length === 0 ? (
              <div className="flex flex-col items-center pt-24 text-center">
                <div className="animate-pop">
                  <ZodiacMark glow pulse rings className="h-14 w-14 text-primary" />
                </div>
                <h1 className="mt-10 text-2xl font-semibold tracking-tight">
                  <SplitText text="Ask your data anything." delay={0.1} />
                </h1>

                <p
                  className="animate-rise mt-2 max-w-sm text-sm text-muted-foreground"
                  style={{ animationDelay: "180ms" }}
                >
                  Zodiac queries your databases, explains the result, and draws the
                  chart or diagram that makes it obvious.
                </p>
              </div>
            ) : (
              messages.map((message) => (
                <ChatMessage key={message.id} message={message} />
              ))
            )}

            {loading ? <ThinkingIndicator /> : null}
            <div ref={bottomRef} />
          </div>
        </div>

        <div className="border-t border-white/10 bg-background/70 px-4 py-4 backdrop-blur-xl sm:px-6">
          <div className="mx-auto w-full max-w-3xl">
            <ChatInput disabled={loading} onSend={handleSend} onStop={handleStop} />

            <p className="mt-2 text-center text-xs text-muted-foreground">
              Enter to send · Shift + Enter for a new line
            </p>
          </div>
        </div>
      </main>
    </div>
  );
}
