import DeviceIcon from "./DeviceIcon";
import { ArrowLeft } from "lucide-react";
import { Device, sum, fmt, pct, hour, short } from "../model";
import { View } from "../charts/types";
import Consumption from "../charts/Consumption";

import { picture } from "./picture";
export default function Detail(props: View & { device: Device }) {
  const { device: d, data, go, unit } = props;
  const rows = data.rows.filter((r) => r.id === d.device_id);
  const peak = rows.reduce((a, b) => (a.p >= b.p ? a : b));
  const idle = rows.filter((r) => r.standby),
    alerts = rows.filter((r) => r.alarm);
  const e = sum(rows),
    img = picture(d.name);
  const zones = [
    ["День", rows.filter((r) => r.day)],
    ["Ночь", rows.filter((r) => !r.day)],
    ["Всего", rows],
    ["Из них в ожидании", idle],
  ] as const;
  return (
    <>
      <button onClick={() => go(2)}>
        <ArrowLeft />
        Все приборы
      </button>
      <div className="row">
        {img ? (
          <img src={img} alt="" width="90" />
        ) : (
          <DeviceIcon name={d.name} />
        )}
        <div>
          <h2>{d.name}</h2>
          {d.zone} ·{" "}
          {d.device_id.startsWith("USER-") ? "Мой прибор" : d.device_id}
          <br />
          <small>
            Номинал {fmt(d.rated_kw)} кВт · Ожидание {fmt(d.standby_w)} Вт ·{" "}
            {d.shiftable ? "Допускает перенос на ночь" : "Без переноса"}
          </small>
        </div>
      </div>
      <section className="metrics">
        {[
          ["Расход", fmt(e) + " кВт·ч"],
          ["Стоимость", fmt(sum(rows, "c")) + " ₽"],
          ["Доля расхода", fmt(pct(e, sum(data.rows)), 1) + "%"],
          ["В среднем за сутки", fmt(e / data.dates.length) + " кВт·ч"],
        ].map(([k, v]) => (
          <div key={k}>
            {k}
            <strong>{v}</strong>
          </div>
        ))}
      </section>
      <section className="plots">
        <Consumption {...props} daily rows={rows} />
        <article className="scroll">
          <h2>За выбранный период</h2>
          <table>
            <thead>
              <tr>
                <th>Режим</th>
                <th>Часы</th>
                <th>кВт·ч</th>
                <th>₽</th>
              </tr>
            </thead>
            <tbody>
              {zones.map(([title, a]) => (
                <tr key={title}>
                  <td>{title}</td>
                  <td>{a.length}</td>
                  <td>{fmt(sum(a), 4)}</td>
                  <td>{fmt(sum(a, "c"))}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <p>
            Пик · {fmt(peak.p, 4)} кВт — {short(peak.date)}, {hour(peak.h)}
          </p>
          <b>Аномалии · {alerts.length}</b>
          {alerts.map((r) => (
            <div key={r.date + r.h}>
              {short(r.date)} · {hour(r.h)} — {fmt(r.p, 4)} кВт
            </div>
          ))}
        </article>
      </section>

      <button className="primary" onClick={() => go(1, d.device_id)}>
        Почасовая аналитика
      </button>
    </>
  );
}
