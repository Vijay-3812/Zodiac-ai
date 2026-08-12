import { createFileRoute } from "@tanstack/react-router";
import { motion } from "framer-motion";
import { ChartLine, Database, MessagesSquare, Workflow } from "lucide-react";

import { FeatureCard } from "@/components/FeatureCard";
import { Header } from "@/components/Header";
import { LandingHero, heroContainerVariants } from "@/components/LandingHero";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Zodiac AI — Ask your data anything" },
      {
        name: "description",
        content:
          "Zodiac AI is a conversational agent that queries your databases in plain language and generates charts and diagrams on the fly.",
      },
      { property: "og:title", content: "Zodiac AI — Ask your data anything" },
      {
        property: "og:description",
        content:
          "A conversational agent that queries your databases in plain language and generates charts and diagrams on the fly.",
      },
    ],
  }),
  component: Index,
});

const FEATURES = [
  {
    icon: Database,
    title: "Natural language SQL",
    description:
      "Describe what you want to know. Zodiac writes and runs the query against your warehouse.",
  },
  {
    icon: ChartLine,
    title: "Instant charts",
    description:
      "Results come back as interactive Plotly figures rendered inline in the conversation.",
  },
  {
    icon: Workflow,
    title: "Auto-generated diagrams",
    description:
      "Schemas, pipelines and flows are drawn as Mermaid diagrams styled for dark mode.",
  },
  {
    icon: MessagesSquare,
    title: "Multi-turn context",
    description:
      "Follow-up questions keep the thread — filters, timeframes and entities carry over.",
  },
];

function Index() {
  return (
    <div className="relative min-h-screen bg-transparent">
      <Header />
      <main>
        <LandingHero />
        <section className="mx-auto max-w-6xl px-5 pb-24">
          <motion.div
            className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4"
            variants={heroContainerVariants}
            initial="hidden"
            animate="show"
            transition={{ delayChildren: 0.35 }}
          >
            {FEATURES.map((feature, index) => (
              <FeatureCard key={feature.title} index={index} {...feature} />
            ))}
          </motion.div>
        </section>
      </main>
      <footer className="border-t border-border">
        <div className="mx-auto max-w-6xl px-5 py-6 text-xs text-muted-foreground">
          Zodiac AI · conversational analytics
        </div>
      </footer>
    </div>
  );
}
