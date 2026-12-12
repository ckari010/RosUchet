import DeviceIcon from "./DeviceIcon";
import { ArrowUpRight } from "lucide-react";
import { View } from "../charts/types";
import { sum, fmt } from "../model";

import Detail from "./Detail";
export default function Gallery(props: View & { id: string }) {
  const { data, go, id } = props;
  const current = data.devices.find((d) => d.device_id === id);
  return (
    <>
      {current ? (
        <Detail {...props} device={current} />
      ) : (
        <div className="gallery">
          {data.devices.map((d) => {
            const rows = data.rows.filter((r) => r.id === d.device_id);

            return (
              <button key={d.device_id} onClick={() => go(2, d.device_id)}>
                <span className="between">
                  {d.device_id}
                  <ArrowUpRight />
                </span>
                <DeviceIcon name={d.name} />
                <b>{d.name}</b>
                <small>{d.zone}</small>
                <span className="between">
                  {fmt(sum(rows))} кВт·ч <b>{fmt(sum(rows, "c"))} ₽</b>
                </span>
              </button>
            );
          })}
        </div>
      )}
    </>
  );
}
