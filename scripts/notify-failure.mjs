import { notifyJobFailure } from "./lib/notify.mjs";

try {
  await notifyJobFailure({ env: process.env });
} catch {
  console.error("health alert not sent");
}
process.exit(0);
