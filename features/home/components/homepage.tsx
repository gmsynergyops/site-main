"use client";

import dynamic from "next/dynamic";
import { FloatingBarWrapper } from "@features/website/components/FloatingBarWrapper";
import { SpecialitiesSection } from "@features/home/components/SpecialitiesSection";
import { Link } from '@/i18n/navigation';
import HomepageVideo from "./homepage-video";
import { useHomePageData } from "@features/home/data/cms-json/useHomePageData";

// Lazy-load below-the-fold sections to reduce initial JS bundle
const GalleryMarquee = dynamic(
    () => import("@features/home/components/GalleryMarquee").then(mod => mod.GalleryMarquee),
    { ssr: true }
);
const LeaderCards = dynamic(
    () => import("@features/home/components/LeaderCards").then(mod => mod.LeaderCards),
    { ssr: true }
);
const AyushmaanBharatCard = dynamic(
    () => import("@features/home/components/AyushmaanBharatCard"),
    { ssr: true }
);
const TestimonialCards = dynamic(
    () => import("@features/home/components/TestimonialCards").then(mod => mod.TestimonialCards),
    { ssr: true }
);
const NewsSlider = dynamic(
    () => import("@features/home/components/NewsSlider")
);
const PatientTestimonials = dynamic(
    () => import("@features/home/components/PatientTestimonials").then(mod => mod.PatientTestimonials),
    { ssr: true }
);
const FaqAccordion = dynamic(
    () => import("@features/home/components/FaqAccordion"),
    { ssr: true }
);

export const Homepage = () => {
    const cmsData = useHomePageData();

    return (
        <main className="w-full flex flex-col items-center justify-center">
            {/* Hero Section with Video */}
            <section id="banner" className="relative aspect-4/3 lg:aspect-4/2 min-w-full">
                <HomepageVideo video={cmsData.hero.videos} />
                <div className="absolute lg:bottom-5 bottom-20 w-full flex justify-center px-4">
                    <Link
                        href={cmsData.hero.cta.href}
                        className="text-white bg-black px-4 py-2 rounded-lg hover:bg-gray-800 transition text-sm sm:text-base"
                    >
                        {cmsData.hero.cta.label}
                    </Link>
                </div>
                <FloatingBarWrapper isOnHomePage={true} />
            </section>

            {/* Specialties Section */}
            <SpecialitiesSection />

            {/* The Leader Card Grid */}
            <div className="bg-linear-to-b from-fuchsia-100 to-white w-full flex items-center justify-center">
                <LeaderCards />
            </div>

            {/* Ayushmaan Bharat */}
            <div className="max-w-screen w-full text-black lg:p-5 p-2">
                <AyushmaanBharatCard />
            </div>

            {/* Media Gallery */}
            <GalleryMarquee />

            {/* Testimonial Cards / Hospital Highlights */}
            <TestimonialCards />

            {/* News Section */}
            <section className="w-full bg-white px-4 sm:px-8 lg:px-20 py-10">
                <div className="max-w-6xl mx-auto">
                    <NewsSlider heading={cmsData.news?.heading || (cmsData.news as any)?.title} />
                </div>
            </section>

            {/* Patient Speaks */}
            <PatientTestimonials />

            {/* FAQs */}
            <section className="w-full bg-linear-to-t from-white to-slate-100 px-4 sm:px-8 lg:px-20 py-10">
                <div className="max-w-6xl mx-auto space-y-6">
                    <div className="space-y-4 text-center">
                        <h2 className="text-heading text-2xl sm:text-3xl lg:text-4xl">
                            {cmsData.faqs.title}
                        </h2>
                        <p className="text-slate-600 text-sm sm:text-base lg:text-lg">
                            {cmsData.faqs.subtitle}
                        </p>
                    </div>
                    <FaqAccordion items={cmsData.faqs.items} />
                </div>
            </section>
        </main>
    );
};
