const MAX_MESSAGE_LENGTH = 400;
const SEND_TIMEOUT_MS = 3000;
const FAILURE_LOG = "health alert not sent";

function oneLine(value, limit = 100) {
  return String(value ?? "")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, limit);
}

export function buildJobMessage({ workflow, job, serverUrl, repository, runId, now }) {
  const runLink = `${oneLine(serverUrl)}/${oneLine(repository)}/actions/runs/${oneLine(runId, 20)}`;
  return [
    "CUTLER job failed",
    `Job: ${oneLine(workflow)} (${oneLine(job)})`,
    `Run: ${runLink}`,
    `Time: ${now.toISOString().replace(/\.\d{3}Z$/, "Z")}`,
  ]
    .join("\n")
    .slice(0, MAX_MESSAGE_LENGTH);
}

export async function notifyJobFailure({ env, fetchFn = fetch, now = new Date(), log = console }) {
  const token = env.HEALTH_TELEGRAM_BOT_TOKEN;
  const chatId = env.HEALTH_TELEGRAM_CHAT_ID;
  if (!token || !chatId) return false;
  const text = buildJobMessage({
    workflow: env.GITHUB_WORKFLOW,
    job: env.GITHUB_JOB,
    serverUrl: env.GITHUB_SERVER_URL,
    repository: env.GITHUB_REPOSITORY,
    runId: env.GITHUB_RUN_ID,
    now,
  });
  try {
    const response = await fetchFn(`https://api.telegram.org/bot${token}/sendMessage`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ chat_id: chatId, text, disable_web_page_preview: true }),
      signal: AbortSignal.timeout(SEND_TIMEOUT_MS),
    });
    if (!response.ok) {
      log.error(FAILURE_LOG, response.status);
      return false;
    }
    return true;
  } catch (error) {
    log.error(FAILURE_LOG, error instanceof Error ? error.name : "error");
    return false;
  }
}
