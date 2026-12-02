import { getDbSeoRecord } from "@features/seo/lib/get-seo";

interface SeoJsonLdProps {
  path: string;
  locale: string;
}

/**
 * Renders Schema.org JSON-LD saved via Per-Page SEO Studio on the public page.
 */
export async function SeoJsonLd({ path, locale }: SeoJsonLdProps) {
  const record = await getDbSeoRecord(path, locale);
  const raw = record?.structuredData?.trim();
  if (!raw) return null;

  let serialized: string | null = null;
  try {
    const parsed = JSON.parse(raw);
    serialized = JSON.stringify(parsed);
  } catch {
    return null;
  }

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: serialized }}
    />
  );
}
