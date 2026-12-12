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
  x.toLocaleString("ru-RU", { maximumFractionDigits: n });
export const sum = (rs: Row[], key: "e" | "c" | "p" = "e") =>
  rs.reduce((x, r) => x + r[key], 0);
export const short = (d: string) =>
  new Date(d + "T12:00").toLocaleDateString("ru", {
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
export const nameOf = (d: Device) =>
  d.name
    .split(" / ")[0]
    .split(" (")[0]
    .replace(/^Стиральная$/, "Стиральная машина")
    .replace("Освещение и бытовая мелочь", "Освещение");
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
export function options(data: Data) {
  const {
    devices,
    rows,
    rates: [day, night],
  } = data;
  const moves = devices
    .filter((d) => d.shiftable)
    .map((d) => {
      const v = sum(
        rows.filter((r) => r.id === d.device_id && r.day && !r.standby),
      );
      return {
        name: nameOf(d),
        desc: "Перенести на ночь до " + fmt(v) + " кВт·ч дневной нагрузки",
        money: v * Math.max(0, day - night),
        energy: 0,
      };
    });
  const idle = rows.filter(
    (r) =>
      r.standby &&
      /рабочее место|освещение/i.test(
        devices.find((d) => d.device_id === r.id)!.name,
      ),
  );
  return [
    ...moves,
    {
      name: "Режим ожидания",
      desc: "Сократить фон рабочего места и освещения, когда они не нужны",
      money: sum(idle, "c"),
      energy: sum(idle),
    },
  ];
}
export function rating(data: Data) {
  const { forecast, limit, e } = totals(data);
  const { rows, devices, dates } = data;
  const flexible = rows.filter(
    (r) =>
      !r.standby && devices.some((d) => d.device_id === r.id && d.shiftable),
  );
  const hours = new Map<string, number>();
  for (const r of rows) {
    const key = r.date + ":" + r.h;
    hours.set(key, (hours.get(key) ?? 0) + r.p);
  }
  const busy = Array.from(hours.values());
  const avg = busy.reduce((a, b) => a + b, 0) / busy.length;
  const points = [
    [
      "Соблюдение лимита",
      40,
      forecast ? Math.min(1, limit / forecast) : 1,
      "Лимит делим на прогноз, максимум 100%",
    ],
    [
      "Ночные запуски",
      30,
      sum(flexible) ? sum(flexible.filter((r) => !r.day)) / sum(flexible) : 1,
      "Доля ночной энергии в переносимой нагрузке без ожидания",
    ],
    [
      "Полезный расход",
      15,
      e ? 1 - options(data).at(-1)!.energy / e : 1,
      "Доля расхода без ожидания ПК и освещения",
    ],
    [
      "Равномерность",
      15,
      avg ? avg / Math.max(...busy) : 1,
      "Средняя нагрузка относительно максимальной",
    ],
  ] as const;
  const score = points.reduce(
    (s, [, weight, value]) => s + Math.round(weight * value),
    0,
  );
  return { score, points };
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
