import { ArrowRight } from "lucide-react";
import { Data, Go, rating, schedule, hour, fmt, options } from "../model";
import Events from "./Events";
export default function Advisor({ data, go }: { data: Data; go: Go }) {
  const { score, points } = rating(data),
    { best, peak, load } = schedule(data);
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
      <article>
        <h2>Когда запускать технику</h2>
        {best && data.rates[1] < data.rates[0] ? (
          <p>
            Самое свободное ночное окно с {hour(best.h)} до{" "}
            {hour((best.h + 2) % 24)}. Средняя нагрузка — {fmt(load)} кВт.
            Подойдёт для цикла до двух часов, если вы можете контролировать
            работу прибора.
          </p>
        ) : (
          <p>Нет более дешёвого двухчасового окна ночью.</p>
        )}
        Средний пик в {hour(peak.h)} · {fmt(peak.p)} кВт. Разнесите запуск
        мощных приборов по времени.
      </article>
      <Events data={data} />
    </>
  );
}
