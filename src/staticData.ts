import Papa from "papaparse";
import type { Data, Device, Input } from "./model";
function check(value: unknown): asserts value {
  if (!value) throw Error("Invalid meter data");
}
function num(v: unknown) {
  const s = String(v).replace(",", ".");
  const n = Number(s);
  check(s.trim() && n >= 0 && n < 1e9);
  return n;
}
export function analyze(input: Input, config: string, csv: string): Data {
  const cfg = JSON.parse((input.config || config).replace(/^\uFEFF/, ""));
  const devices: Device[] = cfg.devices;
  const index = new Map(devices.map((d) => [d.device_id, d]));
  check(devices.length && index.size === devices.length);
  for (const d of devices) {
    check(
      [d.name, d.zone, d.device_id].every((v) => typeof v === "string" && v) &&
        typeof d.shiftable === "boolean",
    );
    d.rated_kw = num(d.rated_kw);
    d.standby_w = num(d.standby_w);
  }
  const hours = cfg.day_hours.map((t: string) => {
    check(/^([01]?\d|2[0-3]):[0-5]\d$/.test(t));
    return Number(t.split(":")[0]);
  });
  check(hours.length === 2 && hours[0] < hours[1]);
  const original = [num(cfg.day_tariff_rub_kwh), num(cfg.night_tariff_rub_kwh)];
  const rates = (input.rates || [...original, cfg.monthly_limit_kwh]).map(num);
  check(rates.length === 3 && rates[2] > 0);
  const text = input.csv || csv;
  const parsed = Papa.parse<Record<string, string>>(text, {
    header: true,
    skipEmptyLines: "greedy",
    delimiter: text.split("\n")[0].includes(";") ? ";" : ",",
  });
  check(!parsed.errors.length);
  const seen = new Set<string>();
  const rows = parsed.data
    .map((r) => {
      const m = /^(\d{4}-\d{2}-\d{2}) (\d{1,2}):00$/.exec(r.timestamp);
      check(m);
      const date = m[1],
        h = Number(m[2]),
        id = r.device_id,
        d = index.get(id);
      check(
        d &&
          h < 24 &&
          new Date(date + "T00:00:00Z").toISOString().slice(0, 10) === date &&
          typeof r.state === "string",
      );
      const key = JSON.stringify([date, h, id]);
      check(!seen.has(key));
      seen.add(key);
      const day = h >= hours[0] && h < hours[1],
        zone = day ? 0 : 1,
        e = num(r.energy_kwh),
        p = num(r.power_kw);
      return {
        date,
        h,
        id,
        e,
        p,
        day,
        c: rates[zone] === original[zone] ? num(r.cost_rub) : e * rates[zone],
        standby: r.state === "Ожидание",
        alarm: p > d.rated_kw || r.state.includes("Аномалия"),
      };
    })
    .sort((a, b) => a.date.localeCompare(b.date));
  const dates = [...new Set(rows.map((r) => r.date))];
  check(
    dates.length &&
      dates[0].slice(0, 7) === dates.at(-1)!.slice(0, 7) &&
      rows.length === dates.length * 24 * devices.length,
  );
  const days = new Date(
    Date.UTC(+dates[0].slice(0, 4), +dates[0].slice(5, 7), 0),
  ).getUTCDate();
  return {
    devices,
    rows,
    dates,
    days,
    rates,
    hours,
    meter: String(cfg.meter_id),
  };
}
