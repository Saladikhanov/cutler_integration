const EXPECTED_DIGEST_PREFIXES = ["NEXT_HTTP_ERROR_FALLBACK", "NEXT_REDIRECT"];

export function isExpectedError(error: unknown): boolean {
  if (typeof error !== "object" || error === null || !("digest" in error)) return false;
  const { digest } = error;
  if (typeof digest !== "string") return false;
  const [prefix] = digest.split(";");
  return EXPECTED_DIGEST_PREFIXES.includes(prefix ?? "");
}
