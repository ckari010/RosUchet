import { useMemo, useState } from "react";
import { ArrowRight, ChevronLeft, ChevronRight } from "lucide-react";
import { Data, Go, fmt, hour, short, sum, nameOf } from "../model";
import { picture } from "../devices/picture";
import Floor from "./Floor";
const names = ["Кухня", "Гостиная", "Санузел", "Кабинет", "Общие зоны"];
function zone(s: string) {
  return [/кухн/i, /гостин/i, /санузел|котельн/i, /кабинет|рабоч/i].findIndex(
    (r) => r.test(s),
  );
}
export default function Apartment({ data, go }: { data: Data; go: Go }) {
  const { dates, rows, devices } = data;
  const [room, choose] = useState(-1);
  const last = dates.length * 24 - 1;
  const [time, seek] = useState(last);
  const date = dates[Math.floor(time / 24)],
    h = time % 24;
  const now = rows.filter((r) => r.date === date && r.h === h);
  const units = devices.map((d) => {
    const z = zone(d.zone);
    return { d, z: z < 0 ? 4 : z, r: now.find((r) => r.id === d.device_id)! };
  });
  const areas = names.map((name, i) => {
    const items = units.filter((u) => u.z === i);
    return { name, items, e: sum(items.map((u) => u.r)) };
  });
  const visible = units.filter((u) => room === -1 || u.z === room);
  const selected = visible.map((u) => u.r);
  const totals = useMemo(() => {
    const ids = new Set(visible.map((u) => u.r.id));
    const period = room === -1 ? rows : rows.filter((r) => ids.has(r.id));
    return [sum(period), sum(period, "c")];
  }, [rows, room]);
  const peak = useMemo(() => {
    const positions = new Map(dates.map((t, i) => [t, i * 24]));
    const peak = Array(dates.length * 24).fill(0);
    for (const r of rows) peak[positions.get(r.date)! + r.h] += r.p;
    return peak;
  }, [rows, dates]);
  return (
    <>
      <div className="between">
        <div>
          <h2>Потребление по комнатам</h2>
          <small>
            {data.meter === "SIM-2026"
              ? "Симуляция за выбранный час"
              : "Показания из файла за выбранный час"}
          </small>
        </div>
        <div className="row">
          <button
            aria-label="На час назад"
            disabled={!time}
            onClick={() => seek(time - 1)}
          >
            <ChevronLeft />
          </button>
          <b>
            {short(date)} · {hour(h)}
          </b>
          <button
            aria-label="На час вперёд"
            disabled={time === last}
            onClick={() => seek(time + 1)}
          >
            <ChevronRight />
          </button>
          <button onClick={() => seek(peak.indexOf(Math.max(...peak)))}>
            Показать пик
          </button>
        </div>
      </div>
      <div className="clockline">
        <small>{short(dates[0])} 00:00</small>
        <input
          type="range"
          min={0}
          max={last}
          value={time}
          aria-label="Час на плане"
          aria-valuetext={short(date) + hour(h)}
          style={{ backgroundSize: (time / last) * 100 + "% 6px,100% 6px" }}
          onChange={(e) => seek(+e.target.value)}
        />
        <small>{short(dates.at(-1)!)} 23:00</small>
      </div>
      <div className="flat">
        <div>
          <Floor areas={areas} room={room} choose={choose} go={go} />
          <div className="between">
            <small>Насыщеннее цвет — выше расход за час</small>
            <small>● Работает　○ Ожидание</small>
          </div>
          <p>
            {data.meter === "SIM-2026"
              ? "Нажмите на комнату, чтобы увидеть все приборы и лампы в ней."
              : "План условный. Освещение всей квартиры показано отдельно в общих зонах."}
          </p>
        </div>
        <div className="room-panel">
          <div className="between">
            <h2>{names[room] || "Вся квартира"}</h2>
            {room >= 0 && (
              <button onClick={() => choose(-1)}>Вся квартира</button>
            )}
          </div>
          <strong>{fmt(sum(selected), 4)} кВт·ч</strong>
          За час · {fmt(sum(selected, "c"))} ₽
          <p>
            За выбранный период · {fmt(totals[0])} кВт·ч · {fmt(totals[1])} ₽
          </p>
          <div
            className="room-list"
            key={room}
            aria-label="Приборы комнаты"
            role="region"
            tabIndex={0}
          >
            {visible.map(({ d, r }) => (
              <button
                key={r.id}
                className="unitline"
                onClick={() => go(2, r.id)}
              >
                {picture(d.name) && <img src={picture(d.name)} alt="" />}
                <span>
                  {nameOf(d)}
                  <small>
                    {r.alarm
                      ? "Аномалия"
                      : !r.p
                        ? "Выключен"
                        : r.standby
                          ? "Ожидание"
                          : "Работает"}{" "}
                    · {fmt(r.p * 1000, 1)} Вт
                  </small>
                </span>
                <ArrowRight />
              </button>
            ))}
            {!visible.length && <p>Для этой комнаты нет показаний.</p>}
          </div>
        </div>
      </div>
    </>
  );
}
