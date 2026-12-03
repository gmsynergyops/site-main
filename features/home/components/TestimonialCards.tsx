"use client";
import React from "react";
import TestimonialCard from "@features/home/components/TestimonialCard";
import { useHomePageData } from "@features/home/data/cms-json/useHomePageData";

export const TestimonialCards = () => {
    const cmsData = useHomePageData();
    const data = cmsData.hospitalHighlights;

    return (
        <section className="w-full bg-linear-to-b from-transparent via-[#dceaff30] to-white px-4 sm:px-8 lg:px-20 py-10 flex items-center justify-center">
            <div className="max-w-6xl w-full space-y-10">
                <div className="space-y-4 text-center">
                    <h1 className="text-heading text-2xl sm:text-3xl lg:text-4xl">
                        {data.title}
                    </h1>
                    <p className="font-sans text-sm sm:text-base lg:text-lg text-slate-700">
                        {data.description}
                    </p>
                </div>

                <div className="grid grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6 justify-center">
                    {data.items.map((item, index) => (
                        <div key={item.id || index}>
                            <TestimonialCard
                                titleNumber={item.number}
                                titleText={item.title}
                                description={item.description}
                                imgSrc={item.icon}
                                imgAlt={item.title}
                            />
                        </div>
                    ))}
                </div>
            </div>
        </section>
    );
};
