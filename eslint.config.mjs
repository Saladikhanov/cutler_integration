import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";
import { cutlerPlugin } from "./eslint-rules/no-comments.mjs";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  { linterOptions: { noInlineConfig: true, reportUnusedDisableDirectives: "error" } },
  globalIgnores([".next/**", "out/**", "build/**", "next-env.d.ts", "studio/**"]),
  { plugins: { cutler: cutlerPlugin }, rules: { "cutler/no-comments": "error" } },
]);

export default eslintConfig;
