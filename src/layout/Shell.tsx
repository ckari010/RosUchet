import DisplayControls from "./DisplayControls";
import { tr } from "../locale";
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
      <a
        className="skip"
        href="#content"
        onClick={(e) => {
          e.preventDefault();
          document.getElementById("content")?.focus();
        }}
      >
        {tr("К основному содержимому")}
      </a>
      <aside>
        <div className="brand">
          <span>
            <img src={logo} alt="" />
          </span>
          {tr("АтомУчет")}
        </div>
        <DisplayControls />
        <nav>
          {[0, 7, 1, 2, 3, 4, 5].map((i) => {
            const Icon = i === 7 ? House : icons[i];
            return (
              <button
                key={i}
                aria-current={page === i ? "page" : undefined}
                className={page === i ? "active" : ""}
                onClick={() => go(i)}
              >
                <Icon />
                {tr(pages[i])}
              </button>
            );
          })}
        </nav>
      </aside>
      <main tabIndex={-1} id="content">
        <header>
          <h1>{page ? tr(pages[page]) : tr("Обзор энергопотребления")}</h1>
          <div className="row">
            {controls}
            {page !== 4 && <DateRange {...period} />}
            <button
              className="bell"
              aria-label={tr("Уведомления")}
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
