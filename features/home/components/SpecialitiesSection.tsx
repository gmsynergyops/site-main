"use client";
import SliderWithTriggers from "./SliderWithTriggers";
import { useHomePageData } from "@features/home/data/cms-json/useHomePageData";

export const SpecialitiesSection = () => {
    const cmsData = useHomePageData();
    const specialties = cmsData?.specialties;

    return (
        <section
            id="specialties"
            className=" max-w-screen w-full bg-linear-to-b from-transparent via-[#dceaff30] to-fuchsia-100 px-1 sm:px-8 lg:px-20 py-10 flex items-center justify-center flex-col"
        >
            <div className=" w-screen max-w-6xl! space-y-4 md:px-10 flex flex-col items-center justify-center ">
                <div className="space-y-4 overflow-hidden w-full">
                    <h1 className="text-heading text-2xl sm:text-3xl lg:text-4xl text-center leading-relaxed ">
                        {specialties?.title}
                    </h1>
                    <p className="font-sans text-sm sm:text-base lg:text-lg text-neutral-700 text-center leading-8">
                        {specialties?.description}
                    </p>
                </div>

                <div className="max-w-6xl w-full mx-auto flex items-center justify-center">
                    <SliderWithTriggers />
                </div>
            </div>
        </section>
    );
};
