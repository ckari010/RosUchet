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
  const saving = opts.map((o, i) => (o.money * scale * shifts[i]) / 100);
  const saved = saving.reduce((a, b) => a + b, 0);
  const reduced = (opts.at(-1)!.energy * scale * shifts.at(-1)!) / 100;
  const energy = forecast - reduced;
  const wash = opts.findIndex((o) => /стиральн|посудомоеч/i.test(o.name));
  const diff = data.rates[0] - data.rates[1];
  const update = (i: number, v: number) =>
    change(shifts.map((old, j) => (j === i ? v : old)));
  return (
    <>
      <div className="sim-intro">
        <h2>Как уменьшить счёт за свет?</h2>
        <p>
          Отметьте, что готовы изменить. Сумма пересчитается сразу. Это только
          пример расчёта — приборы не включатся.
        </p>
        {diff > 0 ? (
          <>
            С {hour(data.hours[1])} до {hour(data.hours[0])} электричество стоит{" "}
            <b>{fmt(data.rates[1])} ₽</b> вместо {fmt(data.rates[0])} ₽ за
            кВт·ч.
          </>
        ) : (
          "Ночью электричество не дешевле. Перенос не даст экономии."
        )}
      </div>
      <section className="sim">
        <div>
          <div className="between">
            <h2>Ваши действия</h2>
            <button
              disabled={!shifts.some(Boolean)}
              onClick={() => change(opts.map(() => 0))}
            >
              Сбросить
            </button>
          </div>
          {opts
            .map((o, i) => ({ o, i }))
            .sort((a, b) => Number(b.i === wash) - Number(a.i === wash))
            .map(({ o, i }) => {
              const idle = i === opts.length - 1;
              const title = idle
                ? "Выключать ПК и освещение, когда они не нужны"
                : i === wash
                  ? "Стирать ночью вместо дня"
                  : /котёл|водонагрев/i.test(o.name)
                    ? "Переносить нагрев воды на ночь"
                    : /сплит|кондиционер/i.test(o.name)
                      ? "Охлаждать комнату ночью вместо дня"
                      : o.name + " — перенести работу на ночь";
              const active = shifts[i] > 0;
              return (
                <div key={i} className="habit">
                  <label>
                    <input
                      type="checkbox"
                      checked={active}
                      disabled={!o.money}
                      onChange={() =>
                        update(i, active ? 0 : i === wash ? 100 : 50)
                      }
                    />
                    <span>{title}</span>
                    <small>
                      {!o.money
                        ? "Нет экономии"
                        : active
                          ? fmt(saving[i]) + " ₽"
                          : "до " + fmt(o.money * scale) + " ₽"}
                    </small>
                  </label>
                  {active && (
                    <div className="adjust">
                      <div className="between">
                        <span>
                          {idle
                            ? "На сколько сократить расход в ожидании?"
                            : i === wash
                              ? "Сколько дневных стирок перенести?"
                              : "Какую часть дневного расхода перенести?"}
                        </span>
                        <b>
                          {shifts[i] === 50
                            ? "Половину"
                            : shifts[i] === 100
                              ? "100%"
                              : shifts[i] + "%"}
                        </b>
                      </div>
                      <input
                        type="range"
                        min="1"
                        max="100"
                        aria-label={o.name}
                        value={shifts[i]}
                        style={{
                          backgroundSize: shifts[i] + "% 6px, 100% 6px",
                        }}
                        onChange={(e) => update(i, +e.target.value)}
                      />
                    </div>
                  )}
                </div>
              );
            })}
          <p>
            Суммы указаны за месяц. Для переноса выбирайте только удобные часы,
            когда можете следить за техникой.
          </p>
        </div>
        <div className="estimate" aria-live="polite">
          <h2>Прогноз на месяц</h2>
          <div className="between">
            Как сейчас <b>{fmt(bill)} ₽</b>
          </div>
          <div className="between">
            С выбранными действиями <b>{fmt(bill - saved)} ₽</b>
          </div>
          <div className="saving">
            Вы сэкономите<strong>{fmt(saved)} ₽</strong>
          </div>
          {!saved && wash >= 0 && opts[wash].money > 0 && (
            <button className="primary" onClick={() => update(wash, 100)}>
              Попробовать ночную стирку
            </button>
          )}
          <p>
            {reduced > 0
              ? "Расход уменьшится на " + fmt(reduced) + " кВт·ч."
              : "При переносе на ночь меняется цена, а расход остаётся прежним."}
          </p>
          <b>{fmt(energy, 1)} кВт·ч</b> при лимите {fmt(limit)} кВт·ч.
          <p>
            Для прогноза берём средний расход за выбранные дни и умножаем на
            число дней в месяце ({data.days}).
          </p>
        </div>
      </section>
    </>
  );
}
