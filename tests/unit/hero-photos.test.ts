import { describe, expect, it } from "vitest";
import { heroPhotosInitScript, parseOrder, shuffledOrder } from "@/lib/hero-photos";

function seeded(seed: number) {
  let s = seed;
  return () => {
    s = (s * 1664525 + 1013904223) % 4294967296;
    return s / 4294967296;
  };
}

describe("shuffledOrder", () => {
  it("is each photo exactly once", () => {
    for (let seed = 1; seed <= 50; seed += 1) {
      const order = shuffledOrder(4, seeded(seed));
      expect([...order].sort()).toEqual([0, 1, 2, 3]);
    }
  });

  it("copes with one photo, none and many", () => {
    expect(shuffledOrder(1)).toEqual([0]);
    expect(shuffledOrder(0)).toEqual([]);
    expect([...shuffledOrder(9)].sort((a, b) => a - b)).toEqual([0, 1, 2, 3, 4, 5, 6, 7, 8]);
  });

  it("starts with every photo sometimes, so the first picture really varies", () => {
    const random = seeded(7);
    const firsts = new Set(Array.from({ length: 200 }, () => shuffledOrder(4, random)[0]));
    expect([...firsts].sort()).toEqual([0, 1, 2, 3]);
  });

  it("with the lowest and the highest possible random numbers gives two different first photos", () => {
    expect(shuffledOrder(4, () => 0)[0]).toBe(1);
    expect(shuffledOrder(4, () => 0.999999)[0]).toBe(0);
  });
});

describe("parseOrder", () => {
  it("accepts exactly each photo once", () => {
    expect(parseOrder("2,0,3,1", 4)).toEqual([2, 0, 3, 1]);
    expect(parseOrder("0", 1)).toEqual([0]);
  });

  it("rejects anything else", () => {
    for (const bad of [
      "",
      "1,2,3",
      "0,1,2,3,4",
      "0,0,1,2",
      "0,1,2,4",
      "a,b,c,d",
      "0,1,2,-1",
      "0, 1,2,3",
      "1.5,0,2,3",
    ])
      expect(parseOrder(bad, 4), bad).toBeNull();
    expect(parseOrder(undefined, 4)).toBeNull();
    expect(parseOrder(null, 4)).toBeNull();
  });
});

describe("heroPhotosInitScript", () => {
  function run(randoms: number[], layers: number) {
    const attrs: Record<string, string> = {};
    const images = Array.from({ length: layers }, () => {
      const image: Record<string, string> = {};
      return { image, setAttribute: (name: string, value: string) => (image[name] = value) };
    });
    const container = {
      children: Object.assign(
        images.map((entry) => ({ querySelector: () => entry })),
        { length: layers },
      ),
      setAttribute: (name: string, value: string) => {
        attrs[name] = value;
      },
    };
    let i = 0;
    const realRandom = Math.random;
    Math.random = () => randoms[i++ % randoms.length];
    try {
      new Function("document", heroPhotosInitScript)({ querySelector: () => container });
    } finally {
      Math.random = realRandom;
    }
    return Object.assign(attrs, { images: images.map((entry) => entry.image) });
  }

  it("saves a valid order and makes its first photo the visible one", () => {
    const attrs = run([0.3, 0.7, 0.1], 4);
    const order = parseOrder(attrs["data-order"], 4);
    expect(order).not.toBeNull();
    expect(attrs["data-current"]).toBe(String(order?.[0]));
  });

  it("loads the visible photo eagerly at high priority and leaves the others alone", () => {
    const attrs = run([0.3, 0.7, 0.1], 4);
    const shown = Number(attrs["data-current"]);
    attrs.images.forEach((image, index) =>
      expect(image, String(index)).toEqual(
        index === shown ? { loading: "eager", fetchpriority: "high" } : {},
      ),
    );
  });

  it("agrees with the component's shuffle for the same random numbers", () => {
    const randoms = [0.2, 0.9, 0.5];
    let i = 0;
    const expected = shuffledOrder(4, () => randoms[i++ % randoms.length]);
    expect(run(randoms, 4)["data-order"]).toBe(expected.join(","));
  });

  it("does nothing when there are no photos on the page", () => {
    expect(() =>
      new Function("document", heroPhotosInitScript)({ querySelector: () => null }),
    ).not.toThrow();
  });
});
