import { routing } from "@/i18n/routing";
import { isBarberComplete } from "@/lib/sanity/barber-content";
import { pickLocale } from "@/lib/sanity/localize";
import { getBarbers, getShopDetails, type ListedBarber } from "@/lib/sanity/queries";
import { getSiteUrl, localizedPath } from "@/lib/seo/site";

async function readBarbers(): Promise<ListedBarber[]> {
  try {
    return await getBarbers();
  } catch {
    return [];
  }
}

export async function GET(): Promise<Response> {
  const base = getSiteUrl();
  const locale = routing.defaultLocale;
  const url = (rest: string[] = []) => new URL(localizedPath(locale, rest), base).href;
  const [shop, barbers] = await Promise.all([getShopDetails(), readBarbers()]);
  const name = pickLocale(shop?.name, locale) ?? "CUTLER";
  const address = pickLocale(shop?.address, locale);

  const lines = [
    `# ${name}`,
    "",
    `> Барбершоп у Дніпрі. Онлайн-запис до барбера через EasyWeek.`,
    "",
    ...(address ? [`Адреса: ${address}`] : []),
    ...(shop?.phone ? [`Телефон: ${shop.phone}`] : []),
    `English version: ${new URL(localizedPath("en"), base).href}`,
    "",
    "## Сторінки",
    "",
    `- [Головна](${url()}): послуги, барбери, відгуки, контакти й запис`,
    ...(barbers.length > 0 ? [`- [Барбери](${url(["barbers"])}): усі майстри`] : []),
    ...barbers.filter(isBarberComplete).flatMap((barber) => {
      const barberName = pickLocale(barber.name, locale);
      return barberName ? [`- [${barberName}](${url(["barbers", barber.slug])})`] : [];
    }),
    `- [Політика конфіденційності](${url(["privacy"])})`,
    "",
  ];

  return new Response(lines.join("\n"), {
    headers: { "content-type": "text/plain; charset=utf-8" },
  });
}
