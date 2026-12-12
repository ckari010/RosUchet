import { ArrowRight } from "lucide-react";
import { Data, Go, colors, fmt, pct, sum } from "../model";
export default function Devices({ data, go }: { data: Data; go: Go }) {
  const total = sum(data.rows);
  return (
    <div className="devices">
      {data.devices.map((d, i) => {
        const rows = data.rows.filter((r) => r.id === d.device_id);
        const energy = sum(rows);
        return (
          <div className="device-row" key={d.device_id}>
            <div>
              <h2>
                <i style={{ background: colors[i % 6] }} />
                {d.name}
              </h2>
              <small>{d.zone}</small>
            </div>
            <div>
              Номинал {fmt(d.rated_kw)} кВт · Ожидание {fmt(d.standby_w)} Вт
              <small>
                {d.shiftable ? "Можно переносить на ночь" : "Без переноса"}
              </small>
            </div>
            <div>
              <b>{fmt(energy)} кВт·ч</b>
              <small>{fmt(pct(energy, total), 1)}% расхода</small>
            </div>
            <b>{fmt(sum(rows, "c"))} ₽</b>
            <button
              aria-label={"Посмотреть график · " + d.name}
              onClick={() => go(1, d.device_id)}
            >
              График <ArrowRight />
            </button>
          </div>
        );
      })}
    </div>
  );
}
