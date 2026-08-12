import { Link } from "@tanstack/react-router";
import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";

import { SplitText } from "@/components/SplitText";
import { ZodiacMark } from "@/components/ZodiacMark";

export const heroContainerVariants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.08, delayChildren: 0.05 } },
} as const;

export const heroItemVariants = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0, transition: { duration: 0.6, ease: [0.16, 1, 0.3, 1] } },
} as const;

export function LandingHero() {
  return (
    <section className="relative overflow-hidden px-5 pb-16 pt-20 sm:pt-28">
      <span
        aria-hidden
        className="glow-accent animate-drift pointer-events-none absolute left-1/2 top-0 h-[620px] w-[900px] -translate-x-1/2 -translate-y-1/3 rounded-full blur-2xl"
      />
      <div className="relative mx-auto max-w-6xl">
        <motion.div
          className="max-w-2xl"
          variants={heroContainerVariants}
          initial="hidden"
          animate="show"
        >
          <motion.div variants={heroItemVariants}>
            <ZodiacMark glow pulse rings className="h-16 w-16 text-primary" />
          </motion.div>
          <h1 className="mt-10 text-4xl font-semibold leading-[1.1] tracking-tight text-foreground sm:text-5xl">
            <SplitText text="Ask your data anything." delay={0.15} />
          </h1>
          <motion.p
            variants={heroItemVariants}
            className="mt-5 max-w-xl text-base leading-relaxed text-muted-foreground"
          >
            Zodiac AI is a conversational agent that queries your databases in plain
            language, keeps context across turns, and generates charts and diagrams on the
            fly — so the answer arrives already explained.
          </motion.p>
          <motion.div
            variants={heroItemVariants}
            className="mt-8 flex flex-wrap items-center gap-3"
          >
            <Link
              to="/chat"
              className="shine group inline-flex items-center gap-2 rounded-xl bg-primary px-5 py-3 text-sm font-medium text-primary-foreground"
            >
              Start chatting
              <ArrowRight className="h-4 w-4 transition-transform duration-500 ease-out group-hover:translate-x-1" />
            </Link>
            <span className="text-sm text-muted-foreground">
              Connects to your FastAPI agent at localhost:8000
            </span>
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
}
