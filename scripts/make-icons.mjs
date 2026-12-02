// Writes the favicon files from the site's own tokens, so the icon always has the accent color of the site:
//
//   npm run icons
//
//  - src/app/icon.svg        the icon for modern browsers
//  - src/app/favicon.ico     16, 32 and 48 px, for old browsers and bookmarks
//  - src/app/apple-icon.png  180 px, for the iOS home screen
//
// A favicon is a standalone image file: the browser tab and the phone read it in isolation, so it cannot use the page's
// CSS variables the way the buttons do. That is why the color is written into the files, and why this script reads it
// from `--accent` and `--on-accent` in src/app/globals.css (the light base). tests/unit/brand-icons.test.ts fails when
// the files and the tokens disagree, so a changed accent shows up as a failing test, not as a stale tab icon.
// The mark is the C of the wordmark (public/brand/logo-c.svg) in the dark ink on a square of the accent, at 68% height.
//
// It uses `sharp`, which Next.js installs with itself.
import { readFileSync, writeFileSync } from "node:fs";

const css = readFileSync("src/app/globals.css", "utf8");
const base = css.match(/:root \{([^}]*)\}/)?.[1] ?? "";
const token = (name) => base.match(new RegExp(`--${name}:\\s*(#[0-9a-fA-F]{6})`))?.[1];
const accent = token("accent");
const onAccent = token("on-accent");
if (!accent || !onAccent) {
  console.error(
    "Could not read --accent and --on-accent (as #rrggbb) from the light base of src/app/globals.css.",
  );
  process.exit(1);
}

const c = readFileSync("public/brand/logo-c.svg", "utf8").match(/ d="([^"]+)"/)?.[1];
const [width, height] = [545, 828]; // the viewBox of logo-c.svg
const scale = 68 / height; // the C is 68 units tall in a 100-unit square
const tx = (100 - width * scale) / 2;
const ty = (100 - 68) / 2;
const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><rect width="100" height="100" fill="${accent}"/><path fill="${onAccent}" fill-rule="evenodd" transform="translate(${tx.toFixed(2)} ${ty.toFixed(2)}) scale(${scale.toFixed(5)})" d="${c}"/></svg>\n`;
writeFileSync("src/app/icon.svg", svg);

const { default: sharp } = await import("sharp");
const png = (size) =>
  sharp(Buffer.from(svg), { density: 600 })
    .resize(size, size)
    .png({ compressionLevel: 9 })
    .toBuffer();
writeFileSync("src/app/apple-icon.png", await png(180));

const sizes = [16, 32, 48];
const images = await Promise.all(sizes.map(png));
const head = Buffer.alloc(6 + 16 * sizes.length);
head.writeUInt16LE(0, 0);
head.writeUInt16LE(1, 2);
head.writeUInt16LE(sizes.length, 4);
let offset = head.length;
sizes.forEach((size, i) => {
  const at = 6 + 16 * i;
  head.writeUInt8(size, at);
  head.writeUInt8(size, at + 1);
  head.writeUInt8(0, at + 2);
  head.writeUInt8(0, at + 3);
  head.writeUInt16LE(1, at + 4);
  head.writeUInt16LE(32, at + 6);
  head.writeUInt32LE(images[i].length, at + 8);
  head.writeUInt32LE(offset, at + 12);
  offset += images[i].length;
});
writeFileSync("src/app/favicon.ico", Buffer.concat([head, ...images]));
console.log(`Icons written with accent ${accent} and mark ${onAccent}.`);
