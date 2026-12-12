import english from "./en.json";
const translations: Record<string, string> = english;
export let lang =
  typeof window !== "undefined" && localStorage.atomLang === "en" ? "en" : "ru";
export let large =
  typeof window !== "undefined" && localStorage.atomLarge === "yes";
export const locale = () => (lang === "en" ? "en-GB" : "ru-RU");
function apply() {
  document.documentElement.lang = lang;
  document.documentElement.classList.toggle("low-vision", large);
}
if (typeof document !== "undefined") apply();
export const snapshot = () => lang + large;
export function subscribe(refresh: () => void) {
  window.addEventListener("atom-display", refresh);
  return () => window.removeEventListener("atom-display", refresh);
}
export function display(language: string, vision: boolean) {
  lang = language;
  large = vision;
  localStorage.atomLang = lang;
  localStorage.atomLarge = large ? "yes" : "no";
  apply();
  window.dispatchEvent(new Event("atom-display"));
}
export function tr(value: string) {
  if (lang === "ru") return value;
  const key = value.trim();
  if (!Object.hasOwn(translations, key)) return value;
  return value.replace(key, translations[key]);
}
export function deviceText(name: string, id: string) {
  if (lang === "ru" || id.startsWith("USER-")) return name;
  const lamp = /^Лампочка (\d+) · (.+)$/.exec(name);
  return lamp ? "Light bulb " + lamp[1] + " · " + tr(lamp[2]) : tr(name);
}
