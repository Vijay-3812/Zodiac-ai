import { AnimatePresence, motion } from "framer-motion";
import { Send, Square } from "lucide-react";
import { useState, type FormEvent, type KeyboardEvent } from "react";

import { cn } from "@/lib/utils";

export function ChatInput({
  disabled,
  onSend,
  onStop,
}: {
  disabled?: boolean;
  onSend: (message: string) => void;
  onStop?: () => void;
}) {
  const [value, setValue] = useState("");
  const [focused, setFocused] = useState(false);
  const hasText = value.trim().length > 0;

  const submit = () => {
    const trimmed = value.trim();
    if (!trimmed || disabled) return;
    onSend(trimmed);
    setValue("");
  };

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    submit();
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      submit();
    }
  };

  return (
    <div className="relative">
      {/* border beam — spins faster while typing */}
      <span
        aria-hidden
        className={cn(
          "beam-ring pointer-events-none absolute -inset-px rounded-2xl opacity-40 transition-opacity duration-500",
          (focused || hasText) && "opacity-100",
          hasText && "beam-ring-fast",
        )}
      />
      <form
        onSubmit={handleSubmit}
        className={cn(
          "relative flex items-end gap-2 rounded-2xl border border-white/10 bg-card/85 p-2 backdrop-blur-xl transition-all duration-500 ease-out",
          focused &&
            "border-primary/60 ring-2 ring-primary/40 shadow-[0_0_20px_color-mix(in_oklab,var(--primary)_28%,transparent)]",
        )}
      >
        <textarea
          rows={1}
          value={value}
          onChange={(event) => setValue(event.target.value)}
          onKeyDown={handleKeyDown}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          placeholder="Ask about your data..."
          className="max-h-40 min-h-[42px] flex-1 resize-none bg-transparent px-3 py-2.5 text-[15px] leading-6 text-foreground outline-none placeholder:text-muted-foreground"
        />

        <AnimatePresence mode="popLayout" initial={false}>
          {disabled ? (
            <motion.button
              key="stop"
              layoutId="chat-action-button"
              type="button"
              onClick={onStop}
              aria-label="Stop generating"
              initial={{ rotate: -90, scale: 0.8 }}
              animate={{ rotate: 0, scale: 1 }}
              exit={{ rotate: 90, scale: 0.8 }}
              transition={{ type: "spring", stiffness: 380, damping: 26 }}
              className="relative flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-secondary text-primary"
            >
              <motion.span
                aria-hidden
                className="absolute inset-0 rounded-xl bg-primary/25"
                animate={{ opacity: [0.2, 0.7, 0.2], scale: [0.85, 1.05, 0.85] }}
                transition={{ duration: 1.3, repeat: Infinity, ease: "easeInOut" }}
              />
              <Square className="relative h-3.5 w-3.5 fill-current" />
            </motion.button>
          ) : (
            <motion.button
              key="send"
              layoutId="chat-action-button"
              type="submit"
              disabled={!hasText}
              aria-label="Send message"
              whileHover={{ scale: hasText ? 1.08 : 1 }}
              whileTap={{ scale: hasText ? 0.94 : 1 }}
              initial={{ rotate: -90, scale: 0.8 }}
              animate={{ rotate: 0, scale: 1 }}
              exit={{ rotate: 90, scale: 0.8 }}
              transition={{ type: "spring", stiffness: 420, damping: 22 }}
              className="group relative flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-primary text-primary-foreground disabled:opacity-40"
            >
              <span
                aria-hidden
                className="pointer-events-none absolute inset-0 scale-0 rounded-xl bg-primary-foreground/25 opacity-0 transition-all duration-500 ease-out group-hover:scale-150 group-hover:opacity-100"
              />
              <Send className="relative h-4 w-4 transition-transform duration-500 ease-out group-hover:-translate-y-px group-hover:translate-x-px" />
            </motion.button>
          )}
        </AnimatePresence>
      </form>
    </div>
  );
}
