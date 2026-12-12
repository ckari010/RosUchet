import { useMemo, useState } from "react";
import { Data, fmt, sum, Unit } from "../model";
import { devices, month } from "./generate";
import Chart from "../charts/Chart";
import Apartment from "../apartment/Apartment";
import Gallery from "../devices/Gallery";
import Analysis from "../analysis/Analysis";
import Dropdown from "../analysis/Dropdown";
const months =
  "Январь Февраль Март Апрель Май Июнь Июль Август Сентябрь Октябрь Ноябрь Декабрь".split(
    " ",
  );
export default function Year({ source }: { source: Data }) {
  const [m, setMonth] = useState(0),
    [id, setId] = useState(""),
    [page, setPage] = useState(7),
    [unit, setUnit] = useState<Unit>("e");
  const series = useMemo(
    () =>
      months.map((_, i) => {
        const sums = new Map<string, { e: number; c: number }>();
        for (const r of month(source, i).rows) {
          for (const k of ["", r.id]) {
            let v = sums.get(k);
            if (!v) {
              v = { e: 0, c: 0 };
              sums.set(k, v);
            }
            v.e += r.e;
            v.c += r.c;
          }
        }
        return sums;
      }),
    [source],
  );
  const data = useMemo(() => month(source, m), [source, m]);
  const values = series.map((x) => x.get(id)!);
  const total = values.reduce((s, v) => s + v[unit], 0);
  const u = unit === "e" ? "кВт·ч" : "₽";
  const go = (n: number, key = "") => {
    setPage(n);
    setId(key);
    document.getElementById("month-detail")?.scrollIntoView();
  };
  return (
    <>
      <div className="between">
        <div>
          <h2>Симуляция за 2026 год</h2>
          <small>
            Модель квартиры · {devices.length} приборов · 365 дней. Показания
            сгенерированы отдельно от отчёта.
          </small>
        </div>
        <Dropdown
          title="Прибор за год"
          value={id}
          change={(key) => {
            setId(key);
            setPage(key ? 2 : 7);
          }}
          options={[
            { label: "Вся квартира", value: "" },
            ...devices.map((d) => ({ label: d.name, value: d.device_id })),
          ]}
        />
      </div>
      <div className="between">
        <b>
          За год · {fmt(total)} {u}
        </b>
        <span>
          В среднем за месяц · {fmt(total / 12)} {u}
        </span>
        <div className="switch">
          {(["e", "c"] as Unit[]).map((k) => (
            <button
              key={k}
              className={unit === k ? "active" : ""}
              onClick={() => setUnit(k)}
            >
              {k === "e" ? "кВт·ч" : "₽"}
            </button>
          ))}
        </div>
      </div>
      <Chart
        select={setMonth}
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
              data: values.map((v, i) => ({
                value: +v[unit].toFixed(2),
                itemStyle: {
                  color: m === i ? "#164da9" : "#94c9f8",
                  borderRadius: [5, 5, 0, 0],
                },
              })),
            },
          ],
        }}
      />
      <div className="between" id="month-detail">
        <div className="row">
          <Dropdown
            title="Месяц"
            value={String(m)}
            change={(x) => setMonth(+x)}
            options={months.map((label, i) => ({ label, value: String(i) }))}
          />
          <b>
            {fmt(values[m].e)} кВт·ч · {fmt(values[m].c)} ₽
          </b>
        </div>
        <div className="row">
          <button onClick={() => go(7)}>План квартиры</button>
          <button onClick={() => go(2)}>Все приборы</button>
        </div>
      </div>
      {page === 7 ? (
        <Apartment key={m} data={data} go={go} />
      ) : page === 1 ? (
        <Analysis
          key={m + id}
          data={data}
          initial={id}
          unit={unit}
          setUnit={setUnit}
          go={go}
        />
      ) : (
        <Gallery
          key={m + id}
          data={data}
          id={id}
          unit={unit}
          setUnit={setUnit}
          go={go}
        />
      )}
    </>
  );
}
