import { tr } from "../locale";
import DeviceIcon from "../devices/DeviceIcon";
import Compare from "./Compare";
import Weather from "./Weather";
import Dropdown from "./Dropdown";
import { useState } from "react";
import { View } from "../charts/types";
import { Data, short, nameOf, sum, fmt } from "../model";
import Consumption from "../charts/Consumption";

import Heatmap from "./Heatmap";
export default function Analysis(
  props: View & { initial: string; source: Data },
) {
  const [tab, open] = useState(0);
  const { data, unit, initial } = props;
  const [selectedDate, setDate] = useState(""),
    [id, setId] = useState(initial);
  const date = data.dates.includes(selectedDate) ? selectedDate : "";
  const rows = data.rows.filter(
    (r) => (!date || date === r.date) && (!id || r.id === id),
  );
  return (
    <>
      <div className="row">
        {[tr("Потребление"), tr("Сравнение периодов"), tr("Погода")].map(
          (t, i) => (
            <button
              key={i}
              className={tab === i ? "primary" : ""}
              onClick={() => open(i)}
            >
              {t}
            </button>
          ),
        )}
      </div>
      {tab === 1 ? (
        <Compare key={data.dates.join()} data={data} source={props.source} />
      ) : tab === 2 ? (
        <Weather data={data} />
      ) : (
        <>
          <div className="row">
            <Dropdown
              title={tr("День")}
              change={setDate}
              value={date}
              options={[
                { label: tr("Все дни"), value: "" },
                ...data.dates.map((t) => ({ label: short(t), value: t })),
              ]}
            />
            <Dropdown
              title={tr("Прибор")}
              change={(v) => props.go(1, v)}
              value={id}
              options={[
                { label: tr("Все приборы"), value: "" },
                ...data.devices.map((d) => ({
                  label: nameOf(d),
                  value: d.device_id,
                })),
              ]}
            />
          </div>
          <section className="hourly">
            <Consumption {...props} rows={rows} />
          </section>
          <Heatmap
            key={data.dates.join() + date + ":" + id}
            dates={date ? [date] : data.dates}
            rows={rows}
            unit={unit}
          />
          <article className="scroll">
            <h2>{tr("Расход по приборам")}</h2>
            <table>
              <thead>
                <tr>
                  {[
                    tr("Устройство"),
                    tr("День, кВт·ч"),
                    tr("Ночь, кВт·ч"),
                    tr("Всего, кВт·ч"),
                    tr("Стоимость, ₽"),
                  ].map((x) => (
                    <th key={x}>{x}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {data.devices
                  .filter((d) => !id || id === d.device_id)
                  .map((d) => {
                    const a = rows.filter((r) => r.id === d.device_id);
                    return (
                      <tr key={d.device_id}>
                        <td>
                          <DeviceIcon name={d.name} />
                          {nameOf(d)}
                        </td>
                        <td>{fmt(sum(a.filter((r) => r.day)))}</td>
                        <td>{fmt(sum(a.filter((r) => !r.day)))}</td>
                        <td>{fmt(sum(a))}</td>
                        <td>{fmt(sum(a, "c"))}</td>
                      </tr>
                    );
                  })}
              </tbody>
            </table>
          </article>
        </>
      )}
    </>
  );
}
