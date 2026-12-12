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
const savingsModule = { exports: {} };
new Function(
  "module",
  "require",
  require("esbuild").buildSync({
    entryPoints: ["src/advice/savings.ts"],
    bundle: true,
    platform: "node",
    write: false,
  }).outputFiles[0].text,
)(savingsModule, require);
const { savings } = savingsModule.exports;
const report = mod.exports.analyze({}, config, csv);
const results = savings(report);
console.log(results.ideas.map((x) => [x.name, x.money, x.examples[0]]));
assert.ok(results.total > 0 && results.total < results.bill);
assert.ok(results.ideas.filter((x) => x.shift).every((x) => x.id === "DEV-03"));
for (const rates of [
  [5, 5, 420],
  [4, 6, 420],
])
  assert.ok(
    !savings(mod.exports.analyze({ rates }, config, csv)).ideas.some(
      (x) => x.shift,
    ),
  );
assert.equal(savings({ ...report, rows: [] }).total, 0);
assert.equal(results.total.toFixed(2), "25.71");
assert.ok(
  results.ideas[0].examples.every(
    (e) => e.target === 23 && e.date !== "2026-12-06",
  ),
);
const dictionary = require("./src/en.json");
for (const [ru, en] of Object.entries(dictionary)) {
  assert.ok(en.trim().length && !/[а-яё]/i.test(en), ru);
}
const localeModule = { exports: {} };
new Function(
  "module",
  "require",
  "localStorage",
  "window",
  require("esbuild").buildSync({
    entryPoints: ["src/locale.ts"],
    bundle: true,
    platform: "node",
    write: false,
  }).outputFiles[0].text,
)(localeModule, require, { atomLang: "en" }, {});
const localization = localeModule.exports;
assert.equal(localization.tr(" День "), " Day ");
assert.equal(localization.deviceText("Чайник", "SIM-3"), "Kettle");
assert.equal(localization.deviceText("Чайник", "USER-1"), "Чайник");
assert.equal(
  localization.deviceText("Лампочка 2 · Кухня", "SIM-36"),
  "Light bulb 2 · Kitchen",
);
