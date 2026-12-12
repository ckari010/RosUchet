import { EChartsCoreOption } from "echarts/core";
import { fmt } from "../model";
import { tr } from "../locale";
type Series = { name: string; data: (number | null | { value: number })[] };
export default function ChartTable({
  option,
  select,
}: {
  option: EChartsCoreOption;
  select?: (index: number) => void;
}) {
  const { xAxis, series } = option as {
    xAxis?: { data?: string[] };
    series?: Series[];
  };
  if (!xAxis?.data || !series?.length || xAxis.data.length > 100) return null;
  return (
    <details className="chart-table">
      <summary>{tr("Таблица значений")}</summary>
      <div className="scroll">
        <table>
          <thead>
            <tr>
              <th scope="col">{tr("Интервал")}</th>
              {series.map((s) => (
                <th key={s.name} scope="col">
                  {s.name}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {xAxis.data.map((x, i) => (
              <tr key={i}>
                <th scope="row">
                  {select && series[0].data[i] != null ? (
                    <button onClick={() => select(i)}>{x}</button>
                  ) : (
                    x
                  )}
                </th>
                {series.map((s) => {
                  const n = s.data[i];
                  return (
                    <td key={s.name}>
                      {n == null
                        ? "—"
                        : fmt(typeof n === "number" ? n : n.value, 3)}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </details>
  );
}
