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

const path = readFileSync("public/brand/logo.svg", "utf8").match(/ d="([^"]+)"/)?.[1];
const [viewWidth, viewHeight] = [3859, 1487];
const [width, height] = [1200, 630];
const markWidth = 900;
const scale = markWidth / viewWidth;
const tx = (width - markWidth) / 2;
const ty = (height - viewHeight * scale) / 2;

const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}"><rect width="${width}" height="${height}" fill="${accent}"/><path fill="${onAccent}" fill-rule="evenodd" transform="translate(${tx.toFixed(2)} ${ty.toFixed(2)}) scale(${scale.toFixed(5)})" d="${path}"/></svg>`;

const { default: sharp } = await import("sharp");
const png = await sharp(Buffer.from(svg), { density: 144 })
  .resize(width, height)
  .png({ compressionLevel: 9 })
  .toBuffer();
writeFileSync("public/brand/share.png", png);
console.log(`Share image written: ${width}x${height}, ${png.length} bytes.`);
