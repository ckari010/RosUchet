import { Data, Device, Row } from "../model";
export const rooms = ["Кухня", "Гостиная", "Санузел", "Кабинет", "Общие зоны"];
export type Manual = Device & {
  start: number;
  minutes: number;
  weekdays: number[];
};
export const storageKey = "atom.manual.v1";
export function valid(d: Manual) {
  return (
    typeof d?.device_id === "string" &&
    d.device_id.startsWith("USER-") &&
    typeof d.name === "string" &&
    !!d.name.trim() &&
    rooms.includes(d.zone) &&
    Number.isInteger(d.start) &&
    d.start >= 0 &&
    d.start < 24 &&
    Number.isInteger(d.minutes) &&
    d.minutes >= 1 &&
    d.minutes <= 1440 &&
    Number.isFinite(d.rated_kw) &&
    d.rated_kw > 0 &&
    Number.isFinite(d.standby_w) &&
    d.standby_w >= 0 &&
    d.standby_w < d.rated_kw * 1000 &&
    Array.isArray(d.weekdays) &&
    d.weekdays.length > 0 &&
    d.weekdays.every((x) => Number.isInteger(x) && x >= 0 && x < 7)
  );
}
export function readManual(): Manual[] {
  try {
    return JSON.parse(localStorage.getItem(storageKey) || "[]").filter(valid);
  } catch {
    return [];
  }
}
export function withManual(base: Data, added: Manual[]): Data {
  if (!added.length) return base;
  const rows: Row[] = [];
  for (const d of added) {
    for (const date of base.dates) {
      const weekday = (new Date(date + "T12:00Z").getUTCDay() + 6) % 7;
      for (let h = 0; h < 24; h++) {
        const startDay = h < d.start ? (weekday + 6) % 7 : weekday;
        const elapsed = ((h - d.start + 24) % 24) * 60;
        const fraction = d.weekdays.includes(startDay)
          ? Math.min(1, Math.max(0, d.minutes - elapsed) / 60)
          : 0;
        const e = d.rated_kw * fraction + (d.standby_w / 1000) * (1 - fraction);
        const day = h >= base.hours[0] && h < base.hours[1];
        rows.push({
          date,
          h,
          id: d.device_id,
          day,
          e,
          p: e,
          c: e * base.rates[day ? 0 : 1],
          standby: !fraction,
          alarm: false,
        });
      }
    }
  }
  return {
    ...base,
    devices: [...base.devices, ...added],
    rows: base.rows.concat(rows),
  };
}
