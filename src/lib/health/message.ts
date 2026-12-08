export type ProblemKind = "server-error" | "webhook-failed" | "cms-read-failed";

type ProblemMessageInput = {
  kind: ProblemKind;
  route: string;
  environment: string;
  now: Date;
};

const MAX_ROUTE_LENGTH = 120;
const MAX_MESSAGE_LENGTH = 400;

export function cleanRoute(route: string): string {
  const withoutQuery = route.split(/[?#]/)[0] ?? "";
  return withoutQuery.replace(/\s+/g, "").slice(0, MAX_ROUTE_LENGTH);
}

export function isoSeconds(now: Date): string {
  return now.toISOString().replace(/\.\d{3}Z$/, "Z");
}

export function buildProblemMessage({
  kind,
  route,
  environment,
  now,
}: ProblemMessageInput): string {
  return [
    "CUTLER site problem",
    `Kind: ${kind}`,
    `Route: ${cleanRoute(route)}`,
    `Environment: ${environment}`,
    `Time: ${isoSeconds(now)}`,
  ]
    .join("\n")
    .slice(0, MAX_MESSAGE_LENGTH);
}
