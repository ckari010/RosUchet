import { lang, locale, tr } from "../locale";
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
  const when = date.toLocaleDateString(locale(), {
    day: "numeric",
    month: "long",
  });
  return (
    <article className="outlook">
      <div>
        <h2>
          {data.multi
            ? over
              ? tr("Лимит за период превышен")
              : tr("Расход в пределах лимита за период")
            : used > limit
              ? tr("Месячный лимит уже превышен")
              : over
                ? tr("При таком расходе лимит закончится ") + when
                : tr("Вы укладываетесь в месячный лимит")}
        </h2>
        <p>
          {over ? tr("Сверх лимита") : tr("Запас до лимита")}{" "}
          {data.multi ? tr("за период") : tr("по прогнозу")} —{" "}
          <b>
            {fmt(Math.abs(estimate - limit), 1)}
            {tr(" кВт·ч")}
          </b>
          .
        </p>
        {go && (
          <div className="row">
            <button className="primary" onClick={() => go(4)}>
              {tr("Сравнить месяцы ")}
              <ArrowRight />
            </button>
            <button className="advice-link" onClick={() => go(3)}>
              {tr("Посмотреть советы")}
            </button>
          </div>
        )}
      </div>
      <div className="comparison">
        <div>
          <span>{tr("Лимит")}</span>
          <div>
            <i
              style={{ width: (100 * limit) / Math.max(estimate, limit) + "%" }}
            />
          </div>
          <b>
            {fmt(limit)}
            {tr(" кВт·ч")}
          </b>
        </div>
        <div>
          <span>{data.multi ? tr("Расход") : tr("Прогноз")}</span>
          <div>
            <i
              style={{
                width: (100 * estimate) / Math.max(estimate, limit) + "%",
              }}
            />
          </div>
          <b>
            {fmt(estimate, 1)}
            {tr(" кВт·ч")}
          </b>
        </div>
      </div>
    </article>
  );
}
