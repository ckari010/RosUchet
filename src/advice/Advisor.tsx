import Schedule from "./Schedule";
import { ArrowRight } from "lucide-react";
import { Data, Go, rating, fmt, options } from "../model";
import Events from "./Events";
export default function Advisor({ data, go }: { data: Data; go: Go }) {
  const { score, points } = rating(data);
  return (
    <>
      <section>
        <article>
          <h2>Экономия за период</h2>
          {options(data).map((o, i) => (
            <div className="item" key={i}>
              <div className="between">
                <h3>{o.name}</h3>
                <b>до {fmt(o.money)} ₽</b>
              </div>
              {o.desc}
              {o.energy > 0 && " · до " + fmt(o.energy) + " кВт·ч"}
            </div>
          ))}
          <button className="primary" onClick={() => go(4)}>
            Проверить сценарий <ArrowRight aria-hidden="true" />
          </button>
        </article>
        <article>
          <h2>Энергорейтинг · {score} из 100</h2>
          {points.map(([label, weight, value, desc]) => (
            <div className="item" key={label}>
              <div className="between">
                <h3>{label}</h3>
                <b>
                  {Math.round(weight * value)} / {weight}
                </b>
              </div>
              {desc}
            </div>
          ))}
        </article>
      </section>
      <Schedule data={data} />
      <Events data={data} />
    </>
  );
}
