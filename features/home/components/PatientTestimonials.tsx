"use client";
import React from "react";
import PatientTestimonialMarquee from "@features/testimonials/components/PatientTestimonialMarquee";
import { useHomePageData } from "@features/home/data/cms-json/useHomePageData";

export const PatientTestimonials = () => {
    const cmsData = useHomePageData();

    return (
        <section className="w-full bg-linear-to-b from-white to-indigo-100 py-10">
            <div className="w-full md:space-y-4 space-y-4">
                <h1 className="text-heading text-2xl sm:text-3xl lg:text-4xl px-4 sm:px-8 lg:px-20 text-center">
                    {cmsData.patientTestimonials.title}
                </h1>

                <PatientTestimonialMarquee />
            </div>
        </section>
    );
};
