import { tr } from "../locale";
import { useState } from "react";
import { Data, short, fmt, sum, nameOf } from "../model";
import Chart from "../charts/Chart";
import Dropdown from "./Dropdown";
export default function Weather({ data }: { data: Data }) {
  const { dates, devices, rows } = data;
  const [id, choose] = useState("");
  const key = "atom-weather:" + data.meter;
  const [values, set] = useState<Record<string, string>>(() =>
    JSON.parse(localStorage.getItem(key) || "{}"),
  );
  const [demo, mode] = useState(!dates.some((t) => values[t]));
  const daily = new Map(dates.map((t) => [t, { e: 0, c: 0 }]));
  for (const r of rows)
    if (!id || r.id === id) {
      const d = daily.get(r.date)!;
      d.e += r.e;
      d.c += r.c;
    }
  const points = dates.map((t) => {
    const day = Number(t.slice(-2));
    const v = values[t]?.trim().replace(",", ".");
    const temp = demo
      ? data.meter === "SIM-2026"
        ? [-8, -6, 0, 9, 16, 20, 23, 21, 15, 8, 1, -5][+t.slice(5, 7) - 1] +
          Math.round(4 * Math.sin(day * 1.7))
        : [-3, -6, -2, 1, -1, -8, -5][(day - 1) % 7]
      : v && Number.isFinite(+v) && Math.abs(+v) <= 90
        ? +v
        : null;

    return { t, temp, ...daily.get(t)! };
  });
  const valid = points
    .filter((p) => p.temp !== null)
    .sort((a, b) => a.temp! - b.temp!);
  const cold = valid[0],
    warm = valid.at(-1);
  return (
    <>
      <div className="between">
        <h2>{tr("Температура на улице и расход света")}</h2>
        <Dropdown
          title={tr("Прибор")}
          value={id}
          change={choose}
          options={[
            { label: tr("Все приборы"), value: "" },
            ...devices.map((d) => ({ label: nameOf(d), value: d.device_id })),
          ]}
        />
      </div>
      <div className="row">
        <button className={demo ? "primary" : ""} onClick={() => mode(true)}>
          {tr("Демо")}
        </button>
        <button className={!demo ? "primary" : ""} onClick={() => mode(false)}>
          {tr("Мои температуры")}
        </button>
      </div>
      <div>
        {demo ? (
          <b>
            {tr(
              "Температуры смоделированы для примера. Расход взят из выбранного набора данных.",
            )}
          </b>
        ) : (
          tr(
            "Введите среднюю температуру за сутки от −90 до +90 °C в таблице. Значения сохраняются в этом браузере.",
          )
        )}
      </div>
      <Chart
        option={{
          tooltip: { trigger: "axis", confine: true },
          legend: { bottom: 0 },
          grid: {
            left: 10,
            right: 10,
            top: 36,
            bottom: 40,
            containLabel: true,
          },
          xAxis: { type: "category", data: dates.map(short) },
          yAxis: [
            { type: "value", name: tr("кВт·ч") },
            {
              type: "value",
              name: "°C",
              scale: true,
              splitLine: { show: false },
            },
          ],
          series: [
            {
              name: tr("Расход, кВт·ч"),
              type: "bar",
              color: "#2059be",
              barMaxWidth: 45,
              data: points.map((p) => +p.e.toFixed(2)),
            },
            {
              name: tr("Температура, °C"),
              type: "line",
              color: "#c26113",
              symbolSize: 9,
              yAxisIndex: 1,
              data: points.map((p) => p.temp),
            },
          ],
        }}
      />
      <div>
        {cold && warm && cold.temp !== warm.temp ? (
          <>
            {tr("В самый холодный день (")}
            {short(cold.t)}, {cold.temp}
            {tr(" °C) расход составил ")}
            <b>
              {fmt(cold.e)}
              {tr(" кВт·ч")}
            </b>
            {tr(", в самый тёплый (")}
            {short(warm.t)}, {warm.temp} °C) —{" "}
            <b>
              {fmt(warm.e)}
              {tr(" кВт·ч")}
            </b>
            {tr(". Разница —")} {fmt(Math.abs(cold.e - warm.e))}
            {tr(" кВт·ч. На расход могли повлиять и другие факторы.")}
          </>
        ) : (
          tr("Для сравнения нужны два дня с разной температурой.")
        )}
      </div>
      <article className="scroll">
        <table>
          <thead>
            <tr>
              {[
                tr("Дата"),
                tr("Температура, °C"),
                tr("Расход, кВт·ч"),
                tr("Сумма, ₽"),
              ].map((x) => (
                <th key={x}>{x}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {points.map((p) => (
              <tr key={p.t}>
                <td>{short(p.t)}</td>
                <td>
                  {demo ? (
                    p.temp
                  ) : (
                    <input
                      style={{ width: 95 }}
                      type="text"
                      aria-label={tr("Температура ") + short(p.t)}
                      placeholder="°C"
                      aria-invalid={!!values[p.t] && p.temp === null}
                      value={values[p.t] || ""}
                      onChange={(e) => {
                        const next = { ...values, [p.t]: e.target.value };
                        set(next);
                        localStorage.setItem(key, JSON.stringify(next));
                      }}
                    />
                  )}
                  {!demo &&
                    values[p.t] &&
                    p.temp === null &&
                    tr(" Проверьте °C")}
                </td>
                <td>{fmt(p.e)}</td>
                <td>{fmt(p.c)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </article>
    </>
  );
}
