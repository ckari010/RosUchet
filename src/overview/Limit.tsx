import { ArrowRight } from "lucide-react";
import { Data, Go, totals, fmt } from "../model";

export default function Limit({ data, go }: { data: Data; go?: Go }) {
  const { forecast, limit, e } = totals(data);
  const used = data.monthEnergy ?? e;
  const estimate = Math.max(used, forecast);
  const over = estimate > limit;
  const day = e ? Math.floor((limit * data.dates.length) / e) + 1 : 0;
  const date = new Date(data.dates[0].slice(0, 8) + "01T12:00");
  date.setDate(day || 1);
  const when = date.toLocaleDateString("ru-RU", {
    day: "numeric",
    month: "long",
  });
  return (
    <article className="outlook">
      <div>
        <h2>
          {data.multi
            ? over
              ? "Лимит за период превышен"
              : "Расход в пределах лимита за период"
            : used > limit
              ? "Месячный лимит уже превышен"
              : over
                ? "При таком расходе лимит закончится " + when
                : "Вы укладываетесь в месячный лимит"}
        </h2>
        <p>
          {over ? "Сверх лимита" : "Запас до лимита"}{" "}
          {data.multi ? "за период" : "по прогнозу"} —{" "}
          <b>{fmt(Math.abs(estimate - limit), 1)} кВт·ч</b>.
        </p>
        {go && (
          <div className="row">
            <button className="primary" onClick={() => go(4)}>
              Сравнить месяцы <ArrowRight />
            </button>
            <button className="advice-link" onClick={() => go(3)}>
              Посмотреть советы
            </button>
          </div>
        )}
      </div>
      <div className="comparison">
        <div>
          <span>Лимит</span>
          <div>
            <i
              style={{ width: (100 * limit) / Math.max(estimate, limit) + "%" }}
            />
          </div>
          <b>{fmt(limit)} кВт·ч</b>
        </div>
        <div>
          <span>{data.multi ? "Расход" : "Прогноз"}</span>
          <div>
            <i
              style={{
                width: (100 * estimate) / Math.max(estimate, limit) + "%",
              }}
            />
          </div>
          <b>{fmt(estimate, 1)} кВт·ч</b>
        </div>
      </div>
    </article>
  );
}
