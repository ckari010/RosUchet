import { useSyncExternalStore } from "react";
import { subscribe, snapshot, lang, tr } from "./locale";
import { Manual, readManual, storageKey, withManual } from "./devices/manual";
import Apartment from "./apartment/Apartment";
import Gallery from "./devices/Gallery";
import { analyze } from "./staticData";
declare const DEMO: { config: string; csv: string } | null;
import { useEffect, useState } from "react";
import { sum, Data, Input, Go, Unit } from "./model";
import Shell from "./layout/Shell";
import Overview from "./overview/Overview";
import Analysis from "./analysis/Analysis";
import { useRoute } from "./routes";
import Advisor from "./advice/Advisor";
import Events from "./advice/Events";
import Year from "./year/Year";
import { year, devices } from "./year/generate";
import Dropdown from "./analysis/Dropdown";
import { useMemo } from "react";
import Settings from "./settings/Settings";
export default function App() {
  useSyncExternalStore(subscribe, snapshot);
  const [report, setData] = useState<Data>(),
    [unit, setUnit] = useState<Unit>("e"),
    [message, status] = useState(""),
    [input, save] = useState<Input>({});
  const { page, device, navigate } = useRoute();
  const [range, setRange] = useState<string[]>([]);
  const [simulation, mode] = useState(
    () =>
      localStorage.atomMode !== "file" &&
      !(
        !localStorage.atomMode && JSON.parse(localStorage.atomUchet || "{}").csv
      ),
  );
  const [custom, setCustom] = useState(readManual);
  const base = useMemo(
    () => (report && simulation ? year(report) : report),
    [report, simulation],
  );
  const source = useMemo(
    () => (base && simulation ? withManual(base, custom) : base),
    [base, simulation, custom],
  );
  const count = devices.length + custom.length;
  const noun = new Intl.PluralRules(lang).select(count);
  function saveDevice(d: Manual, remove = false) {
    const others = custom.filter((x) => x.device_id !== d.device_id);
    const next = remove ? others : [d, ...others];
    localStorage.setItem(storageKey, JSON.stringify(next));
    setCustom(next);
    if (!simulation) switchMode(true);
    go(2, remove ? "" : d.device_id);
  }
  function pick(i: number) {
    setRange(source!.dates.filter((t) => +t.slice(5, 7) === i + 1));
  }
  function switchMode(sim: boolean) {
    mode(sim);
    localStorage.atomMode = sim ? "sim" : "file";
    setRange([]);
    if (device) navigate(page);
  }
  async function load(body: Input, initial = false) {
    status("Загрузка…");
    try {
      let next: Data;
      if (DEMO) {
        next = analyze(body, DEMO.config, DEMO.csv);
      } else {
        const response = await fetch("/api", {
          method: "POST",
          body: JSON.stringify(body),
        });
        if (!response.ok) throw Error();
        next = await response.json();
      }
      localStorage.atomUchet = JSON.stringify(body);
      setData(next);
      if (!initial && !body.rates) switchMode(false);
      save(body);

      status("Показаний в файле · ");
    } catch {
      status(
        "Проверьте CSV, JSON, тарифы и полноту суток. Не удалось загрузить данные.",
      );
    }
  }
  useEffect(() => {
    load(JSON.parse(localStorage.atomUchet ?? localStorage.watt ?? "{}"), true);
  }, []);
  const go: Go = (n, id = "") => {
    navigate(n, id);

    status("");
    window.scrollTo(0, 0);
  };
  if (!source)
    return (
      <main>
        {tr(message)}{" "}
        <button onClick={() => load({})}>{tr("Вернуть пример")}</button>
      </main>
    );
  const dates = range.length ? range : source.dates;
  const index = +dates[0].slice(5, 7) - 1;
  const multi = dates[0].slice(0, 7) !== dates.at(-1)!.slice(0, 7);
  const active =
    device && source.devices.some((d) => d.device_id === device) ? device : "";
  const data = {
    ...source,
    dates,
    days: simulation
      ? multi
        ? dates.length
        : new Date(2026, index + 1, 0).getDate()
      : source.days,
    multi,
    rows:
      dates.length === source.dates.length
        ? source.rows
        : source.rows.filter(
            (r) => r.date >= dates[0] && r.date <= dates.at(-1)!,
          ),
    monthEnergy: simulation ? undefined : sum(source.rows),
  };
  const props = { data, go, unit, setUnit };
  return (
    <Shell
      period={{ dates, available: source.dates, apply: setRange }}
      {...props}
      controls={
        <div className="row dataset">
          <Dropdown
            title={tr("Источник данных")}
            value={simulation ? "sim" : "file"}
            change={(v) => switchMode(v === "sim")}
            options={[
              {
                label:
                  tr("Симуляция · ") +
                  count +
                  " " +
                  (noun === "one"
                    ? tr("прибор")
                    : noun === "few"
                      ? tr("прибора")
                      : tr("приборов")),
                value: "sim",
              },
              {
                label:
                  (input.csv ? tr("Мой файл") : tr("Отчёт")) +
                  " · " +
                  report!.devices.length,
                value: "file",
              },
            ]}
          />
        </div>
      }
      page={page}
    >
      {
        [
          <Overview {...props} />,
          <Analysis
            key={active + source.meter}
            {...props}
            initial={active}
            source={source}
          />,
          <Gallery
            {...props}
            id={active}
            simulation={simulation}
            saveDevice={saveDevice}
            current={
              simulation
                ? custom.find((d) => d.device_id === active)
                : undefined
            }
          />,
          <Advisor {...props} />,
          <Year
            key={source.meter + simulation}
            source={source}
            simulation={simulation}
            m={multi ? -1 : index}
            pick={pick}
          />,
          <Settings
            {...{
              data,
              input,
              load,
              message:
                message === "Показаний в файле · "
                  ? tr(message) + report!.rows.length
                  : tr(message),
            }}
          />,
          <Events data={data} />,
          <Apartment key={dates.join() + source.meter} {...props} />,
        ][page]
      }
    </Shell>
  );
}
