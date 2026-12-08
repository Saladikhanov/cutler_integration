import type { Instrumentation } from "next";
import { isExpectedError } from "@/lib/health/expected-error";
import { reportProblem } from "@/lib/health/report";

export const onRequestError: Instrumentation.onRequestError = async (error, _request, context) => {
  if (isExpectedError(error)) return;
  await reportProblem("server-error", context.routePath);
};
