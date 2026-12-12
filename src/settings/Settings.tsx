import Report from "./Report";
import { Data, Input } from "../model";
import FileField from "./FileField";
import { Printer } from "lucide-react";
export default function Settings({
  data,
  input,
  load,
  message,
}: {
  data: Data;
  input: Input;
  load: (v: Input) => void;
  message: string;
}) {
  return (
    <>
      <section>
        <article>
          <h2>Тарифы и лимит</h2>
          <form
            key={data.rates.join("-") + message}
            onSubmit={(e) => {
              e.preventDefault();
              const rates = new FormData(e.currentTarget)
                .getAll("rate")
                .map((s) => Number(String(s).replace(",", ".")));
              load({ ...input, rates });
            }}
          >
            {["День, ₽/кВт·ч", "Ночь, ₽/кВт·ч", "Лимит, кВт·ч"].map((l, i) => (
              <label key={l}>
                {l}
                <input
                  required
                  type="text"
                  inputMode="decimal"
                  pattern="[0-9]+([.,][0-9]+)?"
                  name="rate"
                  defaultValue={String(data.rates[i]).replace(".", ",")}
                />
              </label>
            ))}
            <button className="primary">Пересчитать</button>
          </form>
        </article>
        <article>
          <h2>Импорт данных</h2>
          <p>
            Идентификатор счётчика · <b>{data.meter}</b>
          </p>
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              const f = new FormData(e.currentTarget);
              load({
                csv: await (f.get("csv") as File).text(),
                config: await (f.get("json") as File).text(),
              });
            }}
          >
            <FileField title="Показания CSV" ext="csv" />
            <FileField title="Конфигурация JSON" ext="json" />
            <p>
              Полные сутки одного месяца, UTF-8. Файлы сохраняются в этом
              браузере.
            </p>
            <div className="row">
              <button className="primary">Загрузить</button>
              <button type="button" onClick={() => load({})}>
                Вернуть пример
              </button>
            </div>
          </form>
        </article>
      </section>
      <div role="status">{message}</div>
      <button onClick={() => window.print()}>
        <Printer />
        Печать отчёта
      </button>
      <Report data={data} />
    </>
  );
}
