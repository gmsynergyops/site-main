import { cn } from "@shared/lib/utils";
import type { Metadata } from "next";
import { NextIntlClientProvider } from "next-intl";
import { getMessages, setRequestLocale } from "next-intl/server";
import "../globals.css";
import { Kantumruy_Pro } from 'next/font/google';
import UnderMaintenance from "@shared/components/scenes/UnderMaintenance";
import { routing } from "@/i18n/routing";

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
    metadataBase: new URL(process.env.NEXT_PUBLIC_APP_URL || "https://synergyhospital.co.in"),
    title: {
        default: "Synergy Super Speciality Hospital",
        template: "%s | Synergy Super Speciality Hospital",
    },
    description: "Gorakhpur's leading super speciality & cancer hospital offering advanced, affordable care.",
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
            </body>
        </html>
    );
}
