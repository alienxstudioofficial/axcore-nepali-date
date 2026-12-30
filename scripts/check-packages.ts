import { execFileSync } from "node:child_process";
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

interface Manifest {
  readonly dependencies?: Record<string, string>;
  readonly peerDependencies?: Record<string, string>;
}

const required = [
  "package/package.json",
  "package/README.md",
  "package/LICENSE",
  "package/dist/index.js",
  "package/dist/index.cjs",
  "package/dist/index.d.ts",
];
for (const name of ["@axcore/nepali-date", "@axcore/nepali-date-react"]) {
  const destination = mkdtempSync(join(tmpdir(), "axcore-pack-"));
  const output = execFileSync(
    "pnpm",
    ["--filter", name, "pack", "--pack-destination", destination],
    { encoding: "utf8" },
  );
  const archive = output
    .trim()
    .split(/\r?\n/)
    .filter((line) => line.endsWith(".tgz"))
    .at(-1);
  if (!archive) throw new Error(`pnpm pack did not report an archive for ${name}`);
  const files = execFileSync("tar", ["-tzf", archive], { encoding: "utf8" }).trim().split("\n");
  const expected = name.endsWith("-react")
    ? [...required, "package/dist/styles.css", "package/dist/styles.css.d.ts"]
    : required;
  for (const file of expected)
    if (!files.includes(file)) throw new Error(`${name} is missing ${file}`);
  if (
    files.some(
      (file) => file.endsWith(".map") || file.includes("/src/") || file.includes("/tests/"),
    )
  ) {
    throw new Error(`${name} contains development-only files`);
  }
  const manifest: Manifest = JSON.parse(
    execFileSync("tar", ["-xOf", archive, "package/package.json"], { encoding: "utf8" }),
  );
  if (manifest.dependencies?.react || manifest.peerDependencies?.react) {
    if (name === "@axcore/nepali-date" || !manifest.peerDependencies?.react)
      throw new Error(`${name} has invalid React metadata`);
  }
  console.log(`${name}: ${files.length} files, publish contents verified`);
}
