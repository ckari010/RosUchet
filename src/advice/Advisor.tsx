import { deviceText, tr } from "../locale";
import Schedule from "./Schedule";
import DeviceIcon from "../devices/DeviceIcon";
import { Data, Go, fmt, hour, short, pct } from "../model";
import { savings } from "./savings";
export default function Advisor({ data, go }: { data: Data; go: Go }) {
  const { ideas, total, bill, leader } = savings(data);
  const [day, night] = data.rates;
  return (
    <div className="advice">
      <div className="saving-head">
        <div>
          <h2>{tr("Возможная экономия за период")}</h2>
          <strong>
            {tr("до ")}
            {fmt(total)} ₽
          </strong>
          <span>
            {tr("Счёт мог составить ")}
            {fmt(bill - total)}
            {tr(" ₽ вместо ")}
            {fmt(bill)} ₽
          </span>
        </div>
        {leader?.cost > 0 && (
          <div>
            <h2>{tr("Самая большая статья расходов")}</h2>
            <button onClick={() => go(2, leader.id)}>
              <DeviceIcon name={leader.name} />
              {deviceText(leader.name, leader.id)} · {fmt(leader.cost)} ₽
            </button>
            <p>
              {tr("Это ")}
              {fmt(pct(leader.cost, bill), 1)}
              {tr("% счёта.")}{" "}
              {/обогрев|кот[её]л|пол$|сплит/i.test(leader.name)
                ? tr(
                    "Сверьте график работы с часами, когда дома никого нет. Проверьте расписание термостата.",
                  )
                : /водонагр/i.test(leader.name)
                  ? tr(
                      "Проверьте, совпадает ли расписание нагрева с тем, когда вам нужна горячая вода.",
                    )
                  : tr(
                      "Откройте статистику прибора и проверьте часы максимального расхода.",
                    )}
            </p>
          </div>
        )}
      </div>
      <h2>{tr("Где можно было сэкономить")}</h2>
      <p>
        {day > night
          ? tr("Ночью каждый кВт·ч дешевле на ") +
            fmt(day - night) +
            tr(
              " ₽. Для переноса ищем свободные часы в те же сутки, не дальше пяти часов от начала работы.",
            )
          : tr(
              "Ночью энергия не дешевле. Перенос работы на ночь не учитываем.",
            )}{" "}
        {tr(
          "Отдельно считаем стоимость ночного ожидания электроники. Это верхняя оценка по показаниям за выбранные даты.",
        )}
      </p>
      {!ideas.length && (
        <p>
          {tr(
            "За эти даты подходящих интервалов и заметных расходов на ожидание не нашлось.",
          )}
        </p>
      )}
      {ideas.map((o) => {
        const x = o.examples[0];
        return (
          <article className="saving-line" key={o.id}>
            <DeviceIcon name={o.name} />
            <div>
              <div className="between">
                <h3>{deviceText(o.name, o.id)}</h3>
                <b>
                  {tr("до ")}
                  {fmt(o.money)} ₽
                </b>
              </div>
              <p>{o.desc}</p>
              <div>
                {short(x.date)}, {hour(x.h)}
                {x.target !== undefined
                  ? tr(" — перенос на ") + hour(x.target)
                  : tr(" · ожидание")}{" "}
                · {fmt(x.energy, 3)}
                {tr(" кВт·ч · ")}
                {fmt(x.money, 3)}
                {tr(" ₽ экономии")}
              </div>
              <div className="row">
                <details>
                  <summary>{tr("Как посчитали")}</summary>
                  <p>
                    {o.shift
                      ? tr(
                          "Учитываем непрерывную дневную работу до трёх часов. Из расхода вычитаем ожидание в свободные часы и умножаем разницу на ",
                        ) +
                        fmt(day - night) +
                        tr(" ₽/кВт·ч. Общее потребление не меняется.")
                      : tr(
                          "Суммируем стоимость всех ночных часов в режиме ожидания. Расчёт предполагает полное отключение в эти часы.",
                        )}
                  </p>
                  {o.examples.slice(0, 5).map((e) => (
                    <p key={e.date + e.h}>
                      {short(e.date)}, {hour(e.h)}{" "}
                      {e.target !== undefined
                        ? tr("— перенос на ") + hour(e.target)
                        : tr("— ожидание")}{" "}
                      · {fmt(e.energy, 4)}
                      {tr(" кВт·ч · ")}
                      {fmt(e.money, 4)} ₽
                    </p>
                  ))}
                  {o.examples.length > 5 && (
                    <small>
                      {tr("Показаны 5 самых выгодных примеров из ")}
                      {o.examples.length}.
                    </small>
                  )}
                </details>
                <button onClick={() => go(1, o.id)}>{tr("По часам")}</button>
              </div>
            </div>
          </article>
        );
      })}
      <Schedule data={data} />
    </div>
  );
}
