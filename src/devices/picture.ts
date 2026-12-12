import heater from "../assets/devices/water-heater.png";
import ac from "../assets/devices/air-conditioner.png";
import washer from "../assets/devices/washing-machine.png";
import fridge from "../assets/devices/fridge.png";
import pc from "../assets/devices/workstation.png";
import lamp from "../assets/devices/desk-lamp.png";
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
