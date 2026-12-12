import { useId, useState, useRef, useEffect } from "react";
import { ChevronDown, Check } from "lucide-react";
type Choice = { value: string; label: string };
export default function Dropdown({
  title,
  options,
  value,
  change,
}: {
  title: string;
  options: Choice[];
  value: string;
  change: (v: string) => void;
}) {
  const id = useId(),
    root = useRef<HTMLDivElement>(null),
    trigger = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState(false);
  const selected = Math.max(
    0,
    options.findIndex((o) => o.value === value),
  );
  const [index, setIndex] = useState(selected);
  function close() {
    setOpen(false);
    trigger.current?.focus();
  }
  function choose(i: number) {
    change(options[i].value);
    close();
  }
  useEffect(() => {
    if (!open) return;
    function outside(e: PointerEvent) {
      if (!root.current?.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener("pointerdown", outside);
    return () => document.removeEventListener("pointerdown", outside);
  }, [open]);
  useEffect(() => {
    if (open)
      document
        .getElementById(id + "-" + index)
        ?.scrollIntoView({ block: "nearest" });
  }, [open, index, id]);
  return (
    <div className="dropdown" ref={root}>
      <button
        type="button"
        ref={trigger}
        role="combobox"
        aria-label={title}
        aria-expanded={open}
        aria-controls={id}
        aria-activedescendant={open ? id + "-" + index : undefined}
        onBlur={() => setOpen(false)}
        onClick={() => {
          setIndex(selected);
          setOpen(!open);
        }}
        onKeyDown={(e) => {
          if (e.key === "Escape") {
            close();
            return;
          }
          if (open && ["Enter", " "].includes(e.key)) {
            e.preventDefault();
            choose(index);
            return;
          }
          if (!["Home", "End", "ArrowDown", "ArrowUp"].includes(e.key)) return;
          e.preventDefault();
          setOpen(true);
          setIndex(
            e.key === "Home"
              ? 0
              : e.key === "End"
                ? options.length - 1
                : !open
                  ? selected
                  : (index +
                      (e.key === "ArrowDown" ? 1 : -1) +
                      options.length) %
                    options.length,
          );
        }}
      >
        {options[selected].label}
        <ChevronDown />
      </button>
      {open && (
        <div
          id={id}
          role="listbox"
          aria-label={title}
          className="choices"
          onMouseDown={(e) => e.preventDefault()}
        >
          {options.map((o, i) => (
            <div
              id={id + "-" + i}
              key={o.value}
              role="option"
              aria-selected={i === selected}
              className={index === i ? "cursor" : ""}
              onClick={() => choose(i)}
            >
              {o.label}
              {selected === i && <Check />}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
