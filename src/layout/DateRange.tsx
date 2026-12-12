import { lang, locale, tr } from "../locale";
import { useEffect, useRef, useState } from "react";
import { CalendarDays, X, ChevronLeft, ChevronRight } from "lucide-react";
import { short } from "../model";
export type Period = {
  available: string[];
  dates: string[];
  apply: (dates: string[]) => void;
};
function caption(days: string[]) {
  if (days.length === 365)
    return lang === "en"
      ? "Full year " + days[0].slice(0, 4)
      : tr("Весь ") + days[0].slice(0, 4) + tr(" год");
  return (
    short(days[0]) +
    (days.length > 1 ? " — " + short(days.at(-1)!) : "") +
    " " +
    days[0].slice(0, 4)
  );
}
export default function DateRange({ available, dates, apply }: Period) {
  const root = useRef<HTMLDivElement>(null),
    trigger = useRef<HTMLButtonElement>(null);
  const [open, show] = useState(false),
    [draft, set] = useState(dates),
    [anchor, start] = useState("");
  const months = [...new Set(available.map((t) => t.slice(0, 8)))];
  const [cursor, move] = useState(0);
  const prefix = months[cursor] ?? months[0];
  const first = new Date(prefix + "01T12:00");
  const offset = (first.getDay() + 6) % 7;
  const count = new Date(
    first.getFullYear(),
    first.getMonth() + 1,
    0,
  ).getDate();
  function close() {
    show(false);
    trigger.current?.focus();
  }
  useEffect(() => {
    if (!open) return;
    function dismiss(e: PointerEvent) {
      if (!root.current?.contains(e.target as Node)) show(false);
    }
    document.addEventListener("pointerdown", dismiss);
    return () => document.removeEventListener("pointerdown", dismiss);
  }, [open]);
  function pick(d: string) {
    if (!anchor) {
      start(d);
      set([d]);
      return;
    }
    const [a, b] = [anchor, d].sort();
    set(available.filter((t) => t >= a && t <= b));
    start("");
  }
  return (
    <div
      ref={root}
      className="period"
      onKeyDown={(e) => {
        if (e.key === "Escape") close();
      }}
      onBlur={(e) => {
        if (
          e.relatedTarget &&
          !e.currentTarget.contains(e.relatedTarget as Node)
        )
          show(false);
      }}
    >
      <button
        ref={trigger}
        aria-haspopup="dialog"
        aria-expanded={open}
        onClick={() => {
          move(months.indexOf(dates[0].slice(0, 8)));
          set(dates);
          start("");
          show(!open);
        }}
      >
        <CalendarDays />
        {caption(dates)}
      </button>
      {open && (
        <div
          role="dialog"
          aria-label={tr("Выбор периода")}
          className="calendar"
        >
          <div className="between">
            {months.length > 1 && (
              <button
                aria-label={tr("Предыдущий месяц")}
                disabled={!cursor}
                onClick={() => move(cursor - 1)}
              >
                <ChevronLeft />
              </button>
            )}
            <b>
              {first.toLocaleDateString(locale(), {
                month: "long",
                year: "numeric",
              })}
            </b>
            {months.length > 1 && (
              <button
                aria-label={tr("Следующий месяц")}
                disabled={cursor === months.length - 1}
                onClick={() => move(cursor + 1)}
              >
                <ChevronRight />
              </button>
            )}
            <button aria-label={tr("Закрыть")} onClick={close}>
              <X />
            </button>
          </div>
          {months.length > 1 && (
            <div className="month-jump">
              {months.map((t, i) => (
                <button
                  key={t}
                  aria-pressed={cursor === i}
                  onClick={() => move(i)}
                >
                  {new Date(t + "01T12:00").toLocaleString(locale(), {
                    month: "short",
                  })}
                </button>
              ))}
            </div>
          )}
          <div className="week">
            {[
              tr("Пн"),
              lang === "en" ? "Tu" : "Вт",
              tr("Ср"),
              tr("Чт"),
              tr("Пт"),
              tr("Сб"),
              tr("Вс"),
            ].map((x) => (
              <small key={x}>{x}</small>
            ))}
            {Array.from({ length: count }, (_, i) => {
              const d = prefix + String(i + 1).padStart(2, "0");
              return (
                <button
                  key={d}
                  style={i === 0 ? { gridColumnStart: offset + 1 } : undefined}
                  disabled={!available.includes(d)}
                  aria-label={short(d)}
                  aria-pressed={draft.includes(d)}
                  className={d === draft[0] || d === draft.at(-1) ? "edge" : ""}
                  onClick={() => pick(d)}
                >
                  {i + 1}
                </button>
              );
            })}
          </div>
          <small>
            {anchor
              ? tr("Выберите конец или примените один день")
              : caption(draft)}
          </small>
          <div className="between">
            <button
              onClick={() => {
                set(available);
                start("");
              }}
            >
              {months.length === 12 ? tr("Весь год") : tr("Весь период")}
            </button>
            {months.length > 1 && (
              <button
                onClick={() => {
                  set(available.filter((t) => t.startsWith(prefix)));
                  start("");
                }}
              >
                {tr("Месяц")}
              </button>
            )}
            <button
              className="primary"
              onClick={() => {
                apply(draft);
                close();
              }}
            >
              {tr("Применить")}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
