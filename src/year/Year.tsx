import { deviceText, tr } from "../locale";
import { useMemo, useState } from "react";
import { Data, fmt, Unit } from "../model";

import Dropdown from "../analysis/Dropdown";
import Chart from "../charts/Chart";
export default function Year({
  source,
  simulation,
  m,
  pick,
}: {
  source: Data;
  simulation: boolean;
  m: number;
  pick: (month: number) => void;
}) {
  const months = tr(
    "Январь Февраль Март Апрель Май Июнь Июль Август Сентябрь Октябрь Ноябрь Декабрь",
  ).split(" ");
  const [id, select] = useState("");
  const [unit, setUnit] = useState<Unit>("e");
  const series = useMemo(
    () =>
      months.map((_, i) => {
        if (!simulation && i !== m) return null;
        const sums = new Map<string, { e: number; c: number }>();
        const dataset = source;
        for (const r of dataset.rows)
          if (+r.date.slice(5, 7) === i + 1)
            for (const k of ["", r.id]) {
              let v = sums.get(k);
              if (!v) {
                v = { e: 0, c: 0 };
                sums.set(k, v);
              }
              v.e += r.e;
              v.c += r.c;
            }
        return sums;
      }),
    [source, simulation, m],
  );
  const values = series.map((x) => x?.get(id));
  const total = values.reduce((s, v) => s + (v?.[unit] ?? 0), 0);
  const u = unit === "e" ? tr("кВт·ч") : "₽";
  return (
    <>
      <div className="between">
        <h2>
          {simulation
            ? tr("Сравнение месяцев · 2026")
            : tr("Данные отчёта · ") + source.dates[0].slice(0, 4)}
        </h2>
        <Dropdown
          title={tr("Прибор за год")}
          value={id}
          change={select}
          options={[
            { label: tr("Вся квартира"), value: "" },
            ...source.devices.map((d) => ({
              label: deviceText(d.name, d.device_id),
              value: d.device_id,
            })),
          ]}
        />
      </div>
      <div className="between">
        <b>
          {simulation ? tr("За год") : tr("За дни отчёта")} · {fmt(total)} {u}
        </b>
        {simulation ? (
          <span>
            {tr("В среднем за месяц · ")}
            {fmt(total / 12)} {u}
          </span>
        ) : (
          <small>
            {tr("В файле есть данные за ")}
            {source.dates.length}
            {tr(" дн. Остальные месяцы не заполнены.")}
          </small>
        )}
        <div className="switch">
          {(["e", "c"] as Unit[]).map((k) => (
            <button
              key={k}
              className={unit === k ? "active" : ""}
              onClick={() => setUnit(k)}
            >
              {k === "e" ? tr("кВт·ч") : "₽"}
            </button>
          ))}
        </div>
      </div>
      <Chart
        select={(i) => {
          if (values[i]) pick(i);
        }}
        option={{
          grid: { top: 15, left: 0, right: 10, bottom: 0, containLabel: true },
          tooltip: { trigger: "axis", confine: true },
          xAxis: {
            type: "category",
            data: months.map((s) => s.slice(0, 3)),
            axisLabel: { interval: 0, rotate: 40 },
          },
          yAxis: { type: "value" },
          series: [
            {
              type: "bar",
              name: u,
              barMaxWidth: 56,
              data: values.map((v, i) =>
                v
                  ? {
                      value: +v[unit].toFixed(2),
                      itemStyle: {
                        color: m === i ? "#164da9" : "#94c9f8",
                        borderRadius: [5, 5, 0, 0],
                      },
                    }
                  : null,
              ),
            },
          ],
        }}
      />
      <div className="between">
        {m >= 0 && (
          <b>
            {months[m]} · {fmt(values[m]!.e)}
            {tr(" кВт·ч · ")}
            {fmt(values[m]!.c)} ₽
          </b>
        )}
        {simulation && (
          <small>
            {tr("Нажмите на столбец, чтобы выбрать месяц для всех разделов.")}
          </small>
        )}
      </div>
    </>
  );
}
