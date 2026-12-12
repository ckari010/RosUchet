const fs = require("node:fs");
const pages = process.argv.includes("--pages");
if (pages) {
  fs.mkdirSync("dist", { recursive: true });
  for (const f of ["index.html", "style.css"]) fs.copyFileSync(f, "dist/" + f);
}
require("child_process").execFileSync(
  process.execPath,
  ["node_modules/typescript/bin/tsc"],
  { stdio: "inherit" },
);
require("esbuild").buildSync({
  entryPoints: ["src/main.tsx"],
  bundle: true,
  minify: true,
  outfile: pages ? "dist/app.js" : "app.js",
  define: {
    DEMO: pages
      ? JSON.stringify({
          csv: fs.readFileSync("telemetry.csv", "utf8"),
          config: fs.readFileSync("devices.json", "utf8"),
        })
      : "null",
  },
  loader: { ".svg": "dataurl", ".jpg": "dataurl" },
  legalComments: "inline",
});

if (pages) {
  for (const path of require("./routes.json").filter(Boolean)) {
    fs.mkdirSync("dist/" + path, { recursive: true });
    fs.writeFileSync(
      "dist/" + path + "/index.html",
      fs
        .readFileSync("index.html", "utf8")
        .replace("<head>", '<head><base href="../">'),
    );
  }
}
