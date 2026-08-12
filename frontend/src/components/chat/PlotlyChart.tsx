import Plotly from "plotly.js-dist-min";
import createPlotlyComponent from "react-plotly.js/factory";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const Plot = createPlotlyComponent(Plotly as any);

export default function PlotlyChart({ chartJson }: { chartJson: string }) {
  let figure: { data?: unknown[]; layout?: Record<string, unknown> };
  try {
    figure = JSON.parse(chartJson);
  } catch {
    return (
      <p className="text-sm text-destructive">This chart could not be parsed.</p>
    );
  }

  return (
    <Plot
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      data={(figure.data ?? []) as any}
      layout={
        {
          autosize: true,
          margin: { l: 48, r: 20, t: 32, b: 44 },
          paper_bgcolor: "rgba(0,0,0,0)",
          plot_bgcolor: "rgba(0,0,0,0)",
          font: { color: "#c9c9cd", family: "Inter Variable, system-ui, sans-serif" },
          xaxis: { gridcolor: "#26262b", zerolinecolor: "#26262b" },
          yaxis: { gridcolor: "#26262b", zerolinecolor: "#26262b" },
          colorway: ["#5b8def", "#7cc4fa", "#a78bfa", "#34d399", "#f59e0b"],
          legend: { orientation: "h", y: -0.2 },
          ...(figure.layout ?? {}),
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
        } as any
      }
      config={{ displayModeBar: false, responsive: true }}
      style={{ width: "100%", height: "320px" }}
      useResizeHandler
    />
  );
}
