import { readFileSync, writeFileSync } from "node:fs";

// Runs in packages/nepali-date-react after tsup. Tree shaking drops module directives, so the
// client boundary that React Server Component frameworks look for is added to the final files.
for (const file of ["dist/index.js", "dist/index.cjs"]) {
  const code = readFileSync(file, "utf8").replace(/^(['"])use strict\1;\s*/, "");
  const strict = file.endsWith(".cjs") ? '"use strict";\n' : "";
  writeFileSync(file, `"use client";\n${strict}${code}`);
}
// TypeScript 6 checks side-effect imports, so the stylesheet needs a declaration to resolve to.
writeFileSync("dist/styles.css.d.ts", "export {};\n");
