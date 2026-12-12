import { tr } from "../locale";
import { useState } from "react";
import DateRange from "../layout/DateRange";
import Chart from "../charts/Chart";
import { Data, fmt, sum, nameOf, Row } from "../model";

const signed = (n: number) => (n > 0 ? "+" : "") + fmt(n);
export default function Compare({
  data,
  source,
}: {
  data: Data;
  source: Data;
}) {
  const { rows, devices } = source;
  const dates = data.dates.length > 1 ? data.dates : source.dates;
  const n = Math.max(1, Math.floor(dates.length / 2));
  const [before, setBefore] = useState(dates.slice(0, n));
  const [after, setAfter] = useState(dates.slice(-n));
  if (dates.length < 2)
    return <p>{tr("В календаре сверху выберите хотя бы два дня.")}</p>;
  const a = rows.filter((r) => r.date >= before[0] && r.date <= before.at(-1)!),
    b = rows.filter((r) => r.date >= after[0] && r.date <= after.at(-1)!);
  const mean = before.length !== after.length;
  function value(rs: Row[], days: string[], key: "c" | "e" = "c") {
    return sum(rs, key) / (mean ? days.length : 1);
  }
  const first = value(a, before),
    last = value(b, after),
    delta = +(last - first).toFixed(2);
  const parts = devices
    .map((d) => {
      const x = a.filter((r) => r.id === d.device_id),
        y = b.filter((r) => r.id === d.device_id);
      const old = value(x, before),
        now = value(y, after);
      return {
        name: nameOf(d),
        old,
        now,
        diff: now - old,
        energy: value(y, after, "e") - value(x, before, "e"),
      };
    })
    .sort((x, y) => (delta < 0 ? x.diff - y.diff : y.diff - x.diff));
  const lead = parts[0];
  const unit = mean ? tr(" ₽/день") : " ₽";
  return (
    <>
      <div className="row compareDates">
        {tr("Первый период")}{" "}
        <DateRange available={source.dates} dates={before} apply={setBefore} />
        {tr("Второй период")}{" "}
        <DateRange available={source.dates} dates={after} apply={setAfter} />
      </div>
      {before.some((t) => after.includes(t)) && (
        <small>
          {tr("Периоды пересекаются. Общие дни учитываются в обоих расчётах.")}
        </small>
      )}
      <section className="plots">
        <article>
          <h2>
            {mean ? tr("Средние расходы за день") : tr("Расходы за период")}{" "}
            {delta === 0
              ? tr("не изменились")
              : (delta > 0 ? tr("выросли") : tr("снизились")) +
                tr(" на ") +
                fmt(Math.abs(delta)) +
                " ₽"}{" "}
            {first > 0 &&
              delta !== 0 &&
              "(" + signed((100 * delta) / first) + "%)"}
          </h2>
          <strong>
            {fmt(first)}
            {unit} → {fmt(last)}
            {unit}
          </strong>
          {mean && (
            <p>
              {tr(
                "Периоды разной длины, поэтому сравниваем средние за сутки. Всего за первый период — ",
              )}
              {fmt(sum(a, "c"))}
              {tr(" ₽, за второй —")} {fmt(sum(b, "c"))} ₽.
            </p>
          )}
          {delta !== 0 && (
            <p>
              {tr("Больше всего на ")}
              {delta > 0 ? tr("рост") : tr("снижение")}
              {tr(" расходов повлиял прибор «")}
              {lead.name}
              {tr("». Изменение составило ")}
              {signed(lead.diff)}
              {unit}
              {tr(", расход энергии изменился на ")}
              {signed(lead.energy)}
              {tr(" кВт·ч")}
              {mean ? tr(" в сутки") : ""}.
            </p>
          )}
          <p>{tr("Как изменились расходы по тарифам")}</p>
          {[true, false].map((day) => (
            <div key={String(day)} className="between">
              <span>{day ? tr("День") : tr("Ночь")}</span>
              <b>
                {signed(
                  value(
                    b.filter((r) => r.day === day),
                    after,
                  ) -
                    value(
                      a.filter((r) => r.day === day),
                      before,
                    ),
                )}
                {unit}
              </b>
            </div>
          ))}
        </article>
        <article>
          <h2>
            {tr("Потребление по часам, кВт·ч")}
            {mean ? tr(" в сутки") : ""}
          </h2>
          <Chart
            option={{
              color: ["#72bdf3", "#173eaa"],
              legend: { bottom: 0 },
              tooltip: { trigger: "axis", confine: true },
              grid: {
                left: 5,
                right: 14,
                top: 25,
                bottom: 40,
                containLabel: true,
              },
              xAxis: {
                type: "category",
                data: Array.from({ length: 24 }, (_, h) => h + ":00"),
              },
              yAxis: { type: "value" },
              series: [a, b].map((rs, i) => ({
                name: i ? tr("Второй период") : tr("Первый период"),
                type: "line",
                symbolSize: 5,
                data: Array.from(
                  { length: 24 },
                  (_, h) =>
                    +value(
                      rs.filter((r) => r.h === h),
                      i ? after : before,
                      "e",
                    ).toFixed(3),
                ),
              })),
            }}
          />
        </article>
      </section>
      <article className="scroll">
        <h2>
          {tr("Вклад каждого прибора")}
          {mean ? tr(" за сутки") : ""}
        </h2>
        <table>
          <thead>
            <tr>
              {[
                tr("Прибор"),
                tr("Было, ₽"),
                tr("Стало, ₽"),
                tr("Разница, ₽"),
                tr("Разница, кВт·ч"),
              ].map((t) => (
                <th key={t}>{t}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {parts.map((p, i) => (
              <tr key={i}>
                <td>{p.name}</td>
                <td>{fmt(p.old)}</td>
                <td>{fmt(p.now)}</td>
                <td>
                  <b>{signed(p.diff)}</b>
                </td>
                <td>{signed(p.energy)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </article>
    </>
  );
}
