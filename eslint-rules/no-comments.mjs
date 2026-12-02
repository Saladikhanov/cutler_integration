export const noComments = {
  meta: {
    type: "problem",
    docs: { description: "Disallow every comment in code." },
    schema: [],
    messages: {
      notAllowed:
        "Comments are not allowed. Make the code say it; reasons belong in the spec, the plan or docs/.",
    },
  },
  create(context) {
    return {
      Program() {
        for (const comment of context.sourceCode.getAllComments()) {
          if (comment.type === "Shebang") continue;
          context.report({ loc: comment.loc, messageId: "notAllowed" });
        }
      },
    };
  },
};

export const cutlerPlugin = {
  meta: { name: "cutler-eslint-rules" },
  rules: { "no-comments": noComments },
};
