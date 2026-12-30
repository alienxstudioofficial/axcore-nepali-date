import { readFileSync } from "node:fs";
import { gzipSync } from "node:zlib";
import { buildSync } from "esbuild";

// What an app downloads for one import: bundled, minified and gzipped, without React.
const imports: readonly [name: string, from: string, budget: number][] = [
  ["toNepaliNumerals", "@axcore/nepali-date", 0.3],
  ["adToBs", "@axcore/nepali-date", 1.5],
  ["formatBs", "@axcore/nepali-date", 2.4],
  ["*", "@axcore/nepali-date", 7],
  ["DateInput", "./dist/index.js", 6.2],
  ["NepaliCalendar", "./dist/index.js", 9.5],
  ["NepaliDatePicker", "./dist/index.js", 12],
  ["*", "./dist/index.js", 16.5],
];

let failed = false;
function report(label: string, content: Uint8Array, budget: number): void {
  const kib = gzipSync(content, { level: 9 }).byteLength / 1024;
  console.log(`${label.padEnd(24)} ${kib.toFixed(2)} KiB gzip (budget ${budget} KiB)`);
  if (kib > budget) failed = true;
}

for (const [name, from, budget] of imports) {
  const { outputFiles } = buildSync({
    stdin: {
      contents: `export ${name === "*" ? "*" : `{ ${name} }`} from "${from}";`,
      resolveDir: "packages/nepali-date-react",
    },
    absWorkingDir: process.cwd(),
    bundle: true,
    minify: true,
    write: false,
    format: "esm",
    external: ["react", "react/jsx-runtime"],
    logLevel: "error",
  });
  const everything = from.startsWith(".") ? "all of React package" : "all of core";
  const [bundle] = outputFiles;
  if (!bundle) throw new Error(`esbuild produced no output for ${name}`);
  report(name === "*" ? everything : name, bundle.contents, budget);
}
report("styles.css", readFileSync("packages/nepali-date-react/dist/styles.css"), 3);
if (failed) process.exitCode = 1;
