import { Eye, Globe } from "lucide-react";
import { lang, large, display, tr } from "../locale";
export default function DisplayControls() {
  return (
    <div className="display-tools">
      <div role="group" aria-label={tr("Язык")}>
        <Globe aria-hidden="true" />
        {["ru", "en"].map((code) => (
          <button
            key={code}
            lang={code}
            aria-label={code === "ru" ? "Русский" : "English"}
            aria-pressed={lang === code}
            onClick={() => display(code, large)}
          >
            {code.toUpperCase()}
          </button>
        ))}
      </div>
      <button aria-pressed={large} onClick={() => display(lang, !large)}>
        <Eye aria-hidden="true" />
        {large ? tr("Обычная версия") : tr("Версия для слабовидящих")}
      </button>
    </div>
  );
}
