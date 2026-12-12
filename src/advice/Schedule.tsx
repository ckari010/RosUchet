import { tr } from "../locale";
import { Moon, TrendingUp } from "lucide-react";
import { Data, fmt, hour, schedule, sum } from "../model";
export default function Schedule({ data }: { data: Data }) {
  const { best, peak, load } = schedule(data);
  const low = best && data.rates[1] < data.rates[0] ? best.h : undefined;
  return (
    <article className="schedule">
      <h2>{tr("Когда запускать технику")}</h2>
      <div className="profile" aria-label={tr("Средняя нагрузка по часам")}>
        {Array.from({ length: 24 }, (_, h) => {
          const power =
            sum(
              data.rows.filter((r) => r.h === h),
              "p",
            ) / data.dates.length;
          const night =
            low !== undefined && (h === low || h === (low + 1) % 24);
          return (
            <div
              key={h}
              title={hour(h) + " · " + fmt(power) + tr(" кВт")}
              className={h === peak.h ? "busy" : night ? "quiet" : ""}
            >
              <div
                style={{
                  height: Math.max(3, (100 * power) / (peak.p || 1)) + "%",
                }}
              />
              {h % 3 === 0 && <small>{hour(h)}</small>}
            </div>
          );
        })}
      </div>
      <div className="timing">
        {low !== undefined && (
          <div>
            <h3>
              <Moon /> {hour(low)}–{hour((low + 2) % 24)}{" "}
              <small>
                {tr("В среднем ")}
                {fmt(load)}
                {tr(" кВт")}
              </small>
            </h3>
            {tr(
              "Самые свободные два часа ночного тарифа. Подойдут для короткого цикла под присмотром.",
            )}
          </div>
        )}
        <div>
          <h3>
            <TrendingUp /> {hour(peak.h)}{" "}
            <small>
              {tr("В среднем ")}
              {fmt(peak.p)}
              {tr(" кВт")}
            </small>
          </h3>
          {tr(
            "В это время нагрузка самая высокая. Запускайте мощные приборы по очереди.",
          )}
        </div>
      </div>
    </article>
  );
}
