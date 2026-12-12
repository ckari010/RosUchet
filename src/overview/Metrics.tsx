import { tr } from "../locale";
import { Zap, Wallet, TrendingUp, Gauge } from "lucide-react";
import { Data, totals, sum, fmt } from "../model";
import Chart from "../charts/Chart";
export default function Metrics({ data }: { data: Data }) {
  const { e, c, bill, forecast, ratio, limit } = totals(data);
  const icons = [Zap, Wallet, TrendingUp, Gauge];
  return (
    <section className="metrics">
      {icons.map((Icon, i) => (
        <article key={i}>
          <div className="row">
            <Icon />
            {
              [
                tr("Потребление"),
                tr("Стоимость"),
                data.multi ? tr("Средний месяц") : tr("Прогноз на месяц"),
                data.multi ? tr("Лимит за период") : tr("Месячный лимит"),
              ][i]
            }
          </div>
          <strong>
            {fmt(
              [e, c, data.multi ? (c * data.rates[2]) / limit : bill, ratio][i],
              [2, 2, 0, 1][i],
            )}{" "}
            <small>{[tr("кВт·ч"), "₽", "₽", "%"][i]}</small>
          </strong>
          <small>
            {
              [
                fmt(e / data.dates.length) + tr(" кВт·ч в день"),
                fmt(c / data.dates.length) + tr(" ₽ в день"),
                data.multi
                  ? fmt((e * data.rates[2]) / limit) + tr(" кВт·ч в месяц")
                  : "≈ " +
                    fmt(forecast, 0) +
                    tr(" кВт·ч за ") +
                    data.days +
                    tr(" дн."),
                fmt(data.monthEnergy ?? e, 1) +
                  tr(" из ") +
                  fmt(limit) +
                  tr(" кВт·ч"),
              ][i]
            }
          </small>
          {i === 3 && <progress value={ratio} max="100" />}
          {i < 2 && (
            <div className="spark">
              <Chart
                option={{
                  grid: { top: 3, left: 1, right: 1, bottom: 2 },
                  xAxis: { type: "category", show: false },
                  yAxis: { type: "value", show: false },
                  series: [
                    {
                      type: "line",
                      symbol: "none",
                      smooth: true,
                      color: i ? "#4495d1" : "#2059be",
                      areaStyle: { opacity: 0.12 },
                      data: Array.from({ length: 24 }, (_, h) =>
                        sum(
                          data.rows.filter((r) => r.h === h),
                          i ? "c" : "e",
                        ),
                      ),
                    },
                  ],
                }}
              />
            </div>
          )}
        </article>
      ))}
    </section>
  );
}
