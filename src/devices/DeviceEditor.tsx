import { useState } from "react";
import { Plus, Pencil, Trash2 } from "lucide-react";
import Dropdown from "../analysis/Dropdown";
import DeviceIcon from "./DeviceIcon";
import { Manual, rooms, valid } from "./manual";
import { fmt, hour } from "../model";

export type EditorProps = {
  current?: Manual;
  simulation: boolean;
  saveDevice: (device: Manual, remove?: boolean) => void;
};
export default function DeviceEditor({
  current,
  simulation,
  saveDevice,
}: EditorProps) {
  const [open, show] = useState(false),
    [error, fail] = useState("");
  const [zone, room] = useState(current?.zone ?? rooms[0]);
  const [start, time] = useState(String(current?.start ?? 19));
  const [days, daysSet] = useState(current?.weekdays ?? [0, 1, 2, 3, 4, 5, 6]);
  const [name, rename] = useState(current?.name ?? "");
  const [watts, power] = useState(
    current ? String(+(current.rated_kw * 1000).toFixed(6)) : "",
  );
  const [duration, setDuration] = useState(String(current?.minutes ?? 60));
  const [idle, standby] = useState(String(current?.standby_w ?? 0));
  const parse = (v: string) =>
    /^\d+([.,]\d+)?$/.test(v.trim()) ? Number(v.replace(",", ".")) : NaN;
  const d: Manual = {
    device_id: current?.device_id ?? "USER-new",
    name: name.trim(),
    rated_kw: parse(watts) / 1000,
    zone,
    standby_w: parse(idle),
    start: +start,
    minutes: parse(duration),
    weekdays: days,
    shiftable: /стирал|сушильн|посудомоеч/i.test(name),
  };
  function commit(remove = false) {
    if (!remove && !valid(d)) {
      fail(
        "Укажите название, мощность больше нуля, от 1 до 1440 целых минут и дни запуска. Ожидание должно быть меньше рабочей мощности.",
      );
      return;
    }
    try {
      saveDevice(
        remove
          ? current!
          : {
              ...d,
              device_id:
                current?.device_id ??
                "USER-" +
                  Array.from(crypto.getRandomValues(new Uint32Array(3))).join(
                    "-",
                  ),
            },
        remove,
      );
      show(false);
    } catch {
      fail(
        "Браузер не смог сохранить изменения. Проверьте доступ к локальному хранилищу.",
      );
    }
  }
  if (!open)
    return (
      <div className="row manual-tools">
        <button className="primary" onClick={() => show(true)}>
          {current ? (
            <>
              <Pencil />
              Изменить прибор
            </>
          ) : (
            <>
              <Plus />
              Добавить прибор
            </>
          )}
        </button>
        {current && (
          <button
            onClick={() => {
              if (
                window.confirm(
                  "Удалить «" +
                    current.name +
                    "» и его расчётные показания из симуляции?",
                )
              )
                commit(true);
            }}
          >
            <Trash2 />
            Удалить
          </button>
        )}
        {!simulation && (
          <small>
            Новый прибор появится в симуляции. Исходный отчёт сохранится.
          </small>
        )}
        {error && <span role="alert">{error}</span>}
      </div>
    );
  return (
    <form
      className="manual"
      onSubmit={(e) => {
        e.preventDefault();
        commit();
      }}
    >
      <h2>
        <DeviceIcon name={name} />
        {current ? "Изменить прибор" : "Новый прибор"}
      </h2>
      <p>
        Расписание действует весь 2026 год. Прибор сохранится в этом браузере и
        войдёт в расчёты симуляции.
      </p>
      <div className="manual-fields">
        <label>
          Название
          <input
            autoFocus
            type="text"
            required
            maxLength={60}
            placeholder="Например, проектор"
            value={name}
            onChange={(e) => rename(e.target.value)}
          />
        </label>
        <div>
          Комната
          <Dropdown
            title="Комната"
            value={zone}
            change={room}
            options={rooms.map((label) => ({ label, value: label }))}
          />
        </div>
        <label>
          Мощность, Вт
          <input
            required
            type="text"
            inputMode="decimal"
            placeholder="Например, 150"
            value={watts}
            onChange={(e) => power(e.target.value)}
          />
        </label>
        <label>
          Ожидание, Вт
          <input
            required
            type="text"
            inputMode="decimal"
            value={idle}
            onChange={(e) => standby(e.target.value)}
          />
        </label>
        <div>
          Начало работы
          <Dropdown
            title="Начало работы"
            value={start}
            change={time}
            options={Array.from({ length: 24 }, (_, h) => ({
              label: hour(h),
              value: String(h),
            }))}
          />
        </div>
        <label>
          Время работы, мин
          <input
            required
            type="text"
            inputMode="numeric"
            value={duration}
            onChange={(e) => setDuration(e.target.value)}
          />
        </label>
      </div>
      <div className="row weekdays">
        Дни запуска
        {["Пн", "Вт", "Ср", "Чт", "Пт", "Сб", "Вс"].map((x, i) => (
          <button
            type="button"
            key={x}
            aria-pressed={days.includes(i)}
            onClick={() =>
              daysSet(
                days.includes(i) ? days.filter((n) => n !== i) : [...days, i],
              )
            }
          >
            {x}
          </button>
        ))}
      </div>
      {valid(d) && (
        <p>
          За неделю с учётом ожидания ·{" "}
          <b>
            {fmt(
              (d.rated_kw * days.length * d.minutes) / 60 +
                (d.standby_w / 1000) * (168 - (days.length * d.minutes) / 60),
              3,
            )}{" "}
            кВт·ч
          </b>
        </p>
      )}
      {error && <p role="alert">{error}</p>}
      <div className="row">
        <button className="primary" type="submit">
          {current
            ? "Сохранить"
            : simulation
              ? "Добавить"
              : "Добавить и открыть симуляцию"}
        </button>
        <button
          type="button"
          onClick={() => {
            fail("");
            show(false);
          }}
        >
          Отмена
        </button>
      </div>
    </form>
  );
}
