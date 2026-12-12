import { lang, tr } from "./locale";
import { useEffect, useState } from "react";
import { Go, pages } from "./model";
import paths from "../routes.json";
const base = location.pathname.startsWith("/RosUchet/") ? "/RosUchet/" : "/";
export function href(n: number, id = "") {
  return (
    base +
    (id
      ? "#" + paths[n] + "/device=" + encodeURIComponent(id)
      : paths[n]
        ? paths[n] + "/"
        : "")
  );
}
function read() {
  const match = location.hash.match(/^#(devices|analytics)\/device=(.+)$/);
  const key = match
    ? match[1]
    : location.pathname.slice(base.length).split("/")[0];
  let device = "";
  try {
    if (match) device = decodeURIComponent(match[2]);
  } catch {}
  return { page: Math.max(0, paths.indexOf(key)), device };
}
export function useRoute() {
  const [route, set] = useState(read);
  useEffect(() => {
    const sync = () => set(read());
    window.addEventListener("popstate", sync);
    window.addEventListener("hashchange", sync);
    return () => {
      window.removeEventListener("popstate", sync);
      window.removeEventListener("hashchange", sync);
    };
  }, []);
  useEffect(() => {
    document.title = tr(pages[route.page]) + tr(" · АтомУчет");
  }, [route.page, lang]);
  const navigate: Go = (page, device = "") => {
    const path = href(page, device);
    if (location.pathname + location.hash !== path)
      history.pushState(null, "", path);
    set({ page, device });
  };
  return { ...route, navigate };
}
