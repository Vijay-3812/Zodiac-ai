import { motion, useMotionValue, useSpring, useTransform } from "framer-motion";
import type { LucideIcon } from "lucide-react";
import type { PointerEvent as ReactPointerEvent } from "react";

export const featureItemVariants = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0, transition: { duration: 0.5, ease: [0.16, 1, 0.3, 1] } },
} as const;

export function FeatureCard({
  icon: Icon,
  title,
  description,
}: {
  icon: LucideIcon;
  title: string;
  description: string;
  index?: number;
}) {
  const px = useMotionValue(0.5);
  const py = useMotionValue(0.5);
  const sx = useSpring(px, { stiffness: 220, damping: 22, mass: 0.4 });
  const sy = useSpring(py, { stiffness: 220, damping: 22, mass: 0.4 });

  const rotateY = useTransform(sx, [0, 1], [-9, 9]);
  const rotateX = useTransform(sy, [0, 1], [8, -8]);
  const sheenX = useTransform(sx, [0, 1], ["0%", "100%"]);
  const sheenY = useTransform(sy, [0, 1], ["0%", "100%"]);

  const handleMove = (event: ReactPointerEvent<HTMLDivElement>) => {
    const rect = event.currentTarget.getBoundingClientRect();
    px.set((event.clientX - rect.left) / rect.width);
    py.set((event.clientY - rect.top) / rect.height);
  };

  const reset = () => {
    px.set(0.5);
    py.set(0.5);
  };

  return (
    <motion.div
      variants={featureItemVariants}
      style={{ perspective: 900 }}
      onPointerMove={handleMove}
      onPointerLeave={reset}
    >
      <motion.div
        whileHover={{ y: -6 }}
        style={{ rotateX, rotateY, transformStyle: "preserve-3d" }}
        transition={{ type: "spring", stiffness: 320, damping: 24 }}
        className="group relative h-full overflow-hidden rounded-xl border border-white/10 bg-white/5 p-5 backdrop-blur-xl transition-colors duration-500 hover:border-primary/50 hover:shadow-[0_24px_60px_-30px_var(--primary)]"
      >
        {/* animated border beam */}
        <span
          aria-hidden
          className="beam pointer-events-none absolute inset-0 overflow-hidden rounded-xl opacity-0 transition-opacity duration-500 group-hover:opacity-100"
        />

        {/* cursor-following glass sheen */}
        <motion.span
          aria-hidden
          className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-500 group-hover:opacity-100"
          style={{
            background: useTransform(
              [sheenX, sheenY],
              ([x, y]: string[]) =>
                `radial-gradient(220px circle at ${x} ${y}, color-mix(in oklab, var(--primary) 22%, transparent), transparent 70%)`,
            ),
          }}
        />
        <span
          style={{ transform: "translateZ(30px)" }}
          className="relative mb-4 flex h-9 w-9 items-center justify-center rounded-lg bg-secondary text-primary transition-transform duration-500 ease-out group-hover:scale-110 group-hover:rotate-6"
        >
          <Icon className="h-4.5 w-4.5" />
        </span>
        <h3
          style={{ transform: "translateZ(22px)" }}
          className="relative text-sm font-semibold text-foreground"
        >
          {title}
        </h3>
        <p
          style={{ transform: "translateZ(14px)" }}
          className="relative mt-1.5 text-sm leading-relaxed text-muted-foreground"
        >
          {description}
        </p>
      </motion.div>
    </motion.div>
  );
}
