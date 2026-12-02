import type { Rule } from "eslint";
import { RuleTester } from "eslint";
import tsParser from "@typescript-eslint/parser";
import { describe, it } from "vitest";
import { noComments } from "../../eslint-rules/no-comments.mjs";

RuleTester.describe = describe;
RuleTester.it = it;
RuleTester.itOnly = it.only;

const ruleTester = new RuleTester({
  languageOptions: { parser: tsParser, parserOptions: { ecmaFeatures: { jsx: true } } },
});

const error = [{ messageId: "notAllowed" }];

ruleTester.run("no-comments", noComments as Rule.RuleModule, {
  valid: [
    { name: "code with no comments", code: "export const a = 1;" },
    { name: "a string that looks like a comment", code: 'export const a = "// not a comment";' },
    { name: "a url", code: 'export const a = "https://example.com";' },
    { name: "a directive", code: '"use client";\nexport const a = 1;' },
  ],
  invalid: [
    { name: "line comment", code: "// add one\nexport const a = 1;", errors: error },
    { name: "block comment", code: "/* note */\nexport const a = 1;", errors: error },
    { name: "doc comment", code: "/** The answer. */\nexport const a = 42;", errors: error },
    { name: "why comment", code: "// Why: because.\nexport const a = 1;", errors: error },
    { name: "trailing comment", code: "export const a = 1; // one", errors: error },
    { name: "jsx comment", code: "export const a = <div>{/* note */}</div>;", errors: error },
    { name: "todo", code: "// TODO: fix\nexport const a = 1;", errors: error },
    {
      name: "ts directive",
      code: "// @ts-expect-error\nexport const a: number = 'x';",
      errors: error,
    },
    {
      name: "eslint directive",
      code: "// eslint-disable-next-line\nexport const a = 1;",
      errors: error,
    },
  ],
});
