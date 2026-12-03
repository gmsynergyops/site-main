import { cn } from "@shared/lib/utils";
import type { Metadata } from "next";
import { NextIntlClientProvider } from "next-intl";
import { getMessages, setRequestLocale } from "next-intl/server";
import "../globals.css";
import { Kantumruy_Pro } from 'next/font/google';
import UnderMaintenance from "@shared/components/scenes/UnderMaintenance";
import { routing } from "@/i18n/routing";
import { getSiteUrl } from "@features/seo/lib/get-seo";
import Script from "next/script";

const rawGaId = (process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID || "G-3D5Y5SW6DJ").trim();
const GA_MEASUREMENT_ID = /^G-[A-Z0-9]+$/i.test(rawGaId) ? rawGaId : "";

// Rely on on-demand revalidatePath() from admin edits; 24h fallback avoids unnecessary 60s ISR churn.
export const revalidate = 86400;

export function generateStaticParams() {
    return routing.locales.map((locale) => ({ locale }));
}

const kantumruy = Kantumruy_Pro({
    subsets: ['latin'],
    display: 'swap',
    variable: '--font-nunito',
});

export const metadata: Metadata = {
    metadataBase: new URL(getSiteUrl()),
    title: {
        default: "Synergy Super Speciality Hospital & Cancer Institute | Gorakhpur",
        template: "%s | Synergy Hospital Gorakhpur",
    },
    description: "Best cancer hospital and super-speciality medical centre in Gorakhpur serving Purvanchal, UP, Siwan, Bettiah, Ayodhya, and Delhi NCR.",
};

// RootLayout now accepts 'children' and 'params'
export default async function RootLayout({
    children,
    params,
}: {
    children: React.ReactNode;
    params: Promise<{ locale: string }>;
}) {
    // Ensure that the incoming `locale` is valid
    const { locale } = await params;
    // Setting the locale for Next-Intl
    setRequestLocale(locale);
    const messages = await getMessages();
    const siteState = process.env.SITE_STATE;
    return (
        <html lang={locale} data-scroll-behavior="smooth">
            <body
                className={cn(kantumruy.variable, "[--font-nunito-sans:var(--font-nunito)]", "m-0 p-0 box-border")}
                suppressContentEditableWarning suppressHydrationWarning
            >
                <NextIntlClientProvider messages={messages}>
                    {
                        siteState === "maintenance" ?
                            <UnderMaintenance />
                            :
                            <>
                                {children}
                            </>
                    }
                </NextIntlClientProvider>
                {siteState !== "maintenance" && GA_MEASUREMENT_ID && (
                    <>
                        <Script
                            src={`https://www.googletagmanager.com/gtag/js?id=${GA_MEASUREMENT_ID}`}
                            strategy="afterInteractive"
                        />
                        <Script id="google-analytics" strategy="afterInteractive">
                            {`
                                window.dataLayer = window.dataLayer || [];
                                function gtag(){dataLayer.push(arguments);}
                                gtag('js', new Date());
                                gtag('config', '${GA_MEASUREMENT_ID}');
                            `}
                        </Script>
                    </>
                )}
            </body>
        </html>
    );
}
