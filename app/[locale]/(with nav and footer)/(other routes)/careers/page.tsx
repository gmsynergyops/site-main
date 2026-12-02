import { Metadata } from 'next'
import { getTranslations } from 'next-intl/server'
import React from 'react'
import { FaHeartPulse, FaGraduationCap, FaHandsHoldingChild, FaHospitalUser } from "react-icons/fa6"
import CareersVacanciesSection, { VacancyItem } from '@features/careers/components/CareersVacanciesSection'
import defaultVacancies from "@features/careers/data/cms-json/vacancies.json"
import careersSeo from "@features/careers/data/seo/careers.json"
import { getCmsPageData } from "@features/cms/lib/cms-db"
import { mergeSeoWithDb } from "@features/seo/lib/get-seo"
import { SeoJsonLd } from "@features/seo/components/SeoJsonLd"

export async function generateMetadata(props: {
    params: Promise<{ locale: string }>;
}): Promise<Metadata> {
    const { locale = "en" } = await props.params;
    const currentLocale = (locale === "hi" ? "hi" : "en") as keyof typeof careersSeo;
    const data = careersSeo[currentLocale] || careersSeo.en;

    const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || "https://synergy-website-alpha.vercel.app").replace(/\/$/, "");
    const canonicalPath = data.alternates?.canonical || (locale === "hi" ? "/hi/careers" : "/careers");
    const canonicalUrl = `${siteUrl}${canonicalPath.startsWith("/") ? canonicalPath : `/${canonicalPath}`}`;

    const baseMeta = {
        ...data,
        alternates: {
            ...data.alternates,
            canonical: canonicalUrl,
            languages: {
                en: `${siteUrl}/careers`,
                hi: `${siteUrl}/hi/careers`,
            },
        },
        openGraph: {
            ...data.openGraph,
            url: canonicalUrl,
        },
    } as unknown as Metadata;

    return mergeSeoWithDb("/careers", locale, baseMeta);
}

const valueIcons = [FaHeartPulse, FaGraduationCap, FaHospitalUser, FaHandsHoldingChild];

const PulseDivider = () => (
    <div className="w-full flex justify-center py-2" aria-hidden="true">
        <svg width="100%" height="28" viewBox="0 0 800 28" preserveAspectRatio="none" className="max-w-5xl px-6">
            <polyline
                points="0,14 300,14 330,14 345,2 360,26 375,6 390,14 420,14 800,14"
                fill="none"
                stroke="#C9D6CE"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
            />
        </svg>
    </div>
);

async function getVacancies(locale: string): Promise<VacancyItem[]> {
    try {
        const { connectDB } = await import("@shared/lib/mongodb");
        const { JobVacancy } = await import("@features/careers/models/JobVacancy");
        await connectDB();
        const records = await JobVacancy.find({ status: "active" })
            .sort({ isFeatured: -1, createdAt: -1 })
            .lean();

        if (records && records.length > 0) {
            return JSON.parse(JSON.stringify(records));
        }
    } catch {
        // Fallback to local JSON on connection issue
    }

    const fallbackList = defaultVacancies[locale === "hi" ? "hi" : "en"] || defaultVacancies.en;
    return fallbackList as unknown as VacancyItem[];
}

