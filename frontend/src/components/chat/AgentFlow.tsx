import { motion } from "framer-motion";
import { useEffect, useState } from "react";

type FlowNode = {
  id: string;
  label: string;
  x: number;
  y: number;
  w: number;
};

const NODES: FlowNode[] = [
  { id: "q", label: "User question", x: 8, y: 62, w: 96 },
  { id: "p", label: "Planner", x: 140, y: 62, w: 78 },
  { id: "w", label: "Warehouse", x: 254, y: 18, w: 92 },
  { id: "c", label: "Chart builder", x: 254, y: 106, w: 100 },
  { id: "a", label: "Answer", x: 386, y: 62, w: 76 },
];

const H = 30;

const byId = (id: string) => NODES.find((node) => node.id === id)!;

function edgePath(from: string, to: string) {
  const a = byId(from);
  const b = byId(to);
  const x1 = a.x + a.w;
  const y1 = a.y + H / 2;
  const x2 = b.x;
  const y2 = b.y + H / 2;
  const mid = (x1 + x2) / 2;
  return `M ${x1} ${y1} C ${mid} ${y1}, ${mid} ${y2}, ${x2} ${y2}`;
}

const EDGES = [
  { id: "e1", from: "q", to: "p" },
  { id: "e2", from: "p", to: "w" },
  { id: "e3", from: "p", to: "c" },
  { id: "e4", from: "w", to: "a" },
  { id: "e5", from: "c", to: "a" },
];

const ORDER = ["q", "p", "w", "c", "a"];

/**
 * Animated agent execution DAG: bezier connectors with neon data pulses and
 * a pulsing ring on the node that is currently "executing".
 */
export function AgentFlow({ running = true }: { running?: boolean }) {
  const [step, setStep] = useState(0);

  useEffect(() => {
    if (!running) return;
    const timer = window.setInterval(
      () => setStep((prev) => (prev + 1) % ORDER.length),
      1400,
    );
    return () => window.clearInterval(timer);
  }, [running]);

  return (
    <div className="mt-3 overflow-x-auto rounded-xl border border-border bg-card/70 p-3 backdrop-blur-sm">
      <svg viewBox="0 0 470 155" className="mx-auto h-auto w-full min-w-[420px]">
        <defs>
          <linearGradient id="agentflow-edge" x1="0" x2="1">
            <stop offset="0%" stopColor="#5b8def" stopOpacity="0.25" />
            <stop offset="100%" stopColor="#7cc4fa" stopOpacity="0.6" />
          </linearGradient>
          <filter id="agentflow-glow" x="-60%" y="-60%" width="220%" height="220%">
            <feGaussianBlur stdDeviation="2.4" result="b" />
            <feMerge>
              <feMergeNode in="b" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        {EDGES.map((edge, index) => {
          const d = edgePath(edge.from, edge.to);
          return (
            <g key={edge.id}>
              <motion.path
                d={d}
                fill="none"
                stroke="url(#agentflow-edge)"
                strokeWidth="1.4"
                strokeLinecap="round"
                initial={{ pathLength: 0, opacity: 0 }}
                animate={{ pathLength: 1, opacity: 1 }}
                transition={{ duration: 0.9, delay: index * 0.12, ease: [0.16, 1, 0.3, 1] }}
              />
              <path id={`${edge.id}-track`} d={d} fill="none" stroke="none" />
              <circle r="2.8" fill="#7cc4fa" filter="url(#agentflow-glow)">
                <animateMotion
                  dur="2.2s"
                  repeatCount="indefinite"
                  begin={`${index * 0.3}s`}
                  path={d}
                />
                <animate
                  attributeName="opacity"
                  values="0;1;1;0"
                  dur="2.2s"
                  repeatCount="indefinite"
                  begin={`${index * 0.3}s`}
                />
              </circle>
            </g>
          );
        })}

        {NODES.map((node, index) => {
          const active = running && ORDER[step] === node.id;
          return (
            <motion.g
              key={node.id}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.09, duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
            >
              {active ? (
                <motion.rect
                  x={node.x - 4}
                  y={node.y - 4}
                  width={node.w + 8}
                  height={H + 8}
                  rx="12"
                  fill="none"
                  stroke="#5b8def"
                  strokeWidth="1.2"
                  animate={{ opacity: [0.15, 0.85, 0.15], scale: [0.99, 1.02, 0.99] }}
                  style={{ transformOrigin: `${node.x + node.w / 2}px ${node.y + H / 2}px` }}
                  transition={{ duration: 1.4, repeat: Infinity, ease: "easeInOut" }}
                />
              ) : null}
              <rect
                x={node.x}
                y={node.y}
                width={node.w}
                height={H}
                rx="9"
                fill={active ? "#1d2740" : "#1c1c20"}
                stroke={active ? "#5b8def" : "#2b2b31"}
                strokeWidth="1"
              />
              {active ? (
                <motion.rect
                  x={node.x}
                  y={node.y}
                  width={node.w * 0.35}
                  height={H}
                  rx="9"
                  fill="#5b8def"
                  opacity="0.16"
                  animate={{ x: [node.x - node.w * 0.35, node.x + node.w] }}
                  transition={{ duration: 1.4, repeat: Infinity, ease: "easeInOut" }}
                />
              ) : null}
              <text
                x={node.x + node.w / 2}
                y={node.y + H / 2 + 3.5}
                textAnchor="middle"
                fontSize="9.5"
                fill={active ? "#e9eefc" : "#b8b8c0"}
                fontFamily="Inter Variable, system-ui, sans-serif"
              >
                {node.label}
              </text>
            </motion.g>
          );
        })}
      </svg>
    </div>
  );
}
