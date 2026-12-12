import { ArrowRight } from "lucide-react";
import { Data, Go, colors, fmt, pct, sum } from "../model";
export default function Devices({ data, go }: { data: Data; go: Go }) {
  return (
    <section className="devices">
      {data.devices.map((d, i) => {
        const a = data.rows.filter((r) => r.id === d.device_id);
        return (
          <article key={d.device_id}>
            <h2>
              <i style={{ background: colors[i % 6] }} />
              {d.name}
            </h2>
            <p>{d.zone}</p>
            <strong>{fmt(sum(a))} кВт·ч</strong>
            {fmt(sum(a, "c"))} ₽ · {fmt(pct(sum(a), sum(data.rows)), 1)}%
            расхода
            <p>
              Номинал {fmt(d.rated_kw)} кВт · Ожидание {fmt(d.standby_w)} Вт
              <br />
              {d.shiftable ? "Можно переносить на ночь" : "Без переноса"}
            </p>
            <button className="primary" onClick={() => go(1, d.device_id)}>
              Посмотреть график <ArrowRight aria-hidden="true" />
            </button>
          </article>
        );
      })}
    </section>
  );
}
