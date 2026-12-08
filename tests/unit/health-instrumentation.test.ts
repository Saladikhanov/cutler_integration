import { beforeEach, describe, expect, it, vi } from "vitest";

const reportProblem = vi.fn<(kind: string, route: string) => Promise<void>>();
vi.mock("@/lib/health/report", () => ({ reportProblem }));

const { onRequestError } = await import("@/instrumentation");

const request = {
  path: "/en/booking?phone=+380000000000",
  method: "GET",
  headers: { cookie: "session=secret" },
};
const context = {
  routerKind: "App Router" as const,
  routePath: "/[locale]/booking",
  routeType: "render" as const,
  renderSource: "react-server-components" as const,
  revalidateReason: undefined,
  renderType: "dynamic" as const,
};

const errorWith = (digest?: string) => Object.assign(new Error("boom a@b.com"), { digest });

describe("onRequestError", () => {
  beforeEach(() => {
    reportProblem.mockReset();
    reportProblem.mockResolvedValue(undefined);
  });

  it("reports an unexpected error with the route pattern only", async () => {
    await onRequestError(errorWith("12345"), request, context);
    expect(reportProblem).toHaveBeenCalledTimes(1);
    expect(reportProblem).toHaveBeenCalledWith("server-error", "/[locale]/booking");
  });

  it("reports an error with no digest", async () => {
    await onRequestError(new Error("boom"), request, context);
    expect(reportProblem).toHaveBeenCalledTimes(1);
  });

  it.each([
    "NEXT_HTTP_ERROR_FALLBACK;404",
    "NEXT_HTTP_ERROR_FALLBACK;401",
    "NEXT_HTTP_ERROR_FALLBACK;403",
    "NEXT_REDIRECT;replace;/en;307;",
  ])("reports nothing for %s", async (digest) => {
    await onRequestError(errorWith(digest), request, context);
    expect(reportProblem).not.toHaveBeenCalled();
  });

  it("passes no request path, query, header or error text to the report", async () => {
    await onRequestError(errorWith("12345"), request, context);
    expect(JSON.stringify(reportProblem.mock.calls)).not.toMatch(/phone|secret|a@b\.com|boom/);
  });
});
