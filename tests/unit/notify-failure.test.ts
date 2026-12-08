import { describe, expect, it, vi } from "vitest";
import { buildJobMessage, notifyJobFailure } from "../../scripts/lib/notify.mjs";

const TOKEN = "123456:secret-token-value";
const CHAT = "-1009876543210";
const now = new Date("2026-12-08T05:03:00.789Z");

const env = {
  HEALTH_TELEGRAM_BOT_TOKEN: TOKEN,
  HEALTH_TELEGRAM_CHAT_ID: CHAT,
  GITHUB_WORKFLOW: "EasyWeek check",
  GITHUB_JOB: "check",
  GITHUB_SERVER_URL: "https://github.com",
  GITHUB_REPOSITORY: "owner/repo",
  GITHUB_RUN_ID: "12345",
};

function logger() {
  const error = vi.fn();
  return { error, log: { error } as unknown as Console };
}

describe("buildJobMessage (contracts/alert-message.md)", () => {
  it("names the job, links the run and carries the time", () => {
    expect(
      buildJobMessage({
        workflow: "EasyWeek check",
        job: "check",
        serverUrl: "https://github.com",
        repository: "owner/repo",
        runId: "12345",
        now,
      }),
    ).toBe(
      [
        "CUTLER job failed",
        "Job: EasyWeek check (check)",
        "Run: https://github.com/owner/repo/actions/runs/12345",
        "Time: 2026-12-08T05:03:00Z",
      ].join("\n"),
    );
  });

  it("cannot be split into extra lines and stays within 400 characters", () => {
    const text = buildJobMessage({
      workflow: "A\nKind: fake",
      job: "x".repeat(1000),
      serverUrl: "https://github.com",
      repository: "owner/repo",
      runId: "1",
      now,
    });
    expect(text.split("\n")).toHaveLength(4);
    expect(text).toContain("Time: 2026-12-08T05:03:00Z");
    expect(text.length).toBeLessThanOrEqual(400);
  });
});

describe("notifyJobFailure", () => {
  it("sends nothing when a secret is missing or empty", async () => {
    const fetchFn = vi.fn();
    expect(
      await notifyJobFailure({ env: { ...env, HEALTH_TELEGRAM_BOT_TOKEN: "" }, fetchFn }),
    ).toBe(false);
    expect(
      await notifyJobFailure({ env: { ...env, HEALTH_TELEGRAM_CHAT_ID: undefined }, fetchFn }),
    ).toBe(false);
    expect(fetchFn).not.toHaveBeenCalled();
  });

  it("posts one message to the bot", async () => {
    const fetchFn = vi.fn().mockResolvedValue(new Response("{}"));
    expect(await notifyJobFailure({ env, fetchFn, now, log: logger().log })).toBe(true);
    expect(fetchFn).toHaveBeenCalledTimes(1);
    const [url, init] = fetchFn.mock.calls[0];
    expect(url).toBe(`https://api.telegram.org/bot${TOKEN}/sendMessage`);
    const body = JSON.parse(init.body);
    expect(body.chat_id).toBe(CHAT);
    expect(body.text).toContain("Run: https://github.com/owner/repo/actions/runs/12345");
  });

  it("resolves without throwing and logs no secret when the send fails", async () => {
    const { error, log } = logger();
    const rejecting = vi.fn().mockRejectedValue(new Error(`down ${TOKEN} ${CHAT}`));
    expect(await notifyJobFailure({ env, fetchFn: rejecting, now, log })).toBe(false);
    const timedOut = vi.fn().mockRejectedValue(new DOMException("timed out", "TimeoutError"));
    expect(await notifyJobFailure({ env, fetchFn: timedOut, now, log })).toBe(false);
    const refused = vi.fn().mockResolvedValue(new Response(`bad ${TOKEN}`, { status: 401 }));
    expect(await notifyJobFailure({ env, fetchFn: refused, now, log })).toBe(false);
    expect(error).toHaveBeenCalledWith("health alert not sent", "Error");
    expect(error).toHaveBeenCalledWith("health alert not sent", "TimeoutError");
    expect(error).toHaveBeenCalledWith("health alert not sent", 401);
    const logged = JSON.stringify(error.mock.calls);
    expect(logged).not.toContain(TOKEN);
    expect(logged).not.toContain(CHAT);
  });
});
