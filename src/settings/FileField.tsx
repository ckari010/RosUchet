import { tr } from "../locale";
import { useState } from "react";
import { Upload, FileCheck2 } from "lucide-react";
export default function FileField({
  title,
  ext,
}: {
  title: string;
  ext: string;
}) {
  const [name, set] = useState("");
  return (
    <label className="file">
      <b>{title}</b>
      <span>
        <input
          type="file"
          name={ext}
          required
          accept={"." + ext}
          onChange={(e) => set(e.target.files?.[0]?.name || "")}
        />
        {name ? <FileCheck2 /> : <Upload />}
        {name ? tr("Заменить файл") : tr("Выбрать файл")}
      </span>
      <small>{name || tr("Файл не выбран")}</small>
    </label>
  );
}
