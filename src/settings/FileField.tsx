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
        {name ? "Заменить файл" : "Выбрать файл"}
      </span>
      <small>{name || "Файл не выбран"}</small>
    </label>
  );
}
