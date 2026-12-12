import { deviceText, tr } from "../locale";
import DeviceEditor, { EditorProps } from "./DeviceEditor";
import DeviceIcon from "./DeviceIcon";
import { ArrowUpRight } from "lucide-react";
import { View } from "../charts/types";
import { sum, fmt } from "../model";

import Detail from "./Detail";
export default function Gallery(props: View & EditorProps & { id: string }) {
  const { data, go, id } = props;
  const current = data.devices.find((d) => d.device_id === id);
  return (
    <>
      {(!current || props.current) && (
        <DeviceEditor
          key={id + props.simulation}
          current={props.current}
          simulation={props.simulation}
          saveDevice={props.saveDevice}
        />
      )}
      {current ? (
        <Detail {...props} device={current} />
      ) : (
        <div className="gallery">
          {[...data.devices]
            .sort(
              (a, b) =>
                Number(b.device_id.startsWith("USER-")) -
                Number(a.device_id.startsWith("USER-")),
            )
            .map((d) => {
              const rows = data.rows.filter((r) => r.id === d.device_id);

              return (
                <button key={d.device_id} onClick={() => go(2, d.device_id)}>
                  <span className="between">
                    {props.simulation && d.device_id.startsWith("USER-")
                      ? tr("Мой прибор")
                      : d.device_id}
                    <ArrowUpRight />
                  </span>
                  <DeviceIcon name={d.name} />
                  <b>{deviceText(d.name, d.device_id)}</b>
                  <small>{tr(d.zone)}</small>
                  <span className="between">
                    {fmt(sum(rows))}
                    {tr(" кВт·ч ")}
                    <b>{fmt(sum(rows, "c"))} ₽</b>
                  </span>
                </button>
              );
            })}
        </div>
      )}
    </>
  );
}
