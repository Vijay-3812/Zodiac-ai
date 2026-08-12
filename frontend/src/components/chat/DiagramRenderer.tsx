import { ClientOnly } from "@tanstack/react-router";
import { useCallback, useEffect, useId, useRef, useState } from "react";

let mermaidReady: Promise<typeof import("mermaid").default> | null = null;

function loadMermaid() {
  if (!mermaidReady) {
    mermaidReady = import("mermaid").then(({ default: mermaid }) => {
      mermaid.initialize({
        startOnLoad: false,
        securityLevel: "strict",
        theme: "dark",
        fontFamily: "Inter Variable, system-ui, sans-serif",
        themeVariables: {
          background: "#151517",
          primaryColor: "#1c1c20",
          primaryTextColor: "#e5e5e5",
          primaryBorderColor: "#5b8def",
          lineColor: "#5b8def",
          secondaryColor: "#202027",
          tertiaryColor: "#191920",
          mainBkg: "#1c1c20",
          nodeBorder: "#5b8def",
          clusterBkg: "#151517",
          textColor: "#e5e5e5",
        },
      });
      return mermaid;
    });
  }
  return mermaidReady;
}

function MermaidDiagram({ source }: { source: string }) {
  const rawId = useId();
  const id = `mermaid-${rawId.replace(/[^a-zA-Z0-9]/g, "")}`;
  const [svg, setSvg] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const alive = useRef(true);

  useEffect(() => {
    alive.current = true;
    setSvg(null);
    setError(null);

    loadMermaid()
      .then((mermaid) => mermaid.render(id, source))
      .then(({ svg: rendered }) => {
        if (alive.current) setSvg(rendered);
      })
      .catch(() => {
        if (alive.current) setError("This diagram could not be rendered.");
      });

    return () => {
      alive.current = false;
    };
  }, [id, source]);

  /**
   * Injects a travelling pulse dot along every edge of the rendered diagram so
   * the workflow reads as live data flowing between agents.
   */
  const attachFlow = useCallback((node: HTMLDivElement | null) => {
    if (!node) return;
    const svgEl = node.querySelector("svg");
    if (!svgEl) return;
    const NS = "http://www.w3.org/2000/svg";
    const paths = Array.from(
      svgEl.querySelectorAll<SVGPathElement>(".edgePaths path, path.flowchart-link"),
    );

    paths.forEach((path, index) => {
      if (!path.id) path.id = `${id}-edge-${index}`;
      const dot = document.createElementNS(NS, "circle");
      dot.setAttribute("r", "3.2");
      dot.setAttribute("fill", "#7cc4fa");
      dot.setAttribute("opacity", "0.9");
      dot.style.filter = "drop-shadow(0 0 5px #5b8def)";

      const motionEl = document.createElementNS(NS, "animateMotion");
      motionEl.setAttribute("dur", "2.4s");
      motionEl.setAttribute("repeatCount", "indefinite");
      motionEl.setAttribute("begin", `${index * 0.35}s`);
      motionEl.setAttribute("rotate", "auto");

      const mpath = document.createElementNS(NS, "mpath");
      mpath.setAttributeNS("http://www.w3.org/1999/xlink", "href", `#${path.id}`);
      mpath.setAttribute("href", `#${path.id}`);
      motionEl.appendChild(mpath);

      const fade = document.createElementNS(NS, "animate");
      fade.setAttribute("attributeName", "opacity");
      fade.setAttribute("values", "0;1;1;0");
      fade.setAttribute("dur", "2.4s");
      fade.setAttribute("repeatCount", "indefinite");
      fade.setAttribute("begin", `${index * 0.35}s`);

      dot.appendChild(motionEl);
      dot.appendChild(fade);
      (path.parentNode ?? svgEl).appendChild(dot);
    });
  }, [id]);

  if (error) {
    return <p className="text-sm text-destructive">{error}</p>;
  }

  if (!svg) {
    return <div className="h-40 w-full animate-pulse rounded-lg bg-secondary/60" />;
  }

  return (
    <div
      ref={attachFlow}
      className="[&_svg]:mx-auto [&_svg]:h-auto [&_svg]:max-w-full"
      dangerouslySetInnerHTML={{ __html: svg }}
    />
  );
}

export function DiagramRenderer({ source }: { source: string }) {
  return (
    <div className="mt-3 overflow-x-auto rounded-xl border border-border bg-card p-4">
      <ClientOnly
        fallback={<div className="h-40 w-full animate-pulse rounded-lg bg-secondary/60" />}
      >
        <MermaidDiagram source={source} />
      </ClientOnly>
    </div>
  );
}
