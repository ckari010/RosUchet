import { tr } from "../locale";
import Chart from "./Chart";
import { Plot, label } from "./types";
import { fmt, sum, nameOf, pct, colors } from "../model";
export default function Breakdown({ rows, data, unit, go }: Plot) {
  const total = sum(rows, unit);
  const ranked = data.devices
    .map((d, i) => ({
      id: d.device_id,
      name: nameOf(d),
      value: sum(
        rows.filter((r) => r.id === d.device_id),
        unit,
      ),
      itemStyle: { color: colors[i % 6] },
    }))
    .filter((d) => rows.some((r) => r.id === d.id))
    .sort((a, b) => b.value - a.value);
  const parts = (
    ranked.length > 6
      ? [
          ...ranked.slice(0, 5),
          {
            id: "",
            name: tr("Прочие (") + (ranked.length - 5) + ")",
            value: ranked.slice(5).reduce((s, d) => s + d.value, 0),
          },
        ]
      : ranked
  ).map((d, i) => ({ ...d, itemStyle: { color: colors[i] } }));
  return (
    <article className="distribution">
      <h2>{tr("По устройствам")}</h2>
      <div className="breakdown">
        <div className="ring">
          <Chart
            select={(i) => go(parts[i].id ? 2 : 1, parts[i].id)}
            option={{
              tooltip: { show: false },
              series: [
                {
                  type: "pie",
                  radius: ["65%", "92%"],
                  padAngle: parts.length === 1 ? 0 : 2,
                  itemStyle: { borderRadius: 5 },
                  label: { show: false },
                  stillShowZeroSum: false,
                  data: parts,
                },
              ],
            }}
          />
          <div className="center">
            <span
              style={{
                fontSize:
                  Math.min(12, 99 / Math.max(1, fmt(total, 1).length)) + "cqi",
              }}
            >
              {fmt(total, 1)}
            </span>
            <small>{label(unit)}</small>
          </div>
        </div>
        <div className="list">
          {parts.map((d) => (
            <button key={d.id} onClick={() => go(d.id ? 2 : 1, d.id)}>
              <i style={{ background: d.itemStyle.color }} />
              <span>
                {d.name}
                <small>
                  {fmt(d.value)} {label(unit)}
                </small>
              </span>
              <b>{fmt(pct(d.value, total), 1)}%</b>
            </button>
          ))}
        </div>
      </div>
    </article>
  );
}
