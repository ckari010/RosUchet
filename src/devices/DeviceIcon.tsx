import english from "../en.json";
import {
  mdiFridgeOutline,
  mdiSnowflake,
  mdiKettleOutline,
  mdiStove,
  mdiToasterOven,
  mdiMicrowave,
  mdiCoffeeMakerOutline,
  mdiDishwasher,
  mdiFan,
  mdiToaster,
  mdiTelevision,
  mdiControllerClassicOutline,
  mdiAirConditioner,
  mdiRadiator,
  mdiFloorLamp,
  mdiSpeaker,
  mdiAirHumidifier,
  mdiWaterBoiler,
  mdiWashingMachine,
  mdiTumbleDryer,
  mdiHairDryerOutline,
  mdiHeatingCoil,
  mdiDesktopTowerMonitor,
  mdiLaptop,
  mdiMonitor,
  mdiPrinterOutline,
  mdiDeskLamp,
  mdiRouterWireless,
  mdiRobotVacuum,
  mdiIronOutline,
  mdiCellphoneCharging,
  mdiDoorbellVideo,
  mdiLightbulbOutline,
  mdiPowerPlugOutline,
} from "@mdi/js";
const types: [RegExp, string][] = [
  [/холодильник/i, mdiFridgeOutline],
  [/морозил/i, mdiSnowflake],
  [/чайник/i, mdiKettleOutline],
  [/вароч/i, mdiStove],
  [/духов/i, mdiToasterOven],
  [/микроволн/i, mdiMicrowave],
  [/кофе/i, mdiCoffeeMakerOutline],
  [/стирал/i, mdiWashingMachine],
  [/посудомоеч/i, mdiDishwasher],
  [/вытяж/i, mdiFan],
  [/тостер/i, mdiToaster],
  [/телевизор/i, mdiTelevision],
  [/приставка/i, mdiControllerClassicOutline],
  [/сплит|кондиционер/i, mdiAirConditioner],
  [/обогрев/i, mdiRadiator],
  [/торшер/i, mdiFloorLamp],
  [/акустик|акустич/i, mdiSpeaker],
  [/увлажн/i, mdiAirHumidifier],
  [/водонагр|кот[её]л/i, mdiWaterBoiler],
  [/сушильн/i, mdiTumbleDryer],
  [/фен/i, mdiHairDryerOutline],
  [/т[её]плый пол/i, mdiHeatingCoil],
  [/полотенце/i, mdiRadiator],
  [/рабочее место|компьютер/i, mdiDesktopTowerMonitor],
  [/ноутбук/i, mdiLaptop],
  [/монитор/i, mdiMonitor],
  [/принтер/i, mdiPrinterOutline],
  [/настольная лампа/i, mdiDeskLamp],
  [/роутер/i, mdiRouterWireless],
  [/пылесос/i, mdiRobotVacuum],
  [/утюг/i, mdiIronOutline],
  [/заряд/i, mdiCellphoneCharging],
  [/домофон/i, mdiDoorbellVideo],
  [/ламп|освещ/i, mdiLightbulbOutline],
];
const aliases = new Map(
  Object.entries(english).map(([ru, en]) => [en.toLowerCase(), ru]),
);
export function iconPath(name: string) {
  name = aliases.get(name.toLowerCase()) ?? name;
  return (
    types.find(([pattern]) => pattern.test(name))?.[1] ?? mdiPowerPlugOutline
  );
}
export default function DeviceIcon({ name }: { name: string }) {
  return (
    <svg
      className="device-icon"
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="currentColor"
    >
      <path d={iconPath(name)} />
    </svg>
  );
}
