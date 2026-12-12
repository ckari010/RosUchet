import {
  Refrigerator,
  WashingMachine,
  Heater,
  AirVent,
  Monitor,
  Lightbulb,
  Plug,
} from "lucide-react";
import { Row, Device, Go, fmt } from "../model";
const rects = [
  [0, 0, 320, 245],
  [320, 0, 360, 245],
  [0, 245, 240, 230],
  [400, 245, 280, 230],
  [240, 245, 160, 230],
];
const symbols = [
  Refrigerator,
  WashingMachine,
  Heater,
  AirVent,
  Monitor,
  Lightbulb,
];
export default function Floor({
  areas,
  room,
  choose,
  go,
}: {
  areas: { name: string; e: number; items: { d: Device; r: Row }[] }[];
  room: number;
  choose: (n: number) => void;
  go: Go;
}) {
  const max = Math.max(0.001, ...areas.map((a) => a.e));
  return (
    <div className="floor">
      <svg viewBox="0 0 680 475" aria-hidden="true">
        {rects.map(([x, y, w, h], i) => (
          <rect
            key={i}
            x={x}
            y={y}
            width={w}
            height={h}
            fill="#3184e4"
            opacity={0.05 + (0.36 * areas[i].e) / max}
          />
        ))}
        <g stroke="#7394bb" fill="#ffffffaa" strokeWidth="2">
          <path d="M12 12H304V45H48V216H12Z" />
          <rect x="95" y="16" width="60" height="24" rx="6" />
          {[198, 220].map((x) => (
            <g key={x}>
              <circle cx={x} cy="23" r="6" />
              <circle cx={x} cy="37" r="6" />
            </g>
          ))}
          <rect x="387" y="14" width="214" height="45" rx="12" />
          <path d="M402 58V31H585V58M461 31V59M524 31V59" />
          <rect x="626" y="73" width="38" height="94" rx="5" />
          <rect x="12" y="260" width="50" height="170" rx="9" />
          <rect x="18" y="268" width="38" height="154" rx="18" />
          <rect x="474" y="418" width="185" height="42" rx="5" />
          <rect x="519" y="429" width="97" height="12" rx="3" />
          <path d="M270 421H371V459H270Z M286 422V459M351 422V459" />
        </g>
        <path
          d="M3 3H677V472H3Z M320 0V245M0 245H248M301 245H340M393 245H680M240 245V373M240 428V475M400 245V373M400 428V475"
          fill="none"
          stroke="#203b65"
          strokeWidth="7"
        />
        <path
          d="M248 245V192A53 53 0 0 1 301 245M393 245V192A53 53 0 0 0 340 245M240 373H187A53 53 0 0 0 240 426M400 373H453A53 53 0 0 1 400 426"
          fill="none"
          stroke="#527096"
          strokeWidth="2"
        />
        <path
          d="M80 3H220M418 3H590M677 300V385M288 472H353"
          stroke="white"
          strokeWidth="5"
        />
      </svg>
      {areas.map(({ name, e, items }, i) => {
        const [x, y, w, h] = rects[i];
        return (
          <div
            className="space"
            key={name}
            style={{
              left: x / 6.8 + "%",
              top: y / 4.75 + "%",
              width: w / 6.8 + "%",
              height: h / 4.75 + "%",
            }}
          >
            <button
              aria-pressed={room === i}
              onClick={() => choose(i === room ? -1 : i)}
            >
              {name}
              <span>{fmt(e, 3)} кВт·ч</span>
            </button>
            <div>
              {items.slice(0, items.length > 3 ? 1 : 3).map(({ d, r }) => {
                const Icon =
                  symbols[
                    [
                      /холод/i,
                      /стирал/i,
                      /котёл|водонагрев/i,
                      /сплит/i,
                      /рабоч/i,
                      /освещ/i,
                    ].findIndex((x) => x.test(d.name))
                  ] || Plug;
                return (
                  <button
                    key={r.id}
                    title={d.name + " · " + fmt(r.p * 1000, 1) + " Вт"}
                    aria-label={d.name}
                    className={r.standby ? "idle" : "on"}
                    onClick={() => go(2, r.id)}
                  >
                    <Icon />
                  </button>
                );
              })}
              {items.length > 3 && (
                <button
                  aria-label={"Все приборы: " + name}
                  onClick={() => choose(i)}
                >
                  +{items.length - 1}
                </button>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
