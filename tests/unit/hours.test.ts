import { describe, expect, it } from "vitest";
import { groupHours, todayHours, type HoursRange } from "@/lib/hours";

const weekdays: HoursRange = {
  days: ["mon", "tue", "wed", "thu", "fri"],
  opens: "10:00",
  closes: "20:00",
};
const saturday: HoursRange = { days: ["sat"], opens: "11:00", closes: "18:00" };

describe("todayHours", () => {
  it("returns null when no hours are entered, so nothing is shown", () => {
    expect(todayHours(undefined, new Date("2026-11-02T10:00:00Z"))).toBeNull();
    expect(todayHours(null, new Date("2026-11-02T10:00:00Z"))).toBeNull();
    expect(todayHours([], new Date("2026-11-02T10:00:00Z"))).toBeNull();
  });

  it("returns the range that covers today's weekday", () => {
    expect(todayHours([weekdays, saturday], new Date("2026-11-02T10:00:00Z"))).toEqual({
      opens: "10:00",
      closes: "20:00",
    });
    expect(todayHours([weekdays, saturday], new Date("2026-11-07T10:00:00Z"))).toEqual({
      opens: "11:00",
      closes: "18:00",
    });
  });

  it("returns 'closed' for a weekday that no range lists", () => {
    expect(todayHours([weekdays, saturday], new Date("2026-11-01T10:00:00Z"))).toBe("closed");
  });

  it("uses the Kyiv calendar day, not UTC", () => {
    expect(todayHours([weekdays], new Date("2026-11-01T22:30:00Z"))).toEqual({
      opens: "10:00",
      closes: "20:00",
    });
    expect(todayHours([weekdays], new Date("2026-11-02T21:30:00Z"))).toEqual({
      opens: "10:00",
      closes: "20:00",
    });
  });

  it("ignores unknown day values without throwing", () => {
    const odd: HoursRange = { days: ["funday", "mon"], opens: "09:00", closes: "17:00" };
    expect(todayHours([odd], new Date("2026-11-02T10:00:00Z"))).toEqual({
      opens: "09:00",
      closes: "17:00",
    });
  });
});

describe("groupHours", () => {
  it("returns null when no hours are entered", () => {
    expect(groupHours(undefined)).toBeNull();
    expect(groupHours([])).toBeNull();
  });

  it("groups consecutive days with the same hours and shows the rest as closed", () => {
    expect(
      groupHours([
        { days: ["mon", "tue", "wed", "thu", "fri", "sat"], opens: "10:00", closes: "20:00" },
      ]),
    ).toEqual([
      {
        days: ["mon", "tue", "wed", "thu", "fri", "sat"],
        hours: { opens: "10:00", closes: "20:00" },
      },
      { days: ["sun"], hours: null },
    ]);
  });

  it("splits when the hours change and keeps week order whatever the entry order", () => {
    expect(groupHours([saturday, weekdays])).toEqual([
      { days: ["mon", "tue", "wed", "thu", "fri"], hours: { opens: "10:00", closes: "20:00" } },
      { days: ["sat"], hours: { opens: "11:00", closes: "18:00" } },
      { days: ["sun"], hours: null },
    ]);
  });

  it("splits days that are not next to each other", () => {
    const groups = groupHours([{ days: ["mon", "wed"], opens: "10:00", closes: "20:00" }])!;
    expect(groups.map((g) => g.days)).toEqual([
      ["mon"],
      ["tue"],
      ["wed"],
      ["thu", "fri", "sat", "sun"],
    ]);
    expect(groups[1].hours).toBeNull();
  });
});
