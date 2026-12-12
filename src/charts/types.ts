import { tr } from "../locale";
import { Unit, Data, Go, Row } from "../model";
export type View = {
  data: Data;
  unit: Unit;
  setUnit: (v: Unit) => void;
  go: Go;
};
export type Plot = View & { rows: Row[]; daily?: boolean };
export const label = (u: Unit) => (u === "e" ? tr("кВт·ч") : "₽");
