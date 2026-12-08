import { describe, expect, it } from "vitest";
import { createThrottle } from "@/lib/health/throttle";

const MINUTE = 60 * 1000;

function clock(start = 1_000_000) {
  let time = start;
  return { now: () => time, advance: (ms: number) => (time += ms) };
}

describe("createThrottle", () => {
  it("drops the same problem within 15 minutes and allows it afterwards", () => {
    const c = clock();
    const throttle = createThrottle({ now: c.now });
    expect(throttle.shouldSend("server-error /a")).toBe(true);
    c.advance(14 * MINUTE);
    expect(throttle.shouldSend("server-error /a")).toBe(false);
    c.advance(MINUTE);
    expect(throttle.shouldSend("server-error /a")).toBe(true);
  });

  it("sends each distinct problem once in the same window", () => {
    const throttle = createThrottle({ now: clock().now });
    expect(throttle.shouldSend("server-error /a")).toBe(true);
    expect(throttle.shouldSend("server-error /b")).toBe(true);
    expect(throttle.shouldSend("cms-read-failed /a")).toBe(true);
  });

  it("lets exactly one of 100 repeats through (SC-002)", () => {
    const throttle = createThrottle({ now: clock().now });
    const passed = Array.from({ length: 100 }, () => throttle.shouldSend("server-error /a"));
    expect(passed.filter(Boolean)).toHaveLength(1);
  });

  it("drops the 11th distinct problem in a window and resets in the next", () => {
    const c = clock();
    const throttle = createThrottle({ now: c.now });
    const first = Array.from({ length: 11 }, (_, i) => throttle.shouldSend(`server-error /${i}`));
    expect(first.slice(0, 10).every(Boolean)).toBe(true);
    expect(first[10]).toBe(false);
    c.advance(15 * MINUTE);
    expect(throttle.shouldSend("server-error /10")).toBe(true);
  });

  it("never holds more than the key limit", () => {
    const c = clock();
    const throttle = createThrottle({ now: c.now, maxKeys: 100, maxPerWindow: 10_000 });
    for (let i = 0; i < 250; i += 1) throttle.shouldSend(`server-error /${i}`);
    expect(throttle.shouldSend("server-error /249")).toBe(false);
    expect(throttle.shouldSend("server-error /150")).toBe(false);
    expect(throttle.shouldSend("server-error /149")).toBe(true);
  });

  it("forgets expired problems", () => {
    const c = clock();
    const throttle = createThrottle({ now: c.now, maxPerWindow: 10_000 });
    for (let i = 0; i < 100; i += 1) throttle.shouldSend(`server-error /${i}`);
    c.advance(16 * MINUTE);
    expect(throttle.shouldSend("server-error /0")).toBe(true);
    expect(throttle.shouldSend("server-error /99")).toBe(true);
  });
});
