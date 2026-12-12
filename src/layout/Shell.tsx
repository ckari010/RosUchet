import { ReactNode } from "react";
import {
  LayoutDashboard,
  ChartColumn,
  PlugZap,
  Sparkles,
  SlidersHorizontal,
  Settings,
  Bell,
  CalendarDays,
  Radio,
} from "lucide-react";
import logo from "../assets/rosatom.svg";
import { Data, Go, pages, short } from "../model";
const icons = [
  LayoutDashboard,
  ChartColumn,
  PlugZap,
  Sparkles,
  SlidersHorizontal,
  Settings,
];
export default function Shell({
  children,
  data,
  go,
  page,
}: {
  children: ReactNode;
  data: Data;
  go: Go;
  page: number;
}) {
  const { dates } = data;
  return (
    <>
      <aside>
        <div className="brand">
          <span>
            <img src={logo} alt="" />
          </span>
          АтомУчет
        </div>
        <nav>
          {icons.map((Icon, i) => (
            <button
              key={i}
              className={page === i ? "active" : ""}
              onClick={() => go(i)}
            >
              <Icon />
              {pages[i]}
            </button>
          ))}
        </nav>
        <footer>
          <Radio /> АтомУчет<small>{data.meter}</small>
        </footer>
      </aside>
      <main>
        <header>
          <h1>{page ? pages[page] : "Обзор энергопотребления"}</h1>
          <div className="row">
            <button onClick={() => go(1)}>
              <CalendarDays />
              {short(dates[0])} — {short(dates.at(-1)!)} {dates[0].slice(0, 4)}
            </button>
            <button
              className="bell"
              aria-label="Уведомления"
              onClick={() => go(6)}
            >
              <Bell />
            </button>
          </div>
        </header>
        {children}
      </main>
    </>
  );
}
