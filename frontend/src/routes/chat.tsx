import { createFileRoute } from "@tanstack/react-router";

import { ChatApp } from "@/components/chat/ChatApp";

export const Route = createFileRoute("/chat")({
  head: () => ({
    meta: [
      { title: "Chat — Zodiac AI" },
      {
        name: "description",
        content:
          "Chat with Zodiac AI: ask questions in plain language and get answers, charts and diagrams from your data.",
      },
      { property: "og:title", content: "Chat — Zodiac AI" },
      {
        property: "og:description",
        content:
          "Ask questions in plain language and get answers, charts and diagrams from your data.",
      },
    ],
  }),
  component: ChatApp,
});
