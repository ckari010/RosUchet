import { deviceText, tr } from "../locale";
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
    [tr("День"), rows.filter((r) => r.day)],
    [tr("Ночь"), rows.filter((r) => !r.day)],
    [tr("Всего"), rows],
    [tr("Из них в ожидании"), idle],
  ] as const;
  return (
    <>
      <button onClick={() => go(2)}>
        <ArrowLeft />
        {tr("Все приборы")}
      </button>
      <div className="row">
        {img ? (
          <img src={img} alt="" width="90" />
        ) : (
          <DeviceIcon name={d.name} />
        )}
        <div>
          <h2>{deviceText(d.name, d.device_id)}</h2>
          {tr(d.zone)} ·{" "}
          {d.device_id.startsWith("USER-") ? tr("Мой прибор") : d.device_id}
          <br />
          <small>
            {tr("Номинал ")}
            {fmt(d.rated_kw)}
            {tr(" кВт · Ожидание ")}
            {fmt(d.standby_w)}
            {tr(" Вт ·")}{" "}
            {d.shiftable ? tr("Допускает перенос на ночь") : tr("Без переноса")}
          </small>
        </div>
      </div>
      <section className="metrics">
        {[
          [tr("Расход"), fmt(e) + tr(" кВт·ч")],
          [tr("Стоимость"), fmt(sum(rows, "c")) + " ₽"],
          [tr("Доля расхода"), fmt(pct(e, sum(data.rows)), 1) + "%"],
          [tr("В среднем за сутки"), fmt(e / data.dates.length) + tr(" кВт·ч")],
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
          <h2>{tr("За выбранный период")}</h2>
          <table>
            <thead>
              <tr>
                <th>{tr("Режим")}</th>
                <th>{tr("Часы")}</th>
                <th>{tr("кВт·ч")}</th>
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
            {tr("Пик · ")}
            {fmt(peak.p, 4)}
            {tr(" кВт — ")}
            {short(peak.date)}, {hour(peak.h)}
          </p>
          <b>
            {tr("Аномалии · ")}
            {alerts.length}
          </b>
          {alerts.map((r) => (
            <div key={r.date + r.h}>
              {short(r.date)} · {hour(r.h)} — {fmt(r.p, 4)}
              {tr(" кВт")}
            </div>
          ))}
        </article>
      </section>

      <button className="primary" onClick={() => go(1, d.device_id)}>
        {tr("Почасовая аналитика")}
      </button>
    </>
  );
}
