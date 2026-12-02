// Checks the map's budgets (specs/002-shop-map-directions, plan.md "Performance Goals and budgets") against a build:
//
//   npm run build && npm run check:map
//
//  - the map code (MapLibre, the map-data reader and the style) stays within 320 KB gzipped and is a separate chunk;
//  - none of that code is named by a prerendered page, so it is not part of the page's own load;
//  - the committed map-data file stays within 6 MB.
// The bytes a first map view fetches (map data and fonts, 450 KB) depend on the browser and are measured by hand,
// see specs/002-shop-map-directions/quickstart.md, scenario 7.
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { gzipSync } from "node:zlib";

const KB = 1024;
const CODE_BUDGET = 320 * KB;
const DATA_BUDGET = 6 * 1024 * KB;

const walk = (dir, keep) =>
  existsSync(dir)
    ? readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
        const path = join(dir, entry.name);
        return entry.isDirectory() ? walk(path, keep) : keep(path) ? [path] : [];
      })
    : [];

const chunks = walk(".next/static/chunks", (path) => path.endsWith(".js"));
if (chunks.length === 0) {
  console.error("No build found in .next/static/chunks: run `npm run build` first.");
  process.exit(2);
}

const failures = [];
const mapChunks = chunks.filter((path) =>
  readFileSync(path, "utf8").includes("CooperativeGesturesHandler"),
);
if (mapChunks.length === 0)
  failures.push("No chunk contains the map library: has the map been removed or renamed?");

const codeBytes = mapChunks.reduce(
  (sum, path) => sum + gzipSync(readFileSync(path), { level: 9 }).length,
  0,
);
console.log(
  `map code: ${(codeBytes / KB).toFixed(1)} KB gzipped in ${mapChunks.length} chunk(s) (budget ${CODE_BUDGET / KB} KB)`,
);
if (codeBytes > CODE_BUDGET)
  failures.push(`the map code is over its budget: ${(codeBytes / KB).toFixed(1)} KB gzipped`);

const pages = walk(".next/server/app", (path) => path.endsWith(".html"));
const names = mapChunks.map((path) => path.split("/").pop());
const leaking = pages.filter((page) => {
  const html = readFileSync(page, "utf8");
  return names.some((name) => html.includes(name));
});
console.log(`prerendered pages checked: ${pages.length}; naming the map chunk: ${leaking.length}`);
if (leaking.length > 0)
  failures.push(`the map chunk is part of the page load in: ${leaking.join(", ")}`);

const data = "public/map/cutler-dnipro.pmtiles";
if (!existsSync(data)) failures.push(`${data} is missing`);
else {
  const size = statSync(data).size;
  console.log(`map data: ${(size / KB / KB).toFixed(2)} MB (budget ${DATA_BUDGET / KB / KB} MB)`);
  if (size > DATA_BUDGET)
    failures.push(`the map data is over its budget: ${(size / KB / KB).toFixed(2)} MB`);
}

if (failures.length > 0) {
  console.error("\nMap budget check failed:");
  for (const failure of failures) console.error(`  - ${failure}`);
  process.exit(1);
}
console.log("Map budgets hold.");
