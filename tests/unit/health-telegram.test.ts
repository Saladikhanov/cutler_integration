import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { isHealthConfigured, sendTelegram } from "@/lib/health/telegram";

const TOKEN = "123456:secret-token-value";
const CHAT = "-1009876543210";

function loggedText(spy: ReturnType<typeof vi.spyOn>): string {
  return JSON.stringify(spy.mock.calls);
}

describe("sendTelegram", () => {
  beforeEach(() => {
    vi.stubEnv("HEALTH_TELEGRAM_BOT_TOKEN", TOKEN);
    vi.stubEnv("HEALTH_TELEGRAM_CHAT_ID", CHAT);
  });

  afterEach(() => {
    vi.unstubAllEnvs();
    vi.restoreAllMocks();
  });

  it("does nothing when a setting is missing or empty", async () => {
    const fetchSpy = vi.spyOn(globalThis, "fetch");
    vi.stubEnv("HEALTH_TELEGRAM_BOT_TOKEN", "");
    expect(isHealthConfigured()).toBe(false);
    await sendTelegram("x");
    vi.stubEnv("HEALTH_TELEGRAM_BOT_TOKEN", TOKEN);
    vi.stubEnv("HEALTH_TELEGRAM_CHAT_ID", "");
    expect(isHealthConfigured()).toBe(false);
    await sendTelegram("x");
    expect(fetchSpy).not.toHaveBeenCalled();
  });

  it("posts the message to the bot with a timeout", async () => {
    const fetchSpy = vi.spyOn(globalThis, "fetch").mockResolvedValue(new Response("{}"));
    await sendTelegram("hello");
    expect(fetchSpy).toHaveBeenCalledTimes(1);
    const [url, init] = fetchSpy.mock.calls[0] as [string, RequestInit];
    expect(url).toBe(`https://api.telegram.org/bot${TOKEN}/sendMessage`);
    expect(JSON.parse(init.body as string)).toEqual({
      chat_id: CHAT,
      text: "hello",
      disable_web_page_preview: true,
    });
    expect(init.signal).toBeInstanceOf(AbortSignal);
  });

  it("resolves and logs no secret when fetch rejects", async () => {
    vi.spyOn(globalThis, "fetch").mockRejectedValue(new Error(`failed ${TOKEN} ${CHAT}`));
    const errorSpy = vi.spyOn(console, "error").mockImplementation(() => undefined);
    await expect(sendTelegram("x")).resolves.toBeUndefined();
    expect(errorSpy).toHaveBeenCalledWith("health alert not sent", "Error");
    expect(loggedText(errorSpy)).not.toContain(TOKEN);
    expect(loggedText(errorSpy)).not.toContain(CHAT);
  });

  it("resolves when the request times out", async () => {
    const timeout = new DOMException("The operation timed out", "TimeoutError");
    vi.spyOn(globalThis, "fetch").mockRejectedValue(timeout);
    const errorSpy = vi.spyOn(console, "error").mockImplementation(() => undefined);
    await expect(sendTelegram("x")).resolves.toBeUndefined();
    expect(errorSpy).toHaveBeenCalledWith("health alert not sent", "TimeoutError");
  });

  it("resolves and logs only the status on a rejected response", async () => {
    vi.spyOn(globalThis, "fetch").mockResolvedValue(new Response(`bad ${TOKEN}`, { status: 401 }));
    const errorSpy = vi.spyOn(console, "error").mockImplementation(() => undefined);
    await expect(sendTelegram("x")).resolves.toBeUndefined();
    expect(errorSpy).toHaveBeenCalledWith("health alert not sent", 401);
    expect(loggedText(errorSpy)).not.toContain(TOKEN);
  });
});
