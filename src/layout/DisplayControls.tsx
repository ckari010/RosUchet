import { Globe } from "lucide-react";
import { lang, setLanguage, tr } from "../locale";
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
            onClick={() => setLanguage(code)}
          >
            {code.toUpperCase()}
          </button>
        ))}
      </div>
    </div>
  );
}
