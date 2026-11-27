"use client"
import { ImageWithFallback } from "@shared/components/ImageWithFallback"
import FaqAccordion from "@features/home/components/FaqAccordion"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { useGeneralQuestions } from "@features/website/data"
import { SupportServiceProps } from "@shared/types"
import { Link } from '@/i18n/navigation';
import { useTranslations } from "next-intl"

export const SupportServicePage = ({
    heroImage,
    title,
    description,
    services,
    preparationTips,
    whyChoose,
    faqs,
    cta
}: SupportServiceProps) => {
    const generalQuestions = useGeneralQuestions()
    const t = useTranslations('supportService')

    return (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 md:py-14">
            {/* Hero Section */}
            {heroImage && (
                <section className="relative w-full rounded-2xl overflow-hidden mb-12 sm:mb-16 shadow-md border border-neutral-100 max-h-120">
                    <ImageWithFallback
                        fallbackSrc="/fallback-image.webp"
                        src={heroImage}
                        alt={title}
                        width={1200}
                        height={500}
                        priority
                        className="object-cover w-full h-auto aspect-5:3"
                    />
                </section>
            )}

            {/* Title & Description Header */}
            <div className="mb-10 sm:mb-14 text-center max-w-3xl mx-auto space-y-3">
                <h1 className="text-3xl sm:text-4xl md:text-5xl font-display font-bold text-gray-900 tracking-tight">
                    {title}
                </h1>
                {description && (
                    <p className="text-sm sm:text-base md:text-lg text-gray-600 leading-relaxed max-w-2xl mx-auto">
                        {description}
                    </p>
                )}
            </div>

            {/* Services Grid (Key Offerings Cards matching Image 2) */}
            {services && services.length > 0 && (
                <section className="mb-14 sm:mb-16">
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-2 max-w-4xl mx-auto gap-4 sm:gap-6">
                        {services.map((service, index) => (
                            <Card key={index} className="bg-blue-50/60 hover:bg-blue-50/90 border border-blue-100/90 shadow-none hover:shadow-sm transition-all rounded-2xl p-2">
                                <CardHeader className="pb-1.5 pt-3 px-4">
                                    <CardTitle className="flex items-center gap-2.5 text-base sm:text-lg font-bold text-gray-900">
                                        {service.icon && (
                                            <span className="text-blue-600 shrink-0">
                                                <service.icon className="h-4.5 w-4.5" />
                                            </span>
                                        )}
                                        {service.title}
                                    </CardTitle>
                                </CardHeader>
                                <CardContent className="px-4 pb-3 pt-0">
                                    <p className="text-xs sm:text-sm text-gray-600 leading-relaxed">{service.description}</p>
                                </CardContent>
                            </Card>
                        ))}
                    </div>
                </section>
            )}

            {/* Why Choose Us (Light Blue Box with Numbered Badges matching Image 2) */}
            {whyChoose && whyChoose.items && whyChoose.items.length > 0 && (
                <section className="bg-blue-50/60 rounded-3xl p-6 sm:p-10 mb-14 sm:mb-16 border border-blue-100/70">
                    <h2 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-6 sm:mb-8 tracking-tight">
                        {whyChoose.title}
                    </h2>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 sm:gap-8">
                        {whyChoose.items.map((item, index) => (
                            <div key={index} className="space-y-1.5">
                                <h3 className="font-semibold text-base sm:text-lg text-gray-900 flex items-center gap-2.5">
                                    <span className="flex items-center justify-center size-5 sm:size-5.5 rounded-full bg-blue-600 text-white text-[11px] font-bold shrink-0">
                                        {item.badge || index + 1}
                                    </span>
                                    <span>{item.title}</span>
                                </h3>
                                <p className="text-xs sm:text-sm text-gray-600 leading-relaxed pl-7">{item.description}</p>
                            </div>
                        ))}
                    </div>
                </section>
            )}

            {/* Preparation Guidelines (Left) & FAQs (Right) Two-Column Grid */}
            <section className="grid grid-cols-1 md:grid-cols-2 gap-8 md:gap-14 mb-16 items-start">
                {/* Left: Preparation Guidelines */}
                <div className="space-y-4">
                    <h2 className="text-xl sm:text-2xl font-bold text-gray-900 tracking-tight">
                        {t('preparationGuidelines')}
                    </h2>
                    {preparationTips && preparationTips.length > 0 && (
                        <ul className="space-y-2.5">
                            {preparationTips.map((tip, index) => (
                                <li key={index} className="flex items-start text-xs sm:text-sm text-gray-700">
                                    <span className="shrink-0 mr-2.5 text-blue-600 font-bold">•</span>
                                    <span className="leading-relaxed">{tip}</span>
                                </li>
                            ))}
                        </ul>
                    )}
                </div>

                {/* Right: FAQs */}
                <div className="space-y-4">
                    <h2 className="text-xl sm:text-2xl font-bold text-gray-900 tracking-tight">
                        {t('faqs')}
                    </h2>
                    <div className="space-y-3">
                        <FaqAccordion items={faqs && faqs.length > 0 ? faqs : generalQuestions} />
                    </div>
                </div>
            </section>
        
            {/* CTA Section (Matching Bottom of Image 2) */}
            {cta && (
                <section className="text-center py-8 sm:py-10 border-t border-gray-100 mt-6">
                    <h2 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-2 tracking-tight">
                        {cta.title}
                    </h2>
                    {cta.description && (
                        <p className="text-xs sm:text-sm md:text-base text-gray-600 mb-7 max-w-xl mx-auto leading-relaxed">
                            {cta.description}
                        </p>
                    )}
                    <div className="flex flex-wrap justify-center items-center gap-3 sm:gap-4">
                        {(cta.buttons || []).map((btn, index) => {
                            const isOutline = btn.variant === "outline" || index > 0;
                            const buttonEl = (
                                <Button
                                    className={
                                        isOutline
                                            ? "border border-blue-600 text-blue-600 hover:bg-blue-50 font-medium px-5 sm:px-6 py-2 sm:py-2.5 rounded-lg text-xs sm:text-sm h-10 transition-colors shadow-none"
                                            : "bg-blue-600 hover:bg-blue-700 text-white font-medium px-5 sm:px-6 py-2 sm:py-2.5 rounded-lg text-xs sm:text-sm h-10 shadow-xs transition-colors"
                                    }
                                    key={index}
                                    variant={isOutline ? "outline" : "default"}
                                    onClick={btn.onClick}
                                >
                                    {btn.text}
                                </Button>
                            );
                            if (btn.href) {
                                return (
                                    <Link key={index} href={btn.href}>
                                        {buttonEl}
                                    </Link>
                                );
                            }
                            return buttonEl;
                        })}
                    </div>
                </section>
            )}
        </div>
    );
};
