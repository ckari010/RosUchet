import { CircleAlert, ArrowRight } from "lucide-react";
import { Data, Go, totals, fmt } from "../model";
export default function Limit({ data, go }: { data: Data; go?: Go }) {
  const { forecast, limit, e } = totals(data);
  return (
    <article className="notice">
      <CircleAlert />
      <div>
        <h3>
          {e > limit
            ? "Лимит уже превышен"
            : forecast > limit
              ? "Превышение лимита ожидается на " +
                (1 + Math.floor((limit * data.dates.length) / e)) +
                "-й день месяца"
              : "Расход в пределах лимита"}
        </h3>
        Прогноз по среднему расходу за сутки — {fmt(forecast, 0)} кВт·ч при
        лимите {fmt(limit)} кВт·ч.
      </div>
      {go && (
        <button onClick={() => go(3)}>
          К советам <ArrowRight />
        </button>
      )}
    </article>
  );
}
