import { AnimatePresence, motion } from "framer-motion";
import { ChevronDown } from "lucide-react";
import { useState } from "react";

import { AgentFlow } from "@/components/chat/AgentFlow";
import { ChartRenderer } from "@/components/chat/ChartRenderer";
import { DiagramRenderer } from "@/components/chat/DiagramRenderer";
import { ZodiacMark } from "@/components/ZodiacMark";
import type { ToolTrace, Visualization } from "@/lib/api";
import { cn } from "@/lib/utils";

export type Message = {
  id: string;
  role: "user" | "agent";
  text: string;
  visualizations?: Visualization[];
  toolTrace?: ToolTrace[];
  error?: boolean;
};

function ReasoningPanel({ trace }: { trace: ToolTrace[] }) {
  const [open, setOpen] = useState(false);

  return (
    <div className="mt-3">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        className="tactile flex items-center gap-1.5 text-xs font-medium text-muted-foreground hover:text-foreground"
      >
        <ChevronDown
          className={cn(
            "h-3.5 w-3.5 transition-transform duration-500 ease-out",
            open && "rotate-180",
          )}
        />
        Show reasoning · {trace.length} {trace.length === 1 ? "step" : "steps"}
      </button>
      <AnimatePresence initial={false}>
        {open ? (
          <motion.div
            key="trace"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ type: "spring", stiffness: 300, damping: 30 }}
            className="overflow-hidden"
          >
            <AgentFlow />
            <ul className="mt-2 space-y-2">
              {trace.map((step, index) => (
                <motion.li
                  key={`${step.tool}-${index}`}
                  initial={{ opacity: 0, y: -6 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.08 + index * 0.07, duration: 0.35 }}
                  className="rounded-lg border border-white/10 bg-background/60 p-3 backdrop-blur-sm"
                >
                  <p className="text-xs font-semibold text-primary">{step.tool}</p>
                  <pre className="mt-1.5 overflow-x-auto text-xs leading-relaxed text-muted-foreground">
                    {JSON.stringify(step.input, null, 2)}
                  </pre>
                </motion.li>
              ))}
            </ul>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
}

const spring = { type: "spring", stiffness: 260, damping: 26, mass: 0.7 } as const;

export function ChatMessage({ message }: { message: Message }) {
  const isUser = message.role === "user";

  if (isUser) {
    return (
      <motion.div
        className="flex justify-end"
        initial={{ opacity: 0, x: 15, y: 8, scale: 0.96 }}
        animate={{ opacity: 1, x: 0, y: 0, scale: 1 }}
        transition={spring}
      >
        <div className="max-w-[90%] rounded-2xl bg-user-bubble px-4 py-3 text-[15px] leading-7 text-user-bubble-foreground sm:max-w-[75%]">
          {message.text}
        </div>
      </motion.div>
    );
  }

  return (
    <motion.div
      className="flex gap-3"
      initial={{ opacity: 0, x: -15, y: 8, scale: 0.96 }}
      animate={{ opacity: 1, x: 0, y: 0, scale: 1 }}
      transition={spring}
    >
      <ZodiacMark className="mt-1 h-6 w-6 text-primary" />
      <div className="min-w-0 flex-1">
        <div
          className={cn(
            "rounded-2xl border border-white/10 bg-card/80 px-4 py-3 text-[15px] leading-7 text-card-foreground backdrop-blur-xl transition-colors duration-500",
            message.error && "border-destructive/50 text-destructive",
          )}
        >
          <p className="whitespace-pre-wrap">{message.text}</p>
        </div>

        {message.visualizations?.map((viz, index) => (
          <motion.div
            key={`viz-${index}`}
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.14 + index * 0.12, duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
          >
            {viz.type === "chart" ? (
              <ChartRenderer chartJson={viz.chart_json} />
            ) : (
              <DiagramRenderer source={viz.mermaid} />
            )}
          </motion.div>
        ))}

        {message.toolTrace && message.toolTrace.length > 0 ? (
          <ReasoningPanel trace={message.toolTrace} />
        ) : null}
      </div>
    </motion.div>
  );
}

export function ThinkingIndicator() {
  return (
    <motion.div
      className="flex items-center gap-3"
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35 }}
    >
      <ZodiacMark pulse className="h-6 w-6 text-primary" />
      <span className="flex items-center gap-1.5 text-sm text-muted-foreground">
        Thinking
        <span className="flex gap-1">
          {[0, 1, 2].map((index) => (
            <span
              key={index}
              className="thinking-dot h-1 w-1 rounded-full bg-primary"
              style={{ animationDelay: `${index * 0.18}s` }}
            />
          ))}
        </span>
      </span>
    </motion.div>
  );
}
