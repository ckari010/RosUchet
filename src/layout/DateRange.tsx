import { useEffect, useRef, useState } from "react";
import { CalendarDays, X } from "lucide-react";
import { short } from "../model";
export type Period = {
  available: string[];
  dates: string[];
  apply: (dates: string[]) => void;
};
function caption(days: string[]) {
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
  const prefix = available[0].slice(0, 8);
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
          set(dates);
          start("");
          show(!open);
        }}
      >
        <CalendarDays />
        {caption(dates)}
      </button>
      {open && (
        <div role="dialog" aria-label="Выбор периода" className="calendar">
          <div className="between">
            <b>
              {first.toLocaleDateString("ru-RU", {
                month: "long",
                year: "numeric",
              })}
            </b>
            <button aria-label="Закрыть" onClick={close}>
              <X />
            </button>
          </div>
          <div className="week">
            {["Пн", "Вт", "Ср", "Чт", "Пт", "Сб", "Вс"].map((x) => (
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
              ? "Выберите конец или примените один день"
              : "Выберите начало и конец периода"}
          </small>
          <div className="between">
            <button
              onClick={() => {
                set(available);
                start("");
              }}
            >
              Весь период
            </button>
            <button
              className="primary"
              onClick={() => {
                apply(draft);
                close();
              }}
            >
              Применить
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
