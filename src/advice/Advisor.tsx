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
          <h2>Возможная экономия за период</h2>
          <strong>до {fmt(total)} ₽</strong>
          <span>
            Счёт мог составить {fmt(bill - total)} ₽ вместо {fmt(bill)} ₽
          </span>
        </div>
        {leader?.cost > 0 && (
          <div>
            <h2>Самая большая статья расходов</h2>
            <button onClick={() => go(2, leader.id)}>
              <DeviceIcon name={leader.name} />
              {leader.name} · {fmt(leader.cost)} ₽
            </button>
            <p>
              Это {fmt(pct(leader.cost, bill), 1)}% счёта.{" "}
              {/обогрев|кот[её]л|пол$|сплит/i.test(leader.name)
                ? "Сверьте график работы с часами, когда дома никого нет. Проверьте расписание термостата."
                : /водонагр/i.test(leader.name)
                  ? "Проверьте, совпадает ли расписание нагрева с тем, когда вам нужна горячая вода."
                  : "Откройте статистику прибора и проверьте часы максимального расхода."}
            </p>
          </div>
        )}
      </div>
      <h2>Где можно было сэкономить</h2>
      <p>
        {day > night
          ? "Ночью каждый кВт·ч дешевле на " +
            fmt(day - night) +
            " ₽. Для переноса ищем свободные часы в те же сутки, не дальше пяти часов от начала работы."
          : "Ночью энергия не дешевле. Перенос работы на ночь не учитываем."}{" "}
        Отдельно считаем стоимость ночного ожидания электроники. Это верхняя
        оценка по показаниям за выбранные даты.
      </p>
      {!ideas.length && (
        <p>
          За эти даты подходящих интервалов и заметных расходов на ожидание не
          нашлось.
        </p>
      )}
      {ideas.map((o) => {
        const x = o.examples[0];
        return (
          <article className="saving-line" key={o.id}>
            <DeviceIcon name={o.name} />
            <div>
              <div className="between">
                <h3>{o.name}</h3>
                <b>до {fmt(o.money)} ₽</b>
              </div>
              <p>{o.desc}</p>
              <div>
                {short(x.date)}, {hour(x.h)}
                {x.target !== undefined
                  ? " — перенос на " + hour(x.target)
                  : " · ожидание"}{" "}
                · {fmt(x.energy, 3)} кВт·ч · {fmt(x.money, 3)} ₽ экономии
              </div>
              <div className="row">
                <details>
                  <summary>Как посчитали</summary>
                  <p>
                    {o.shift
                      ? "Учитываем непрерывную дневную работу до трёх часов. Из расхода вычитаем ожидание в свободные часы и умножаем разницу на " +
                        fmt(day - night) +
                        " ₽/кВт·ч. Общее потребление не меняется."
                      : "Суммируем стоимость всех ночных часов в режиме ожидания. Расчёт предполагает полное отключение в эти часы."}
                  </p>
                  {o.examples.slice(0, 5).map((e) => (
                    <p key={e.date + e.h}>
                      {short(e.date)}, {hour(e.h)}{" "}
                      {e.target !== undefined
                        ? "— перенос на " + hour(e.target)
                        : "— ожидание"}{" "}
                      · {fmt(e.energy, 4)} кВт·ч · {fmt(e.money, 4)} ₽
                    </p>
                  ))}
                  {o.examples.length > 5 && (
                    <small>
                      Показаны 5 самых выгодных примеров из {o.examples.length}.
                    </small>
                  )}
                </details>
                <button onClick={() => go(1, o.id)}>По часам</button>
              </div>
            </div>
          </article>
        );
      })}
      <Schedule data={data} />
    </div>
  );
}
