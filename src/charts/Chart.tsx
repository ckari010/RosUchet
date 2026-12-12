import ChartTable from "./ChartTable";
import { large } from "../locale";
import { useEffect, useRef } from "react";
import { init, use, EChartsCoreOption } from "echarts/core";
import { BarChart, PieChart, LineChart } from "echarts/charts";
import { GridComponent, TooltipComponent } from "echarts/components";
import { SVGRenderer } from "echarts/renderers";
use([
  BarChart,
  PieChart,
  LineChart,
  GridComponent,
  TooltipComponent,
  SVGRenderer,
]);
export default function Chart({
  option,
  select,
}: {
  option: EChartsCoreOption;
  select?: (index: number) => void;
}) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current!,
      chart = init(el, undefined, { renderer: "svg" });
    const axes: EChartsCoreOption = {};
    if (large) {
      for (const key of ["xAxis", "yAxis"] as const) {
        const axis = option[key];
        if (!axis) continue;
        const readable = (a: { axisLabel?: object }) => ({
          ...a,
          axisLabel: {
            ...a.axisLabel,
            fontSize: 16,
            color: "#111",
            hideOverlap: true,
          },
        });
        axes[key] = Array.isArray(axis)
          ? axis.map(readable)
          : readable(axis as { axisLabel?: object });
      }
    }
    chart.setOption({
      animationDuration:
        large || window.matchMedia("(prefers-reduced-motion: reduce)").matches
          ? 0
          : 420,
      textStyle: {
        fontSize: large ? 16 : 12,
        color: large ? "#000" : "#374661",
        fontFamily: "Segoe UI, sans-serif",
      },
      ...option,
      ...axes,
    });
    if (select) chart.on("click", (p) => select(p.dataIndex));
    const observer = new ResizeObserver(() => chart.resize());
    observer.observe(el);
    return () => {
      observer.disconnect();
      chart.dispose();
    };
  }, [option, select]);
  return (
    <>
      <div ref={ref} className="chart" />
      {large && <ChartTable option={option} select={select} />}
    </>
  );
}
