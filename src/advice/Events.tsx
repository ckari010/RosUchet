import { tr } from "../locale";
import DeviceIcon from "../devices/DeviceIcon";
import { Data, Row, sum, fmt, rawName, nameOf, short, hour } from "../model";

export default function Events({ data }: { data: Data }) {
  const { dates, rows, devices } = data;
  const slots = new Map<
    string,
    { t: string; h: number; p: number; top: Row }
  >();
  for (const r of rows) {
    const k = r.date + ":" + r.h;
    const slot = slots.get(k) ?? { t: r.date, h: r.h, p: 0, top: r };
    slot.p += r.p;
    if (r.p > slot.top.p) slot.top = r;
    slots.set(k, slot);
  }
  const peaks = Array.from(slots.values()).sort((a, b) => b.p - a.p);
  const icon = (r: Row) => rawName(devices.find((d) => d.device_id === r.id)!);
  const name = (r: Row) => nameOf(devices.find((d) => d.device_id === r.id)!);
  const alarms = rows.filter((r) => r.alarm);
  return (
    <>
      <section>
        <article>
          <h2>{tr("Пиковые часы")}</h2>
          {peaks.slice(0, 4).map((x, i) => (
            <div className="item" key={i}>
              <h3>
                {short(x.t)} · {hour(x.h)} — {fmt(x.p, 3)}
                {tr(" кВт")}
              </h3>
              <DeviceIcon name={icon(x.top)} />
              {tr("Основная нагрузка · ")}
              {name(x.top)} ({fmt(x.top.p)}
              {tr(" кВт)")}
            </div>
          ))}
        </article>
        <article>
          <h2>
            {tr("Аномалии · ")}
            {alarms.length}
          </h2>
          {alarms.map((r, i) => (
            <div className="item" key={i}>
              <h3>
                {short(r.date)} · {hour(r.h)} — {fmt(r.p)}
                {tr(" кВт")}
              </h3>
              <DeviceIcon name={icon(r)} />
              {name(r)}
            </div>
          ))}
          {tr(
            "Проверьте режим приборов. Отмечены превышения номинала и аномалии из файла.",
          )}
        </article>
      </section>
    </>
  );
}
