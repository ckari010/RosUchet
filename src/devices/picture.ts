import heater from "../assets/devices/0.jpg";
import ac from "../assets/devices/1.jpg";
import washer from "../assets/devices/2.jpg";
import fridge from "../assets/devices/3.jpg";
import pc from "../assets/devices/4.jpg";
import lamp from "../assets/devices/5.jpg";
export function picture(name: string) {
  return [
    /котёл|котел|водонагрев/i,
    /кондиционер|сплит/i,
    /стиральн|посудомоеч/i,
    /холодильник/i,
    /рабочее место|компьютер/i,
    /освещение|лампа/i,
  ]
    .map((r, i) =>
      r.test(name) ? [heater, ac, washer, fridge, pc, lamp][i] : undefined,
    )
    .find(Boolean);
}
