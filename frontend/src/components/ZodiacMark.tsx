import { motion } from "framer-motion";

import { cn } from "@/lib/utils";

const MARK_SRC = "/zodiac-mark.png";

/**
 * The brush crosshair artwork is used as an alpha mask so it can be painted
 * with any theme color (currentColor) on the dark background.
 */
export function ZodiacMark({
  className,
  glow = false,
  pulse = false,
  rings = false,
}: {
  className?: string;
  glow?: boolean;
  pulse?: boolean;
  /** Dual counter-rotating orbit rings around the mark. */
  rings?: boolean;
}) {
  const mark = (
    <span
      aria-hidden
      className="relative block h-full w-full bg-current"
      style={{
        maskImage: `url(${MARK_SRC})`,
        WebkitMaskImage: `url(${MARK_SRC})`,
        maskSize: "contain",
        WebkitMaskSize: "contain",
        maskRepeat: "no-repeat",
        WebkitMaskRepeat: "no-repeat",
        maskPosition: "center",
        WebkitMaskPosition: "center",
      }}
    />
  );

  return (
    <span className={cn("relative inline-block shrink-0", className)}>
      {glow ? (
        <span
          aria-hidden
          className="glow-accent pointer-events-none absolute -inset-[70%] rounded-full"
        />
      ) : null}
      {pulse ? (
        <motion.span
          aria-hidden
          className="pointer-events-none absolute -inset-[45%] rounded-full"
          style={{
            boxShadow: "0 0 50px color-mix(in oklab, var(--primary) 45%, transparent)",
          }}
          animate={{ opacity: [0.3, 0.95, 0.3], scale: [0.9, 1.12, 0.9] }}
          transition={{ duration: 3.6, repeat: Infinity, ease: "easeInOut" }}
        />
      ) : null}

      {rings ? (
        <span aria-hidden className="pointer-events-none absolute -inset-[38%]">
          <motion.svg
            viewBox="0 0 100 100"
            className="absolute inset-0 h-full w-full text-primary"
            animate={{ rotate: 360 }}
            transition={{ duration: 26, repeat: Infinity, ease: "linear" }}
          >
            <circle
              cx="50"
              cy="50"
              r="46"
              fill="none"
              stroke="currentColor"
              strokeOpacity="0.35"
              strokeWidth="0.8"
              strokeDasharray="18 10 4 12"
              strokeLinecap="round"
            />
          </motion.svg>
          <motion.svg
            viewBox="0 0 100 100"
            className="absolute inset-[10%] h-[80%] w-[80%] text-primary"
            animate={{ rotate: -360 }}
            transition={{ duration: 18, repeat: Infinity, ease: "linear" }}
          >
            <circle
              cx="50"
              cy="50"
              r="44"
              fill="none"
              stroke="currentColor"
              strokeOpacity="0.22"
              strokeWidth="0.9"
              strokeDasharray="3 16"
              strokeLinecap="round"
            />
          </motion.svg>
        </span>
      ) : null}

      {pulse ? (
        <motion.span
          className="relative block h-full w-full"
          animate={{ scale: [1, 1.08, 1] }}
          transition={{ duration: 3.6, repeat: Infinity, ease: "easeInOut" }}
        >
          {mark}
        </motion.span>
      ) : (
        mark
      )}
    </span>
  );
}

export function ZodiacWordmark({ className }: { className?: string }) {
  return (
    <span className={cn("flex min-w-0 items-center gap-2.5", className)}>
      <ZodiacMark className="h-7 w-7 text-primary" />
      <span className="truncate text-[15px] font-semibold tracking-tight text-foreground">
        Zodiac AI
      </span>
    </span>
  );
}
