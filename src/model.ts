import { deviceText, locale } from "./locale";
export type Row = {
  date: string;
  h: number;
  id: string;
  e: number;
  p: number;
  c: number;
  day: boolean;
  standby: boolean;
  alarm: boolean;
};
export type Device = {
  device_id: string;
  name: string;
  zone: string;
  shiftable: boolean;
  rated_kw: number;
  standby_w: number;
};
export type Data = {
  rows: Row[];
  devices: Device[];
  dates: string[];
  days: number;
  rates: number[];
  hours: number[];
  meter: string;
  monthEnergy?: number;
  multi?: boolean;
};
export const fmt = (x: number, n = 2) =>
  x.toLocaleString(locale(), { maximumFractionDigits: n });
export const sum = (rs: Row[], key: "e" | "c" | "p" = "e") =>
  rs.reduce((x, r) => x + r[key], 0);
export const short = (d: string) =>
  new Date(d + "T12:00").toLocaleDateString(locale(), {
    day: "numeric",
    month: "short",
  });
export const hour = (h: number) => String(h).padStart(2, "0") + ":00";
export const pages = [
  "Обзор",
  "Аналитика",
  "Приборы",
  "Советник",
  "Год",
  "Настройки",
  "Уведомления",
  "Квартира",
];
export const rawName = (d: Device) =>
  d.device_id.startsWith("USER-")
    ? d.name
    : d.name
        .split(" / ")[0]
        .split(" (")[0]
        .replace(/^Стиральная$/, "Стиральная машина")
        .replace("Освещение и бытовая мелочь", "Освещение");
export const nameOf = (d: Device) => deviceText(rawName(d), d.device_id);
export const pct = (x: number, y: number) => (y ? (100 * x) / y : 0);
export function totals(data: Data) {
  const {
    rows,
    dates,
    days,
    rates: [, , monthly],
  } = data;
  const limit = data.multi
    ? monthly *
      dates.reduce(
        (v, t) => v + 1 / new Date(+t.slice(0, 4), +t.slice(5, 7), 0).getDate(),
        0,
      )
    : monthly;
  const e = sum(rows),
    c = sum(rows, "c"),
    scale = days / dates.length;
  return {
    e,
    c,
    limit,
    scale,
    ratio: pct(data.monthEnergy ?? e, limit),
    forecast: e * scale,
    bill: c * scale,
  };
}
export function schedule(data: Data) {
  const {
    rows,
    dates,
    hours: [start, end],
    rates: [day, night],
  } = data;
  const hours = Array.from({ length: 24 }, (_, h) => ({
    h,
    p:
      sum(
        rows.filter((r) => r.h === h),
        "p",
      ) / dates.length,
  }));
  const quiet = hours.filter(
    (x) =>
      (x.h >= end || x.h < start) &&
      hours.some((y) => y.h === (x.h + 1) % 24 && (y.h >= end || y.h < start)),
  );
  const pair = (x: { h: number; p: number }) =>
    (x.p + hours[(x.h + 1) % 24].p) / 2;
  quiet.sort((a, b) => pair(a) - pair(b));
  const best = quiet[0];
  const peak = [...hours].sort((a, b) => b.p - a.p)[0];
  return { best, peak, load: best ? pair(best) : 0 };
}
export type Unit = "e" | "c";
export const colors = [
  "#154ba9",
  "#47a8ef",
  "#283178",
  "#8b86e4",
  "#19bac9",
  "#9ebbe3",
];
export type Input = { csv?: string; config?: string; rates?: number[] };
export type Go = (page: number, id?: string) => void;
