import { defineArrayMember, defineField, defineType } from "sanity";

export const customerReviews = defineType({
  name: "customerReviews",
  title: "Customer reviews",
  type: "document",
  description:
    "Filled in every week from the reviews on the EasyWeek page. Only 5-star reviews with text are kept: the newest 10 are shown, plus any you hid. Turn the section on below, and hide any single review you do not want to show.",
  fields: [
    defineField({
      name: "showOnSite",
      title: "Show the reviews section on the website",
      type: "boolean",
      initialValue: false,
      description:
        "Off until you turn it on. The section also stays hidden while fewer than 3 reviews are visible.",
    }),
    defineField({ name: "checkedAt", title: "Last checked", type: "datetime", readOnly: true }),
    defineField({ name: "sourceUrl", title: "Source page", type: "url", readOnly: true }),
    defineField({
      name: "ratingValue",
      title: "Overall rating",
      type: "number",
      readOnly: true,
      validation: (rule) => rule.min(1).max(5),
    }),
    defineField({
      name: "reviewCount",
      title: "Number of reviews",
      type: "number",
      readOnly: true,
      validation: (rule) => rule.integer().min(1),
    }),
    defineField({
      name: "excerpts",
      title: "Reviews to show",
      type: "array",
      description:
        "Copied word for word from EasyWeek. To keep one off the website, switch on Hide for it. Do not edit the text.",
      validation: (rule) => rule.max(20),
      of: [
        defineArrayMember({
          type: "object",
          name: "excerpt",
          fields: [
            defineField({ name: "author", title: "First name", type: "string", readOnly: true }),
            defineField({ name: "date", title: "Date", type: "date", readOnly: true }),
            defineField({ name: "text", title: "Review", type: "text", readOnly: true }),
            defineField({
              name: "lang",
              title: "Language",
              type: "string",
              readOnly: true,
              options: { list: ["uk", "en"] },
            }),
            defineField({
              name: "hidden",
              title: "Hide this review",
              type: "boolean",
              initialValue: false,
            }),
          ],
          preview: {
            select: { title: "text", author: "author", date: "date", hidden: "hidden" },
            prepare: ({ title, author, date, hidden }) => ({
              title: title ?? "",
              subtitle: `${hidden ? "Hidden. " : ""}${author ?? "Customer"}, ${date ?? ""}`,
            }),
          },
        }),
      ],
    }),
  ],
  preview: { prepare: () => ({ title: "Customer reviews" }) },
});
