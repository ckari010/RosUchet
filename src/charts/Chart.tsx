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
    chart.setOption({
      animationDuration: 420,
      textStyle: { fontFamily: "Segoe UI, sans-serif" },
      ...option,
    });
    if (select) chart.on("click", (p) => select(p.dataIndex));
    const observer = new ResizeObserver(() => chart.resize());
    observer.observe(el);
    return () => {
      observer.disconnect();
      chart.dispose();
    };
  }, [option, select]);
  return <div ref={ref} className="chart" />;
}
