import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

type FetchSpy = ReturnType<typeof vi.spyOn>;

async function freshReport() {
  vi.resetModules();
  return (await import("@/lib/health/report")).reportProblem;
}

function sentText(fetchSpy: FetchSpy, call = 0): string {
  const init = fetchSpy.mock.calls[call]?.[1] as RequestInit;
  return JSON.parse(init.body as string).text as string;
}

describe("reportProblem", () => {
  beforeEach(() => {
    vi.stubEnv("HEALTH_TELEGRAM_BOT_TOKEN", "123:token");
    vi.stubEnv("HEALTH_TELEGRAM_CHAT_ID", "42");
  });

  afterEach(() => {
    vi.unstubAllEnvs();
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  it("sends the problem with the hosting environment name", async () => {
    vi.stubEnv("VERCEL_ENV", "production");
    const reportProblem = await freshReport();
    const fetchSpy = vi.spyOn(globalThis, "fetch").mockResolvedValue(new Response("{}"));
    await reportProblem("server-error", "/[locale]/page");
    const text = sentText(fetchSpy);
    expect(text).toContain("Kind: server-error");
    expect(text).toContain("Route: /[locale]/page");
    expect(text).toContain("Environment: production");
  });

  it("falls back to NODE_ENV when there is no hosting environment", async () => {
    delete process.env.VERCEL_ENV;
    vi.stubEnv("NODE_ENV", "test");
    const reportProblem = await freshReport();
    const fetchSpy = vi.spyOn(globalThis, "fetch").mockResolvedValue(new Response("{}"));
    await reportProblem("webhook-failed", "/api/revalidate");
    expect(sentText(fetchSpy)).toContain("Environment: test");
  });

  it("sends nothing when the settings are absent and records nothing", async () => {
    const reportProblem = await freshReport();
    const fetchSpy = vi.spyOn(globalThis, "fetch").mockResolvedValue(new Response("{}"));
    vi.stubEnv("HEALTH_TELEGRAM_CHAT_ID", "");
    await reportProblem("server-error", "/x");
    expect(fetchSpy).not.toHaveBeenCalled();
    vi.stubEnv("HEALTH_TELEGRAM_CHAT_ID", "42");
    await reportProblem("server-error", "/x");
    expect(fetchSpy).toHaveBeenCalledTimes(1);
  });

  it("sends nothing during the production build and records nothing", async () => {
    const reportProblem = await freshReport();
    const fetchSpy = vi.spyOn(globalThis, "fetch").mockResolvedValue(new Response("{}"));
    vi.stubEnv("NEXT_PHASE", "phase-production-build");
    await reportProblem("cms-read-failed", "sanity-read");
    expect(fetchSpy).not.toHaveBeenCalled();
    vi.stubEnv("NEXT_PHASE", "");
    await reportProblem("cms-read-failed", "sanity-read");
    expect(fetchSpy).toHaveBeenCalledTimes(1);
  });

  it("does not reject when the send fails", async () => {
    const reportProblem = await freshReport();
    vi.spyOn(globalThis, "fetch").mockRejectedValue(new Error("down"));
    vi.spyOn(console, "error").mockImplementation(() => undefined);
    await expect(reportProblem("cms-read-failed", "sanity-read")).resolves.toBeUndefined();
  });

  it("sends an identical second report once, and not again after a failed send", async () => {
    const reportProblem = await freshReport();
    const fetchSpy = vi.spyOn(globalThis, "fetch").mockRejectedValue(new Error("down"));
    vi.spyOn(console, "error").mockImplementation(() => undefined);
    await reportProblem("server-error", "/a?x=1");
    await reportProblem("server-error", "/a?x=2");
    expect(fetchSpy).toHaveBeenCalledTimes(1);
  });

  it("sends the same problem again after 15 minutes and other problems at once", async () => {
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(new Date("2026-12-08T10:00:00Z"));
    const reportProblem = await freshReport();
    const fetchSpy = vi.spyOn(globalThis, "fetch").mockResolvedValue(new Response("{}"));
    await reportProblem("server-error", "/a");
    await reportProblem("server-error", "/b");
    await reportProblem("server-error", "/a");
    expect(fetchSpy).toHaveBeenCalledTimes(2);
    vi.setSystemTime(new Date("2026-12-08T10:15:00Z"));
    await reportProblem("server-error", "/a");
    expect(fetchSpy).toHaveBeenCalledTimes(3);
  });
});
