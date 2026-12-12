import { LayoutGrid } from "lucide-react";
import DateRange, { Period } from "./DateRange";
import { ReactNode } from "react";
import {
  LayoutDashboard,
  ChartColumn,
  PlugZap,
  Sparkles,
  SlidersHorizontal,
  Settings,
  Bell,
} from "lucide-react";
import logo from "../assets/rosatom.svg";
import { Data, Go, pages } from "../model";
const icons = [
  LayoutDashboard,
  ChartColumn,
  PlugZap,
  Sparkles,
  SlidersHorizontal,
  Settings,
];
export default function Shell({
  period,
  children,

  go,
  page,
}: {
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
          {[0, 1, 7, 2, 3, 4, 5].map((i) => {
            const Icon = i === 7 ? LayoutGrid : icons[i];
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
            <DateRange {...period} />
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