const CareersPage = async (props: {
    params: Promise<{ locale: string }>;
}) => {
    const { locale } = await props.params;
    const t = await getTranslations({ locale, namespace: "CareersPage" });
    const [careersCms, vacancies] = await Promise.all([
        getCmsPageData("careers-page", locale),
        getVacancies(locale),
    ]);

    const heroTag = careersCms?.hero?.tag || t("hero.tag");
    const heroTitle = careersCms?.hero?.title || t("hero.title");
    const heroSubtitle = careersCms?.hero?.subtitle || t("hero.subtitle");
    const heroApplyNow = careersCms?.hero?.applyNow || t("hero.applyNow");
    const valuesTitle = careersCms?.values?.title || t("values.title");
    const valueItems: Array<{ title: string; description: string }> =
        Array.isArray(careersCms?.values?.items) && careersCms.values.items.length > 0
            ? careersCms.values.items
            : t.raw("values.items");
    const departmentsTitle = careersCms?.departments?.title || t("departments.title");
    const departments: string[] =
        Array.isArray(careersCms?.departments?.list) && careersCms.departments.list.length > 0
            ? careersCms.departments.list
            : t.raw("departments.list");

    return (
        <main className="min-h-screen bg-[#F6F8F6]" style={{ fontFamily: "'Inter', system-ui, sans-serif" }}>
            <SeoJsonLd path="/careers" locale={locale} />

            {/* Hero */}
            <section className="border-b border-[#E1E8E3] bg-gradient-to-b from-white to-[#F6F8F6]">
                <div className="max-w-5xl mx-auto px-6 pt-20 pb-14">
                    <span
                        className="inline-block text-xs tracking-[0.18em] uppercase text-synergy-blue/70 mb-5 font-mono"
                    >
                        {heroTag}
                    </span>
                    <h1
                        className="text-4xl sm:text-5xl leading-[1.1] text-synergy-blue mb-5 max-w-2xl font-bold"
                    >
                        {heroTitle}
                    </h1>
                    <p className="text-synergy-blue/80 text-base sm:text-lg max-w-xl mb-9">
                        {heroSubtitle}
                    </p>
                    <div className="flex flex-wrap items-center gap-3">
                        <a
                            href="#vacancies"
                            className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-synergy-blue text-white text-sm font-semibold hover:bg-synergy-pink transition-colors shadow-sm"
                        >
                            {locale === "hi" ? "रिक्तियां देखें" : "View Open Vacancies"} ({vacancies.length})
                        </a>
                        <a
                            href="#apply"
                            className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-white border border-gray-300 text-synergy-blue text-sm font-semibold hover:bg-gray-50 transition-colors"
                        >
                            {heroApplyNow}
                        </a>
                    </div>
                </div>
            </section>

            <PulseDivider />

            {/* Vacancies Explorer & Interactive Application */}
            <CareersVacanciesSection initialVacancies={vacancies} locale={locale} />

            <PulseDivider />

            {/* Why join us */}
            <section className="max-w-5xl mx-auto px-6 py-14">
                <h2
                    className="text-2xl sm:text-3xl text-synergy-blue mb-8 font-bold"
                >
                    {valuesTitle}
                </h2>
                <div className="grid sm:grid-cols-2 gap-4">
                    {valueItems.map(({ title, description }, index) => {
                        const Icon = valueIcons[index % valueIcons.length];
                        const isOdd = index % 2 !== 0;

                        return (
                            <div
                                key={title}
                                className={`rounded-2xl bg-white border border-[#e2e1e8] p-5 flex gap-4 ${isOdd
                                        ? "border-l-synergy-blue"
                                        : "border-l-synergy-pink"
                                    } border-l-4 shadow-2xs`}
                            >
                                <span
                                    className={`shrink-0 w-11 h-11 rounded-full flex items-center justify-center ${isOdd
                                            ? "bg-synergy-blue/15"
                                            : "bg-synergy-pink/15"
                                        }`}
                                >
                                    <Icon
                                        size={18}
                                        className={
                                            isOdd
                                                ? "text-synergy-blue"
                                                : "text-synergy-pink"
                                        }
                                    />
                                </span>

                                <div>
                                    <h3
                                        className={`text-base font-semibold mb-1 ${isOdd
                                                ? "text-synergy-blue"
                                                : "text-synergy-pink"
                                            }`}
                                    >
                                        {title}
                                    </h3>

                                    <p
                                        className={`text-sm ${isOdd
                                                ? "text-synergy-blue/80"
                                                : "text-synergy-pink/80"
                                            }`}
                                    >
                                        {description}
                                    </p>
                                </div>
                            </div>
                        );
                    })}
                </div>
            </section>

            {/* Departments */}
            <section className="max-w-5xl mx-auto px-6 pb-14">
                <p
                    className="text-xs uppercase tracking-wide text-synergy-blue/85 mb-4 font-mono font-semibold"
                >
                    {departmentsTitle}
                </p>
                <div className="flex flex-wrap gap-2">
                    {departments.map((dept) => (
                        <span
                            key={dept}
                            className="px-4 py-2 rounded-full bg-white border border-[#E1E8E3] text-sm text-[#3A483F] font-medium"
                        >
                            {dept}
                        </span>
                    ))}
                </div>
            </section>

            {/* Footer strip */}
            <footer className="border-t border-[#e2e1e8] py-8 bg-white">
                <div className="max-w-5xl mx-auto px-6 text-xs text-synergy-blue/85 flex flex-col sm:flex-row justify-between gap-2">
                    <span>{t("hospitalName")}</span>
                    <span>{t("footer.location")}</span>
                </div>
            </footer>
        </main>
    )
}

export default CareersPage