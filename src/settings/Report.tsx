import { deviceText, tr } from "../locale";
import { savings } from "../advice/savings";
import { Data, short, fmt, sum, nameOf } from "../model";
import Metrics from "../overview/Metrics";
import Events from "../advice/Events";
export default function Report({ data }: { data: Data }) {
  return (
    <div id="print">
      <h1>{tr("АтомУчет · Отчёт по расходу")}</h1>
      {data.meter} · {short(data.dates[0])} — {short(data.dates.at(-1)!)}{" "}
      {data.dates[0].slice(0, 4)}
      <Metrics data={data} />
      <article>
        <h2>{tr("Потребление по приборам")}</h2>
        {data.devices.map((d) => {
          const a = data.rows.filter((r) => r.id === d.device_id);
          return (
            <p key={d.device_id}>
              {nameOf(d)} · {fmt(sum(a))}
              {tr(" кВт·ч · ")}
              {fmt(sum(a, "c"))} ₽
            </p>
          );
        })}
      </article>
      <article>
        <h2>{tr("Возможности экономии за период")}</h2>
        {savings(data).ideas.map((o, i) => (
          <p key={i}>
            {deviceText(o.name, o.id)} · {o.desc}
            {tr(" · до ")}
            {fmt(o.money)} ₽
          </p>
        ))}
      </article>
      <Events data={data} />
    </div>
  );
}
