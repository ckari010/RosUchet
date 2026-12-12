import { Data, Device, Row } from "../model";
const zones = ["Кухня", "Гостиная", "Санузел", "Кабинет", "Общие зоны"];
type Spec = [string, number, number, number, number[], number];
const meal = [7, 13, 19],
  eve = [18, 19, 20, 21, 22],
  all = Array.from({ length: 24 }, (_, i) => i);
const specs: Spec[] = [
  ["Холодильник", 0, 160, 1, all, 0.28],
  ["Морозильник", 0, 120, 1, all, 0.32],
  ["Чайник", 0, 2000, 0, [7, 9, 13, 18, 21], 0.06],
  ["Варочная панель", 0, 2200, 1, meal, 0.24],
  ["Духовой шкаф", 0, 2400, 1, [18], 0.18],
  ["Микроволновка", 0, 1200, 2, meal, 0.09],
  ["Кофемашина", 0, 1400, 1, [7, 9], 0.07],
  ["Посудомоечная машина", 0, 1900, 2, [21], 0.45],
  ["Вытяжка", 0, 100, 0, meal, 0.3],
  ["Тостер", 0, 850, 0, [8], 0.05],
  ["Телевизор в гостиной", 1, 110, 1, eve, 0.8],
  ["Игровая приставка", 1, 170, 2, [19, 20], 0.4],
  ["Сплит-система", 1, 1600, 3, all, 0.5],
  ["Электрообогреватель", 1, 1800, 0, all, 0.33],
  ["Торшер", 1, 16, 0, eve, 0.9],
  ["Акустическая система", 1, 65, 2, eve, 0.35],
  ["Увлажнитель", 1, 34, 1, [0, 1, 2, 3, 4, 5, 21, 22, 23], 0.8],
  ["Водонагреватель", 2, 2400, 5, [6, 7, 19, 21], 0.52],
  ["Стиральная машина", 2, 2100, 2, [10], 0.29],
  ["Сушильная машина", 2, 2200, 1, [12], 0.32],
  ["Фен", 2, 1800, 0, [7], 0.1],
  ["Тёплый пол", 2, 480, 1, all, 0.42],
  ["Полотенцесушитель", 2, 90, 0, [7, 8, 20, 21], 1],
  ["Рабочее место", 3, 380, 8, [9, 10, 11, 12, 14, 15, 16, 17], 0.7],
  ["Ноутбук", 3, 70, 1, eve, 0.75],
  ["Монитор", 3, 38, 1, [9, 10, 11, 12, 14, 15, 16, 17], 0.95],
  ["Принтер", 3, 420, 2, [11], 0.03],
  ["Настольная лампа", 3, 10, 0, eve, 0.6],
  ["Телевизор в кабинете", 3, 75, 1, [21, 22], 0.55],
  ["Wi-Fi роутер", 4, 12, 0, all, 1],
  ["Робот-пылесос", 4, 55, 2, [11, 12], 0.65],
  ["Утюг", 4, 2000, 0, [17], 0.12],
  ["Зарядки телефонов", 4, 25, 1, [22, 23, 0], 0.85],
  ["Домофон", 4, 6, 0, all, 1],
  ...zones.flatMap((z, i) =>
    [1, 2].map(
      (n) =>
        [
          "Лампочка " + n + " · " + z,
          i,
          9,
          0,
          all,
          n === 1 ? 0.96 : 0.63,
        ] as Spec,
    ),
  ),
];
export const devices: Device[] = specs.map(([name, z, w, standby_w], i) => ({
  device_id: "SIM-" + (i + 1),
  name,
  zone: zones[z],
  rated_kw: w / 1000,
  standby_w,
  shiftable: /стиральная|сушильная|посудомоечная|водонагреватель/i.test(name),
}));
export function month(source: Data, m: number): Data {
  const days = new Date(2026, m + 1, 0).getDate();
  const dates = Array.from({ length: days }, (_, i) =>
    new Date(Date.UTC(2026, m, i + 1)).toISOString().slice(0, 10),
  );
  const rows: Row[] = [];
  let seed = m + 2026;
  const rand = () =>
    (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
  const cold = [1, 0.94, 0.68, 0.32, 0.1, 0, 0, 0, 0.15, 0.45, 0.75, 0.98][m];
  dates.forEach((date, i) => {
    const weekend = [0, 6].includes(new Date(date + "T12:00Z").getUTCDay());
    const laundry = rand() < (weekend ? 0.78 : 0.38);
    // Draw once per planned use, so switching tabs never changes history.
    const schedules = specs.map(([name, , , , times]) => {
      if (
        !/Чайник|Тостер|Кофемашина|Микроволновка|Фен|Духовой|Посудомоечная|Утюг|Принтер/.test(
          name,
        )
      )
        return times;
      if (rand() < 0.045) return [];
      const chance = name === "Тостер" ? 0.57 : 0.83;
      const starts = times
        .filter(() => rand() < chance)
        .map((t) =>
          Math.min(
            23,
            t + (weekend && t < 10 ? 2 : 0) + Math.floor(rand() * 5) - 2,
          ),
        );
      if (name === "Чайник" && rand() < 0.55)
        starts.push(6 + Math.floor(18 * rand()));
      return starts;
    });
    for (let h = 0; h < 24; h++) {
      const day = h >= source.hours[0] && h < source.hours[1];
      specs.forEach(([name, z, w, idle, times, f], j) => {
        let use = schedules[j].includes(h) ? f : 0;
        if (/Лампочка/.test(name))
          use =
            (h >= 21 - 5 * cold && h < 23) || (h >= 6 && h < 7 + 2 * cold)
              ? f * (z === 4 || z === 2 ? 0.22 : 1)
              : 0;
        if (/обогреватель|пол$/.test(name))
          use *= cold * (h < 7 || h > 17 || weekend ? 1 : 0.45);
        if (name === "Сплит-система")
          use *=
            [0, 0, 0, 0, 0.16, 0.62, 1, 0.86, 0.27, 0, 0, 0][m] *
            (h >= 12 && h < 23 ? 1 : 0.1);
        if (/Стиральная|Сушильная/.test(name) && !laundry) use = 0;
        if (weekend && /Рабочее|Монитор/.test(name)) use *= 0.2;
        if (weekend && /Телевизор/.test(name) && h >= 12 && h <= 15) use = 0.5;
        if (/Утюг|Духовой/.test(name) && rand() > 0.42) use = 0;
        const p = +(
          use
            ? (w / 1000) * Math.min(1, use * (0.78 + 0.44 * rand()))
            : idle / 1000
        ).toFixed(5);
        rows.push({
          date,
          h,
          id: devices[j].device_id,
          day,
          p,
          e: p,
          c: p * source.rates[day ? 0 : 1],
          standby: !use,
          alarm: false,
        });
      });
    }
  });
  return {
    ...source,
    dates,
    devices,
    days,
    rows,
    meter: "SIM-2026",
    monthEnergy: undefined,
  };
}

export function year(source: Data): Data {
  const parts = Array.from({ length: 12 }, (_, i) => month(source, i));
  return {
    ...parts[0],
    days: 365,
    dates: parts.flatMap((x) => x.dates),
    rows: parts.flatMap((x) => x.rows),
  };
}
