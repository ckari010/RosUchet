const assert = require("node:assert/strict");
const fs = require("node:fs");
const code = require("esbuild").buildSync({
  entryPoints: ["src/staticData.ts"],
  bundle: true,
  platform: "node",
  write: false,
}).outputFiles[0].text;
const mod = { exports: {} };
new Function("module", "require", code)(mod, require);
const csv = fs.readFileSync("telemetry.csv", "utf8"),
  config = fs.readFileSync("devices.json", "utf8");
for (const input of [
  {},
  { rates: [10, 1, 500] },
  { csv: csv.replaceAll(",", ";"), config },
]) {
  const expected = JSON.parse(
    require("node:child_process").execFileSync(
      process.env.PYTHON || "python",
      [
        "-c",
        "import json,sys,server; print(json.dumps(server.analyze(json.loads(sys.stdin.buffer.read()))))",
      ],
      { input: JSON.stringify(input) },
    ),
  );
  assert.deepEqual(mod.exports.analyze(input, config, csv), expected);
}
console.log("Browser and Python results match");
