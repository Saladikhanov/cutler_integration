import { beforeEach, describe, expect, it, vi } from "vitest";
import type { NextRequest } from "next/server";

const reportProblem = vi.fn<(kind: string, route: string) => Promise<void>>();
const revalidateTag = vi.fn();
const parseBody = vi.fn();
const after = vi.fn((task: () => unknown) => task());

vi.mock("@/lib/health/report", () => ({ reportProblem }));
vi.mock("next/cache", () => ({ revalidateTag }));
vi.mock("next-sanity/webhook", () => ({ parseBody }));
vi.mock("next/server", () => ({ after }));

const { POST } = await import("@/app/api/revalidate/route");
const request = {} as NextRequest;

describe("POST /api/revalidate alerts", () => {
  beforeEach(() => {
    vi.stubEnv("SANITY_REVALIDATE_SECRET", "secret");
    reportProblem.mockReset();
    reportProblem.mockResolvedValue(undefined);
    revalidateTag.mockReset();
    parseBody.mockReset();
    after.mockClear();
  });

  it("reports nothing without a secret", async () => {
    vi.stubEnv("SANITY_REVALIDATE_SECRET", "");
    expect((await POST(request)).status).toBe(401);
    expect(reportProblem).not.toHaveBeenCalled();
  });

  it("reports nothing for a bad signature", async () => {
    parseBody.mockResolvedValue({ isValidSignature: false, body: { _type: "service" } });
    expect((await POST(request)).status).toBe(401);
    expect(reportProblem).not.toHaveBeenCalled();
  });

  it("reports nothing for a body that cannot be read", async () => {
    parseBody.mockRejectedValue(new Error("bad"));
    expect((await POST(request)).status).toBe(400);
    expect(reportProblem).not.toHaveBeenCalled();
  });

  it("reports nothing on success", async () => {
    parseBody.mockResolvedValue({ isValidSignature: true, body: { _type: "service" } });
    expect((await POST(request)).status).toBe(200);
    expect(revalidateTag).toHaveBeenCalledWith("service", { expire: 0 });
    expect(reportProblem).not.toHaveBeenCalled();
  });

  it("returns 500 and reports webhook-failed once when the refresh throws", async () => {
    parseBody.mockResolvedValue({ isValidSignature: true, body: { _type: "service" } });
    revalidateTag.mockImplementation(() => {
      throw new Error("cache down");
    });
    expect((await POST(request)).status).toBe(500);
    expect(reportProblem).toHaveBeenCalledTimes(1);
    expect(reportProblem).toHaveBeenCalledWith("webhook-failed", "/api/revalidate");
  });
});
