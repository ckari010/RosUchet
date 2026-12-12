import { tr } from "../locale";
import { Data, Row, fmt, rawName, sum } from "../model";
type Example = {
  date: string;
  h: number;
  target?: number;
  money: number;
  energy: number;
};
type Idea = {
  id: string;
  name: string;
  desc: string;
  money: number;
  examples: Example[];
  shift: boolean;
};
export function savings(data: Data) {
  const [day, night] = data.rates;
  const grouped = new Map(data.devices.map((d) => [d.device_id, [] as Row[]]));
  for (const r of data.rows) grouped.get(r.id)!.push(r);
  const ideas: Idea[] = [];
  const costs = data.devices
    .map((d) => {
      const rows = grouped.get(d.device_id)!;
      const name = rawName(d);
      const shift =
        d.shiftable &&
        /стирал|посудомоеч|сушильн|washing machine|dishwasher|tumble dryer/i.test(
          name,
        );
      const idle =
        /рабочее место|компьютер|приставка|монитор|принтер|телевизор|акустич|ноутбук|workstation|computer|console|monitor|printer|television|\btv\b|speakers|laptop/i.test(
          name,
        );
      const examples: Example[] = [];
      if (shift && day > night) {
        // Match entire contiguous daytime runs to separate idle hours on the same date.
        const slots = new Map(rows.map((r) => [r.date + ":" + r.h, r]));
        const reserved = new Set<Row>();
        const slot = (r: Row, h: number) => slots.get(r.date + ":" + h);
        for (const r of rows) {
          if (
            r.standby ||
            !r.day ||
            !r.e ||
            slot(r, r.h - 1)?.standby === false
          )
            continue;
          const block: Row[] = [];
          for (let h = r.h; h < 24; h++) {
            const row = slot(r, h);
            if (!row || row.standby) break;
            block.push(row);
          }
          if (!block.every((x) => x.day && !x.alarm) || block.length > 3)
            continue;
          for (let delta = 1; delta <= 5; delta++) {
            const target =
              r.h +
              (r.h - data.hours[0] < data.hours[1] - r.h ? -delta : delta);
            const free = block.map((_, i) => slot(r, target + i));
            if (
              !free.every(
                (x): x is Row =>
                  !!x && x.standby && !x.day && !x.alarm && !reserved.has(x),
              )
            )
              continue;
            const energy = sum(block) - sum(free);
            if (energy <= 0) continue;
            free.forEach((x) => reserved.add(x));
            examples.push({
              date: r.date,
              h: r.h,
              target,
              energy,
              money: energy * (day - night),
            });
            break;
          }
        }
      } else if (idle) {
        for (const r of rows)
          if (r.standby && !r.day && r.c > 0 && !r.alarm)
            examples.push({ date: r.date, h: r.h, energy: r.e, money: r.c });
      }
      const money = examples.reduce((n, x) => n + x.money, 0);
      const energy = examples.reduce((n, x) => n + x.energy, 0);
      if (money >= 0.005) {
        examples.sort((a, b) => b.money - a.money);
        const desc = shift
          ? tr("На ночной тариф можно было перенести ") +
            fmt(energy) +
            tr(" кВт·ч. Подходящих интервалов за период — ") +
            examples.length +
            tr(
              ". Планируйте запуск, только если сможете следить за работой техники.",
            )
          : tr("Ночью в режиме ожидания прибор израсходовал ") +
            fmt(energy, 3) +
            tr(" кВт·ч. Часов ожидания за период — ") +
            examples.length +
            tr(
              ". Полностью выключайте его после работы, если он не нужен ночью.",
            );
        ideas.push({ id: d.device_id, name, desc, money, shift, examples });
      }
      return { id: d.device_id, name, cost: sum(rows, "c"), energy: sum(rows) };
    })
    .sort((a, b) => b.cost - a.cost);
  ideas.sort((a, b) => b.money - a.money);
  return {
    ideas,
    leader: costs[0],
    total: ideas.reduce((s, i) => s + i.money, 0),
    bill: sum(data.rows, "c"),
  };
}
