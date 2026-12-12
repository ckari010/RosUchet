require("child_process").execFileSync(
  process.execPath,
  ["node_modules/typescript/bin/tsc"],
  { stdio: "inherit" },
);
require("esbuild").buildSync({
  entryPoints: ["src/main.tsx"],
  bundle: true,
  minify: true,
  outfile: "app.js",
  loader: { ".svg": "dataurl" },
  legalComments: "inline",
});
