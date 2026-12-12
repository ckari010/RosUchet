import { useEffect, useState } from "react";
import { Data, Input, Go, Unit } from "./model";
import Shell from "./layout/Shell";
import Overview from "./overview/Overview";
import Analysis from "./analysis/Analysis";
import Devices from "./devices/Devices";
import Advisor from "./advice/Advisor";
import Events from "./advice/Events";
import Simulator from "./advice/Simulator";
import Settings from "./settings/Settings";
export default function App() {
  const [data, setData] = useState<Data>(),
    [page, setPage] = useState(0),
    [device, setDevice] = useState(""),
    [unit, setUnit] = useState<Unit>("e"),
    [message, status] = useState(""),
    [input, save] = useState<Input>({}),
    [shifts, setShifts] = useState<number[]>([]);
  async function load(body: Input) {
    status("Загрузка…");
    try {
      const response = await fetch("/api", {
        method: "POST",
        body: JSON.stringify(body),
      });
      if (!response.ok) throw Error();
      const next: Data = await response.json();
      localStorage.atomUchet = JSON.stringify(body);
      setData(next);
      save(body);
      setDevice("");
      setShifts(
        [...next.devices.filter((d) => d.shiftable), null].map(() => 30),
      );
      status("Загружено показаний · " + next.rows.length);
    } catch {
      status(
        "Проверьте CSV, JSON, тарифы и полноту суток. Не удалось загрузить данные.",
      );
    }
  }
  useEffect(() => {
    load(JSON.parse(localStorage.atomUchet ?? localStorage.watt ?? "{}"));
  }, []);
  const go: Go = (n, id = "") => {
    setDevice(id);
    setPage(n);
    status("");
    window.scrollTo(0, 0);
  };
  if (!data)
    return (
      <main>
        {message} <button onClick={() => load({})}>Вернуть пример</button>
      </main>
    );
  const props = { data, go, unit, setUnit };
  return (
    <Shell {...props} page={page}>
      {
        [
          <Overview {...props} />,
          <Analysis {...props} initial={device} />,
          <Devices {...props} />,
          <Advisor {...props} />,
          <Simulator data={data} shifts={shifts} change={setShifts} />,
          <Settings {...{ data, input, load, message }} />,
          <Events data={data} />,
        ][page]
      }
    </Shell>
  );
}
