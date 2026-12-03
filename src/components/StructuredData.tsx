import { serializeJsonLd } from "@/lib/seo/json-ld";

export function StructuredData({ data }: { data: Record<string, unknown> | null }) {
  if (!data) return null;
  return <script type="application/ld+json">{serializeJsonLd(data)}</script>;
}
