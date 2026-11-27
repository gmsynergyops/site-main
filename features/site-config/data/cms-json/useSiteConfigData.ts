import siteConfigJson from "./site-config.json";
import { useLocale } from "next-intl";
import { useCmsData } from "@features/cms/components/CmsDataProvider";

export interface ContactLocationItem {
  id: string;
  label: string;
  tag: string;
  address: string;
  mapURL: string;
  directMapURL: string;
  accent: string;
  bg: string;
  text: string;
  border: string;
}

export interface ContactSocialLinkItem {
  name: string;
  url: string;
  iconKey: string;
  description: string;
  color: string;
}

export interface TermsSection {
  id: string;
  title: string;
  paragraphs: string[];
}

export type SiteConfigLocale = "en" | "hi";
export type SiteConfigContent = typeof siteConfigJson.en;

export interface SiteConfigReturn {
  navbar: SiteConfigContent["navbar"];
  footer: SiteConfigContent["footer"];
  contact: SiteConfigContent["contact"];
  privacyPolicy: SiteConfigContent["privacyPolicy"];
  termsAndConditions: SiteConfigContent["termsAndConditions"];
}

/**
 * Returns localized Site Config CMS data synchronously.
 * Can be safely called in Server Components, API routes, and Client Components.
 */
export function getSiteConfig(locale?: string): SiteConfigReturn {
  const currentLocale = (locale === "hi" ? "hi" : "en") as SiteConfigLocale;
  const content = siteConfigJson[currentLocale] || siteConfigJson.en;

  return {
    navbar: content.navbar,
    footer: content.footer,
    contact: content.contact,
    privacyPolicy: content.privacyPolicy,
    termsAndConditions: content.termsAndConditions,
  };
}

/**
 * Client-side React hook to get localized Site Config CMS data based on active next-intl locale.
 */
export function useSiteConfig(): SiteConfigReturn {
  const fromDb = useCmsData<any>("contact");
  if (fromDb) {
    return {
      navbar: fromDb.navbar || siteConfigJson.en.navbar,
      footer: fromDb.footer || siteConfigJson.en.footer,
      contact: fromDb.contact || fromDb,
      privacyPolicy: fromDb.privacyPolicy || siteConfigJson.en.privacyPolicy,
      termsAndConditions: fromDb.termsAndConditions || siteConfigJson.en.termsAndConditions,
    };
  }

  let locale = "en";
  try {
    // eslint-disable-next-line react-hooks/rules-of-hooks
    locale = useLocale();
  } catch {
    locale = "en";
  }
  return getSiteConfig(locale);
}
