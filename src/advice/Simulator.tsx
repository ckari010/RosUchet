import { ArrowRight } from "lucide-react";
import { Data, totals, options, fmt, hour } from "../model";
export default function Simulator({
  data,
  shifts,
  change,
}: {
  data: Data;
  shifts: number[];
  change: (v: number[]) => void;
}) {
  const opts = options(data);
  const { scale, bill, forecast, limit } = totals(data);
  const saved =
    opts.reduce((s, o, i) => s + (o.money * shifts[i]) / 100, 0) * scale;
  const energy =
    forecast - ((opts.at(-1)!.energy * shifts.at(-1)!) / 100) * scale;
  return (
    <>
      <div className="row">
        {["Без изменений", "Только стирка ночью", "По 30% для всех"].map(
          (s, i) => {
            const values = opts.map((o) =>
              i === 0
                ? 0
                : i === 1
                  ? /стиральн|посудомоеч/i.test(o.name)
                    ? 100
                    : 0
                  : 30,
            );
            return (
              <button
                key={s}
                className={
                  values.every((v, k) => v === shifts[k]) ? "primary" : ""
                }
                onClick={() => change(values)}
              >
                {s}
              </button>
            );
          },
        )}
      </div>
      <section>
        <article>
          <h2>Что если изменить привычки?</h2>
          {opts.map((o, i) => (
            <label className="item" key={i}>
              <span className="between">
                <b>{o.name}</b>
                {shifts[i]}%
              </span>
              {o.desc}
              <input
                type="range"
                aria-label={o.name}
                aria-valuetext={shifts[i] + "%"}
                style={{ backgroundSize: shifts[i] + "% 6px, 100% 6px" }}
                value={shifts[i]}
                onChange={(e) =>
                  change(shifts.map((v, k) => (i === k ? +e.target.value : v)))
                }
              />
            </label>
          ))}
          Ночной тариф с {hour(data.hours[1])} до {hour(data.hours[0])}.
        </article>
        <article className="banner result">
          <h2>Экономия за месяц</h2>
          <strong>{fmt(saved)} ₽</strong>Счёт · {fmt(bill)}{" "}
          <ArrowRight aria-hidden="true" /> {fmt(bill - saved)} ₽
          <p>
            Расход · {fmt(energy)} кВт·ч
            <br />
            {energy > limit
              ? "Сверх лимита " + fmt(energy - limit) + " кВт·ч"
              : "В пределах лимита"}
          </p>
          Перенос меняет только стоимость. Сокращение фона снижает и расход.
        </article>
      </section>
    </>
  );
}
