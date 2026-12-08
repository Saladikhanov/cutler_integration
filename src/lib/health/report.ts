import { buildProblemMessage, cleanRoute, type ProblemKind } from "./message";
import { isHealthConfigured, sendTelegram } from "./telegram";
import { createThrottle } from "./throttle";

const BUILD_PHASE = "phase-production-build";
const throttle = createThrottle({ now: Date.now });

function environmentName(): string {
  return process.env.VERCEL_ENV ?? process.env.NODE_ENV ?? "unknown";
}

export async function reportProblem(kind: ProblemKind, route: string): Promise<void> {
  if (process.env.NEXT_PHASE === BUILD_PHASE) return;
  if (!isHealthConfigured()) return;
  try {
    if (!throttle.shouldSend(`${kind} ${cleanRoute(route)}`)) return;
    await sendTelegram(
      buildProblemMessage({ kind, route, environment: environmentName(), now: new Date() }),
    );
  } catch {
    return;
  }
}
