import { describe, expect, it } from "vitest";
import { buildProblemMessage, cleanRoute } from "@/lib/health/message";

const now = new Date("2026-12-08T10:15:00.456Z");

describe("buildProblemMessage (contracts/alert-message.md)", () => {
  it("uses the fixed layout", () => {
    expect(
      buildProblemMessage({
        kind: "server-error",
        route: "/[locale]/page",
        environment: "production",
        now,
      }),
    ).toBe(
      [
        "CUTLER site problem",
        "Kind: server-error",
        "Route: /[locale]/page",
        "Environment: production",
        "Time: 2026-12-08T10:15:00Z",
      ].join("\n"),
    );
  });

  it("drops the query string and fragment from the route", () => {
    const text = buildProblemMessage({
      kind: "server-error",
      route: "/en/booking?phone=+380000000000&mail=a@b.com#top",
      environment: "production",
      now,
    });
    expect(text).toContain("Route: /en/booking\n");
    expect(text).not.toContain("380000000000");
    expect(text).not.toContain("a@b.com");
  });

  it("cannot be split into extra lines through the route", () => {
    expect(cleanRoute("/a\nKind: fake")).toBe("/aKind:fake");
  });

  it("truncates the route to 120 characters and the text to 400", () => {
    expect(cleanRoute(`/${"x".repeat(500)}`)).toHaveLength(120);
    const text = buildProblemMessage({
      kind: "webhook-failed",
      route: "/x".repeat(500),
      environment: "e".repeat(1000),
      now,
    });
    expect(text.length).toBeLessThanOrEqual(400);
  });
});
