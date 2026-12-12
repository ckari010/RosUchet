import { tr } from "../locale";
import Chart from "./Chart";
import { Plot, label } from "./types";
import { fmt, short, sum, hour, Unit } from "../model";
export default function Consumption({
  rows,
  data,
  unit,
  setUnit,
  daily,
}: Plot) {
  const step = daily ? Math.ceil(data.dates.length / 45) : 1;
  const groups: { x: string; a: typeof rows }[] = daily
    ? data.dates
        .filter((_, i) => i % step === 0)
        .map((t, i) => ({
          x:
            short(t) +
            (step > 1
              ? " – " +
                short(
                  data.dates[Math.min(data.dates.length, (i + 1) * step) - 1],
                )
              : ""),
          a: [],
        }))
    : Array.from({ length: 24 }, (_, h) => ({ x: hour(h), a: [] }));
  const pos = new Map(data.dates.map((t, i) => [t, Math.floor(i / step)]));
  for (const r of rows) groups[daily ? pos.get(r.date)! : r.h].a.push(r);
  const zones = [
    { name: tr("День"), color: "#2059be" },
    { name: tr("Ночь"), color: "#71c6ff" },
  ];
  return (
    <article>
      <div className="between">
        <h2>{daily ? tr("Динамика потребления") : tr("По часам суток")}</h2>
        <div className="switch">
          {(["e", "c"] as Unit[]).map((u) => (
            <button
              key={u}
              className={u === unit ? "active" : ""}
              onClick={() => setUnit(u)}
            >
              {label(u)}
            </button>
          ))}
        </div>
      </div>
      <div className="legend">
        {zones.map((z, i) => (
          <span key={i}>
            <i style={{ background: z.color }} />
            {z.name} ·{" "}
            {fmt(
              sum(
                rows.filter((r) => r.day === !i),
                unit,
              ),
            )}{" "}
            {label(unit)}
          </span>
        ))}
      </div>
      <Chart
        option={{
          tooltip: {
            trigger: "axis",
            confine: true,
            axisPointer: { type: "shadow" },
            valueFormatter: (v: number) => fmt(v, 3) + " " + label(unit),
          },
          grid: { top: 14, left: 4, right: 8, bottom: 3, containLabel: true },
          xAxis: {
            type: "category",
            data: groups.map((g) => g.x),
            axisTick: { show: false },
            axisLine: { show: false },
            axisLabel: { color: "#60789a", hideOverlap: true, margin: 14 },
          },
          yAxis: {
            type: "value",
            splitNumber: 4,
            axisLabel: { color: "#60789a" },
            splitLine: { lineStyle: { type: "dashed", color: "#dbe6f5" } },
          },
          series: zones.map((z, i) => ({
            name: z.name+" · "+label(unit),
            type: "bar",
            stack: "total",
            barWidth: "55%",
            barMaxWidth: 46,
            itemStyle: {
              color: z.color,
              borderRadius: i ? [7, 7, 0, 0] : [0, 0, 3, 3],
            },
            data: groups.map((g) => {
              const n = sum(
                g.a.filter((r) => r.day === !i),
                unit,
              );
              return !i && !g.a.some((r) => !r.day && r[unit])
                ? { value: n, itemStyle: { borderRadius: [7, 7, 3, 3] } }
                : n;
            }),
          })),
        }}
      />
    </article>
  );
}
