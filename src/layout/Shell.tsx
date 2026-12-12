import { House, LayoutGrid } from "lucide-react";
import DateRange, { Period } from "./DateRange";
import { ReactNode } from "react";
import {
  LayoutDashboard,
  ChartColumn,
  Sparkles,
  CalendarRange,
  Settings,
  Bell,
} from "lucide-react";
import logo from "../assets/rosatom.svg";
import { Data, Go, pages } from "../model";
const icons = [
  LayoutDashboard,
  ChartColumn,
  LayoutGrid,

  Sparkles,
  CalendarRange,
  Settings,
];
export default function Shell({
  controls,
  period,
  children,

  go,
  page,
}: {
  controls: ReactNode;
  period: Period;
  children: ReactNode;
  data: Data;
  go: Go;
  page: number;
}) {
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
          {[0, 7, 1, 2, 3, 4, 5].map((i) => {
            const Icon = i === 7 ? House : icons[i];
            return (
              <button
                key={i}
                className={page === i ? "active" : ""}
                onClick={() => go(i)}
              >
                <Icon />
                {pages[i]}
              </button>
            );
          })}
        </nav>
      </aside>
      <main>
        <header>
          <h1>{page ? pages[page] : "Обзор энергопотребления"}</h1>
          <div className="row">
            {controls}
            {page !== 4 && <DateRange {...period} />}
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
