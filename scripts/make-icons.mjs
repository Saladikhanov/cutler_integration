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
const [width, height] = [545, 828];
const scale = 68 / height;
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
