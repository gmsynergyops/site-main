import { getDbSeoRecord } from "@features/seo/lib/get-seo";
import { generateJsonLdFromSeoFields, type JsonLdPresetType } from "@features/seo/lib/generate-jsonld";

interface SeoJsonLdProps {
  path: string;
  locale: string;
  title?: string;
  description?: string;
  keywords?: string | string[];
  ogImage?: string;
  preset?: JsonLdPresetType;
}

/**
 * Renders Schema.org JSON-LD saved via Per-Page SEO Studio on the public page,
 * automatically generating valid Schema.org structured data when none is saved in DB.
 */
export async function SeoJsonLd({
  path,
  locale,
  title,
  description,
  keywords,
  ogImage,
  preset = "auto",
}: SeoJsonLdProps) {
  const record = await getDbSeoRecord(path, locale);
  const raw =
    record?.structuredData?.trim() ||
    generateJsonLdFromSeoFields(
      {
        path,
        locale,
        title:
          title ||
          record?.title ||
          "Synergy Super Speciality Hospital & Cancer Institute | Gorakhpur",
        description:
          description ||
          record?.description ||
          "Best cancer hospital and super-speciality medical centre in Gorakhpur serving Purvanchal, UP, Siwan, Bettiah, Ayodhya, and Delhi NCR.",
        keywords: keywords ?? record?.keywords,
        ogImage: ogImage || record?.ogImage,
      },
      preset
    );

  let serialized: string | null = null;
  try {
    const parsed = JSON.parse(raw);
    serialized = JSON.stringify(parsed).replace(/</g, "\\u003c");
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
