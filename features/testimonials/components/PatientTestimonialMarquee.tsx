"use client";

import { cn } from "@shared/lib/utils";
import React, { useState, useEffect } from "react";
import Marquee from "react-fast-marquee";
import { VideoModal } from "@shared/components/VideoModal";
import PatientSpeaksWrittenTestimonialCard from "./PatientSpeaksWrittenTestimonialCard";
import { useLocale } from "next-intl";
import { useTestimonialsData } from "@features/testimonials/data/cms-json/useTestimonialsData";

const PatientTestimonialMarquee = ({ className, ...rest }: { className?: string }) => {
    const testimonialsData = useTestimonialsData();
    const staticTestimonials = testimonialsData.items;
    const locale = useLocale();
    const [dynamicItems, setDynamicItems] = useState<any[] | null>(null);

    useEffect(() => {
        let isMounted = true;
        fetch("/api/admin/testimonials")
            .then((res) => (res.ok ? res.json() : null))
            .then((data) => {
                if (!isMounted) return;
                if (data?.testimonials && Array.isArray(data.testimonials) && data.testimonials.length > 0) {
                    const activeTestimonials = data.testimonials
                        .filter((t: any) => t.isActive !== false)
                        .map((t: any) => ({
                            type: t.type,
                            name: locale === "hi" ? t.patientNameHi || t.patientNameEn : t.patientNameEn,
                            description: locale === "hi" ? t.storyHi || t.storyEn : t.storyEn,
                            image: t.image,
                            videoUrl: t.videoUrl,
                        }));
                    if (activeTestimonials.length > 0) {
                        setDynamicItems(activeTestimonials);
                    }
                }
            })
            .catch(() => {});

        return () => {
            isMounted = false;
        };
    }, [locale]);

    const testimonials = dynamicItems || staticTestimonials;

    return (
        <div className={cn("relative mt-6 overflow-hidden space-y-6", className)} {...rest}>
            <Marquee speed={60} pauseOnHover className="pt-4">
                {testimonials.map((item, index) => (
                    <div key={item.id || index} className="mx-4 flex items-center">
                        {item.type === "written" && (
                            <PatientSpeaksWrittenTestimonialCard testimonial={item as any} />
                        )}
                        {item.type === "video" && (
                            <VideoModal
                                image={item.image}
                                videoUrl={item.videoUrl}
                                className="w-full"
                            />
                        )}
                    </div>
                ))}
            </Marquee>
        </div>
    );
};

export default PatientTestimonialMarquee;
