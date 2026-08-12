import { ClientOnly } from "@tanstack/react-router";
import { motion } from "framer-motion";
import { lazy, Suspense } from "react";

const PlotlyChart = lazy(() => import("./PlotlyChart"));

function ChartSkeleton() {
  return (
    <div className="h-[320px] w-full animate-pulse rounded-lg bg-secondary/60" />
  );
}

export function ChartRenderer({ chartJson }: { chartJson: string }) {
  return (
    <div className="relative mt-3">
      {/* ambient backlight reflecting the viz palette */}
      <motion.span
        aria-hidden
        className="pointer-events-none absolute -inset-6 rounded-[2rem] blur-3xl"
        style={{
          background:
            "radial-gradient(60% 60% at 30% 60%, color-mix(in oklab, var(--primary) 32%, transparent), transparent 70%), radial-gradient(50% 50% at 80% 40%, color-mix(in oklab, oklch(0.65 0.19 300) 26%, transparent), transparent 70%)",
        }}
        initial={{ opacity: 0 }}
        animate={{ opacity: [0.35, 0.6, 0.35] }}
        transition={{ duration: 7, repeat: Infinity, ease: "easeInOut" }}
      />
      <motion.div
        className="relative rounded-xl border border-white/10 bg-card/80 p-3 backdrop-blur-xl"
        style={{ transformOrigin: "bottom" }}
        initial={{ opacity: 0, scaleY: 0.05 }}
        animate={{ opacity: 1, scaleY: 1 }}
        transition={{ type: "spring", stiffness: 90, damping: 18, mass: 0.9 }}
      >
        <ClientOnly fallback={<ChartSkeleton />}>
          <Suspense fallback={<ChartSkeleton />}>
            <PlotlyChart chartJson={chartJson} />
          </Suspense>
        </ClientOnly>
      </motion.div>
    </div>
  );
}
