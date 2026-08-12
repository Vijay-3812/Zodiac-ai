import { Link } from "@tanstack/react-router";
import { motion, useMotionValue, useSpring } from "framer-motion";
import { MessagesSquare, Plus, X } from "lucide-react";
import { useState, type PointerEvent as ReactPointerEvent, type ReactNode } from "react";

import { ZodiacWordmark } from "@/components/ZodiacMark";
import { cn } from "@/lib/utils";

const PLACEHOLDER_SESSIONS = [
  "Q3 revenue by region",
  "Churn cohort breakdown",
  "Warehouse schema overview",
  "Top 20 customers LTV",
  "Signup funnel last 30 days",
];

/** Elastic magnetic pull toward the cursor. */
function Magnetic({
  children,
  className,
  strength = 0.28,
  ...rest
}: {
  children: ReactNode;
  className?: string;
  strength?: number;
} & React.ComponentProps<typeof motion.button>) {
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const x = useSpring(mx, { stiffness: 260, damping: 18, mass: 0.35 });
  const y = useSpring(my, { stiffness: 260, damping: 18, mass: 0.35 });

  const handleMove = (event: ReactPointerEvent<HTMLButtonElement>) => {
    const rect = event.currentTarget.getBoundingClientRect();
    mx.set((event.clientX - (rect.left + rect.width / 2)) * strength);
    my.set((event.clientY - (rect.top + rect.height / 2)) * strength * 1.6);
  };

  return (
    <motion.button
      {...rest}
      style={{ x, y }}
      onPointerMove={handleMove}
      onPointerLeave={() => {
        mx.set(0);
        my.set(0);
      }}
      className={className}
    >
      {children}
    </motion.button>
  );
}

export function Sidebar({
  open,
  onClose,
  onNewChat,
}: {
  open: boolean;
  onClose: () => void;
  onNewChat: () => void;
}) {
  const [active, setActive] = useState<string | null>(null);

  return (
    <>
      <button
        type="button"
        aria-label="Close menu"
        tabIndex={open ? 0 : -1}
        onClick={onClose}
        className={cn(
          "fixed inset-0 z-40 bg-background/70 backdrop-blur-sm transition-opacity duration-500 ease-out md:hidden",
          open ? "opacity-100" : "pointer-events-none opacity-0",
        )}
      />

      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-50 flex w-[268px] flex-col border-r border-white/10 bg-card/80 backdrop-blur-xl transition-transform duration-500 [transition-timing-function:cubic-bezier(0.16,1,0.3,1)] md:static md:translate-x-0",
          open ? "translate-x-0" : "-translate-x-full",
        )}
      >
        <div className="flex items-center justify-between gap-2 px-4 py-4">
          <Link to="/" className="tactile min-w-0">
            <ZodiacWordmark />
          </Link>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close menu"
            className="tactile rounded-md p-1.5 text-muted-foreground hover:bg-secondary hover:text-foreground md:hidden"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="px-3">
          <Magnetic
            type="button"
            onClick={() => {
              setActive(null);
              onNewChat();
            }}
            className="group flex w-full items-center gap-2 rounded-xl border border-white/10 bg-secondary/70 px-3 py-2.5 text-sm font-medium text-foreground transition-colors duration-300 hover:border-primary/50"
          >
            <Plus className="h-4 w-4 text-primary transition-transform duration-500 ease-out group-hover:rotate-90" />
            New chat
          </Magnetic>
        </div>

        <p className="px-5 pb-2 pt-6 text-xs font-medium uppercase tracking-wide text-muted-foreground">
          Recents
        </p>
        <nav className="min-h-0 flex-1 space-y-0.5 overflow-y-auto px-3 pb-4">
          {PLACEHOLDER_SESSIONS.map((session, index) => (
            <motion.div
              key={session}
              initial={{ opacity: 0, x: -12 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.12 + index * 0.06, duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
              className="relative"
            >
              {active === session ? (
                <motion.span
                  layoutId="sidebar-active-pill"
                  className="absolute inset-0 rounded-lg bg-secondary ring-1 ring-primary/30"
                  transition={{ type: "spring", stiffness: 380, damping: 32 }}
                />
              ) : null}
              <Magnetic
                type="button"
                strength={0.18}
                onClick={() => setActive(session)}
                className={cn(
                  "relative flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-left text-sm transition-colors duration-300 ease-out hover:bg-secondary/60 hover:text-foreground",
                  active === session ? "text-foreground" : "text-muted-foreground",
                )}
              >
                <MessagesSquare className="h-3.5 w-3.5 shrink-0" />
                <span className="truncate">{session}</span>
              </Magnetic>
            </motion.div>
          ))}
        </nav>

        <p className="border-t border-white/10 px-5 py-3 text-xs text-muted-foreground">
          Session history is UI-only for now.
        </p>
      </aside>
    </>
  );
}
