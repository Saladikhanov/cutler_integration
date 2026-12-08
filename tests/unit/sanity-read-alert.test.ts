import { beforeEach, describe, expect, it, vi } from "vitest";

const reportProblem = vi.fn<(kind: string, route: string) => Promise<void>>();
const fetchFromSanity = vi.fn();
const client = { isSanityConfigured: true, sanityClient: { fetch: fetchFromSanity } };

vi.mock("@/lib/health/report", () => ({ reportProblem }));
vi.mock("next/cache", () => ({ cacheLife: vi.fn(), cacheTag: vi.fn() }));
vi.mock("@/lib/sanity/client", () => client);

const { getServices } = await import("@/lib/sanity/queries");

describe("Sanity read alerts", () => {
  beforeEach(() => {
    reportProblem.mockReset();
    reportProblem.mockResolvedValue(undefined);
    fetchFromSanity.mockReset();
    client.isSanityConfigured = true;
  });

  it("reports cms-read-failed and rethrows the same error", async () => {
    const failure = new Error("sanity down");
    fetchFromSanity.mockRejectedValue(failure);
    await expect(getServices()).rejects.toBe(failure);
    expect(reportProblem).toHaveBeenCalledTimes(1);
    expect(reportProblem).toHaveBeenCalledWith("cms-read-failed", "sanity-read");
  });

  it("reports nothing on success", async () => {
    fetchFromSanity.mockResolvedValue([{ _id: "1" }]);
    await expect(getServices()).resolves.toEqual([{ _id: "1" }]);
    expect(reportProblem).not.toHaveBeenCalled();
  });

  it("reports nothing when Sanity is not configured", async () => {
    client.isSanityConfigured = false;
    await expect(getServices()).resolves.toEqual([]);
    expect(fetchFromSanity).not.toHaveBeenCalled();
    expect(reportProblem).not.toHaveBeenCalled();
  });
});
