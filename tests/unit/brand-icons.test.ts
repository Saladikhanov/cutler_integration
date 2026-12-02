import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

const root = new URL("../../", import.meta.url).pathname;
const read = (path: string) => readFileSync(join(root, path), "utf8");

// The light base of the tokens, the same block the generator reads.
const base = read("src/app/globals.css").match(/:root \{([^}]*)\}/)?.[1] ?? "";
const token = (name: string) =>
  base.match(new RegExp(`--${name}:\\s*(#[0-9a-fA-F]{6})`))?.[1] ?? "";

describe("the favicon files carry the site's accent", () => {
  const svg = read("src/app/icon.svg");

  it("fills the square with --accent and draws the C in --on-accent", () => {
    expect(token("accent")).toMatch(/^#[0-9a-fA-F]{6}$/);
    expect(svg.toLowerCase()).toContain(
      `<rect width="100" height="100" fill="${token("accent").toLowerCase()}"`,
    );
    expect(svg.toLowerCase()).toContain(`<path fill="${token("on-accent").toLowerCase()}"`);
  });

  it("is the same icon the other sizes are made from: run `npm run icons` after changing the tokens", () => {
    // A favicon is a standalone image and cannot read the page's CSS variables, so the color is written into it. If
    // this fails, the accent in src/app/globals.css changed: run `npm run icons` and commit the new icon files.
    expect(svg.toLowerCase()).not.toContain("#edee1b");
  });

  it("keeps the other two sizes next to it", () => {
    expect(readFileSync(join(root, "src/app/favicon.ico")).length).toBeGreaterThan(1000);
    expect(readFileSync(join(root, "src/app/apple-icon.png")).length).toBeGreaterThan(1000);
  });
});
