const SEND_TIMEOUT_MS = 3000;
const FAILURE_LOG = "health alert not sent";

export function isHealthConfigured(): boolean {
  return Boolean(process.env.HEALTH_TELEGRAM_BOT_TOKEN && process.env.HEALTH_TELEGRAM_CHAT_ID);
}

export async function sendTelegram(text: string): Promise<void> {
  const token = process.env.HEALTH_TELEGRAM_BOT_TOKEN;
  const chatId = process.env.HEALTH_TELEGRAM_CHAT_ID;
  if (!token || !chatId) return;
  try {
    const response = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ chat_id: chatId, text, disable_web_page_preview: true }),
      signal: AbortSignal.timeout(SEND_TIMEOUT_MS),
    });
    if (!response.ok) console.error(FAILURE_LOG, response.status);
  } catch (error) {
    console.error(FAILURE_LOG, error instanceof Error ? error.name : "error");
  }
}
