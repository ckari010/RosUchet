import { tr } from "../locale";
import DeviceIcon from "../devices/DeviceIcon";
import { useMemo, useState } from "react";
import { ArrowRight, ChevronLeft, ChevronRight } from "lucide-react";
import { Data, Go, fmt, hour, short, sum, nameOf } from "../model";

import Floor from "./Floor";

function zone(s: string) {
  return [/кухн/i, /гостин/i, /санузел|котельн/i, /кабинет|рабоч/i].findIndex(
    (r) => r.test(s),
  );
}
export default function Apartment({ data, go }: { data: Data; go: Go }) {
  const names = [
    tr("Кухня"),
    tr("Гостиная"),
    tr("Санузел"),
    tr("Кабинет"),
    tr("Общие зоны"),
  ];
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
          <h2>{tr("Потребление по комнатам")}</h2>
          <small>
            {data.meter === "SIM-2026"
              ? tr("Симуляция за выбранный час")
              : tr("Показания из файла за выбранный час")}
          </small>
        </div>
        <div className="row">
          <button
            aria-label={tr("На час назад")}
            disabled={!time}
            onClick={() => seek(time - 1)}
          >
            <ChevronLeft />
          </button>
          <b>
            {short(date)} · {hour(h)}
          </b>
          <button
            aria-label={tr("На час вперёд")}
            disabled={time === last}
            onClick={() => seek(time + 1)}
          >
            <ChevronRight />
          </button>
          <button onClick={() => seek(peak.indexOf(Math.max(...peak)))}>
            {tr("Показать пик")}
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
          aria-label={tr("Час на плане")}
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
            <small>{tr("Насыщеннее цвет — выше расход за час")}</small>
            <small>{tr("● Работает ○ Ожидание")}</small>
          </div>
          <p>
            {data.meter === "SIM-2026"
              ? tr(
                  "Нажмите на комнату, чтобы увидеть все приборы и лампы в ней.",
                )
              : tr(
                  "План условный. Освещение всей квартиры показано отдельно в общих зонах.",
                )}
          </p>
        </div>
        <div className="room-panel">
          <div className="between">
            <h2>{names[room] || tr("Вся квартира")}</h2>
            {room >= 0 && (
              <button onClick={() => choose(-1)}>{tr("Вся квартира")}</button>
            )}
          </div>
          <strong>
            {fmt(sum(selected), 4)}
            {tr(" кВт·ч")}
          </strong>
          {tr("За час · ")}
          {fmt(sum(selected, "c"))} ₽
          <p>
            {tr("За выбранный период · ")}
            {fmt(totals[0])}
            {tr(" кВт·ч · ")}
            {fmt(totals[1])} ₽
          </p>
          <div
            className="room-list"
            key={room}
            aria-label={tr("Приборы комнаты")}
            role="region"
            tabIndex={0}
          >
            {visible.map(({ d, r }) => (
              <button
                key={r.id}
                className="unitline"
                onClick={() => go(2, r.id)}
              >
                <DeviceIcon name={d.name} />
                <span>
                  {nameOf(d)}
                  <small>
                    {r.alarm
                      ? tr("Аномалия")
                      : !r.p
                        ? tr("Выключен")
                        : r.standby
                          ? tr("Ожидание")
                          : tr("Работает")}{" "}
                    · {fmt(r.p * 1000, 1)}
                    {tr(" Вт")}
                  </small>
                </span>
                <ArrowRight />
              </button>
            ))}
            {!visible.length && <p>{tr("Для этой комнаты нет показаний.")}</p>}
          </div>
        </div>
      </div>
    </>
  );
}
