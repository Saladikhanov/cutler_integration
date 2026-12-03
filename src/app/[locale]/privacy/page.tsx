import type { Metadata } from "next";
import { getLocale, getTranslations } from "next-intl/server";
import { Container } from "@/components/Container";
import type { Locale } from "@/i18n/routing";
import { pageAlternates } from "@/lib/seo/site";

type Section = { title: string; body: string[] };

export async function generateMetadata(): Promise<Metadata> {
  const [t, locale] = await Promise.all([
    getTranslations("Privacy"),
    getLocale() as Promise<Locale>,
  ]);
  return { title: `${t("title")} | CUTLER`, alternates: pageAlternates(locale, ["privacy"]) };
}

export default async function PrivacyPage() {
  const t = await getTranslations("Privacy");
  const sections = t.raw("sections") as Section[];
  return (
    <main id="main" className="flex-1 text-ink">
      <Container className="py-16 sm:py-24">
        <h1 className="font-display text-display-l">{t("title")}</h1>
        <p className="mt-4 text-small">{t("updated")}</p>
        <div className="mt-12 flex max-w-prose flex-col gap-10">
          {sections.map((section) => (
            <section key={section.title} className="flex flex-col gap-3">
              <h2 className="font-display text-display-m">{section.title}</h2>
              {section.body.map((paragraph) => (
                <p key={paragraph}>{paragraph}</p>
              ))}
            </section>
          ))}
        </div>
      </Container>
    </main>
  );
}
