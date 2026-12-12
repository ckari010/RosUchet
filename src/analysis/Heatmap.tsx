import { useMemo, useState } from "react";
import { Check } from "lucide-react";
import { Row, Unit, short, fmt, sum, hour } from "../model";
import { label } from "../charts/types";
const palette = [
  "#eef4fc",
  "#cfe7ff",
  "#95cbff",
  "#509deb",
  "#2768c8",
  "#152e84",
];
export default function Heatmap({
  dates,
  rows,
  unit,
}: {
  dates: string[];
  rows: Row[];
  unit: Unit;
}) {
  const [hover, set] = useState("");
  const [selected, select] = useState(new Set<string>());
  const [offset, slide] = useState(0);
  const picked = useMemo(
    () =>
      selected.size ? rows.filter((r) => selected.has(r.date + ":" + r.h)) : [],
    [rows, selected],
  );
  function toggle(key: string, multiple: boolean) {
    select((previous) => {
      if (!multiple) return new Set([key]);
      const next = new Set(previous);
      if (!next.delete(key)) next.add(key);
      return next;
    });
  }
  const all = useMemo(() => {
    const buckets = new Map(dates.map((t) => [t, Array<number>(24).fill(0)]));
    for (const r of rows) buckets.get(r.date)![r.h] += r[unit];
    return Array.from(buckets.values());
  }, [dates, rows, unit]);
  const values = all.slice(offset, offset + 31);
  const max = Math.max(...all.flat());
  return (
    <article>
      <div className="between">
        <h2>Карта нагрузки · {label(unit)}</h2>
        <div className="scale">
          0{" "}
          {palette.map((c) => (
            <i style={{ background: c }} key={c} />
          ))}{" "}
          {fmt(max)}
        </div>
      </div>
      {dates.length > 31 && (
        <div className="between">
          <button disabled={!offset} onClick={() => slide(offset - 31)}>
            Назад
          </button>
          {short(dates[offset])} — {short(dates[offset + values.length - 1])}
          <button
            disabled={offset + 31 >= dates.length}
            onClick={() => slide(offset + 31)}
          >
            Далее
          </button>
        </div>
      )}
      <div className="heat" onMouseLeave={() => set("")}>
        {[0, 12].map((start) => (
          <div key={start}>
            <div className="hours">
              <span />
              {values[0].slice(start, start + 12).map((_, i) => (
                <span key={i}>{i + start}</span>
              ))}
            </div>
            {values.map((a, j) => (
              <div className="hours" key={j}>
                <span>{short(dates[offset + j])}</span>
                {a.slice(start, start + 12).map((v, i) => {
                  const key = dates[offset + j] + ":" + (i + start);
                  const active = selected.has(key);
                  const text =
                    short(dates[offset + j]) +
                    " · " +
                    hour(i + start) +
                    " — " +
                    fmt(v, 3) +
                    " " +
                    label(unit);
                  return (
                    <button
                      key={i}
                      style={{
                        background: palette[max ? Math.ceil((5 * v) / max) : 0],
                      }}
                      aria-label={text}
                      aria-pressed={active}
                      onFocus={() => set(text)}
                      onMouseEnter={() => set(text)}
                      onClick={(e) => {
                        set(text);
                        toggle(
                          key,
                          e.shiftKey ||
                            window.matchMedia("(pointer: coarse)").matches,
                        );
                      }}
                    >
                      {active && <Check aria-hidden="true" />}
                    </button>
                  );
                })}
              </div>
            ))}
          </div>
        ))}
      </div>
      <div className="between heat-help">
        <small>
          <span className="mouse-tip">
            <kbd>Shift</kbd> + клик добавляет или убирает час. Обычный клик
            начинает новый выбор.
          </span>
          <span className="touch-tip">
            Касайтесь ячеек, чтобы добавить или убрать часы.
          </span>
        </small>
        <small>{hover}</small>
      </div>
      <div aria-live="polite">
        {selected.size > 0 && (
          <div className="between heat-total">
            <span>Выбрано часов · {selected.size}</span>
            <b>{fmt(sum(picked), 4)} кВт·ч</b>
            <b>{fmt(sum(picked, "c"))} ₽</b>
            <button
              onClick={() => {
                select(new Set());
                set("");
              }}
            >
              Сбросить выбор
            </button>
          </div>
        )}
      </div>
    </article>
  );
}
