import { Data, Row, sum, fmt, nameOf, short, hour } from "../model";
import Limit from "../overview/Limit";
export default function Events({ data }: { data: Data }) {
  const { dates, rows, devices } = data;
  const peaks = dates
    .flatMap((t) =>
      Array.from({ length: 24 }, (_, h) => {
        const a = rows.filter((r) => r.date === t && r.h === h);
        return { t, h, p: sum(a, "p"), top: a.sort((x, y) => y.p - x.p)[0] };
      }),
    )
    .sort((a, b) => b.p - a.p);
  const name = (r: Row) => nameOf(devices.find((d) => d.device_id === r.id)!);
  const alarms = rows.filter((r) => r.alarm);
  return (
    <>
      <Limit data={data} />
      <section>
        <article>
          <h2>Пиковые часы</h2>
          {peaks.slice(0, 4).map((x, i) => (
            <div className="item" key={i}>
              <h3>
                {short(x.t)} · {hour(x.h)} — {fmt(x.p, 3)} кВт
              </h3>
              Основная нагрузка · {name(x.top)} ({fmt(x.top.p)} кВт)
            </div>
          ))}
        </article>
        <article>
          <h2>Аномалии · {alarms.length}</h2>
          {alarms.map((r, i) => (
            <div className="item" key={i}>
              <h3>
                {short(r.date)} · {hour(r.h)} — {fmt(r.p)} кВт
              </h3>
              {name(r)}
            </div>
          ))}
          Проверьте режим приборов. Отмечены превышения номинала и аномалии из
          файла.
        </article>
      </section>
    </>
  );
}
