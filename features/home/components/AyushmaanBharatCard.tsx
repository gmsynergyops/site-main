"use client";

import React from 'react';
import { FaIdCardAlt, FaHospitalUser, FaCheckCircle } from 'react-icons/fa';
import { ImageWithFallback } from '@shared/components/ImageWithFallback';
import { useHomePageData } from '@features/home/data/cms-json/useHomePageData';

const AyushmaanBharatCard = () => {
    const cmsData = useHomePageData();
    const data = cmsData.ayushmanBharat;

    const pmjaySrc = data.images.pmjay || "/insurance-companies/PMJAY.png";
    const modiSrc = data.images.modi || "/MODI.png";
    const yogiSrc = data.images.yogi || "/Oggy.jpg";
    const cardImgSrc = data.images.cardImage || "/Ayushman-Card.jpg";

    return (
        <section className="py-6 sm:py-10 px-3 sm:px-6 lg:px-8">
            {/* Main Wrapper */}
            <div className="max-w-[1130px] mx-auto bg-white rounded-2xl shadow-[0_4px_24px_rgb(0,0,0,0.06)] border border-slate-200 overflow-hidden">                
                {/* 1. HEADER SECTION (Left: PM-JAY + Modi | Center: Title | Right: Yogi) */}
                <div className="bg-slate-50/80 border-b border-slate-100 p-6 sm:p-8 md:p-10 grid grid-cols-1 md:grid-cols-[auto_1fr_auto] gap-6 sm:gap-8 items-center">
                    
                    {/* Left Logos (PM-JAY & Modi) */}
                    <div className="flex items-center justify-center md:justify-start gap-4 sm:gap-6 order-2 md:order-1">
                        <ImageWithFallback
                            fallbackSrc="/fallback-image.webp"
                            src={pmjaySrc}
                            width={120}
                            height={120}
                            alt="Ayushman Bharat PM-JAY cashless cancer treatment accepted at Synergy Hospital Gorakhpur"
                            className="object-cover object-center rounded-full size-24 sm:size-28 md:size-32 bg-white shadow-md ring-4 ring-white"
                            loading="lazy"
                        />
                        <ImageWithFallback
                            fallbackSrc="/fallback-image.webp"
                            src={modiSrc}
                            width={120}
                            height={120}
                            alt="Ayushman Bharat Yojana health coverage support at Synergy Hospital Purvanchal"
                            className="object-cover object-center rounded-full size-24 sm:size-28 md:size-32 bg-white shadow-md ring-4 ring-white"
                            loading="lazy"
                        />
                    </div>

                    {/* Center Title */}
                    <h1 className="text-xl sm:text-3xl md:text-4xl lg:text-4xl font-extrabold text-center text-synergy-blue order-1 md:order-2 px-4 leading-tight">
                        {data.title}
                    </h1>

                    {/* Right Logo (Yogi) */}
                    <div className="flex items-center justify-center md:justify-end order-3 md:order-3">
                        <ImageWithFallback
                            fallbackSrc="/fallback-image.webp"
                            src={yogiSrc}
                            width={120}
                            height={120}
                            alt="Uttar Pradesh Mukhyamantri Rahat Kosh and Ayushman cashless care at Synergy Hospital Gorakhpur"
                            className="object-cover object-center rounded-full size-24 sm:size-28 md:size-32 bg-white shadow-md ring-4 ring-white"
                            loading="lazy"
                        />
                    </div>
                </div>

                {/* 2. MIDDLE SECTION (Left: Image | Right: Benefits Cards) */}
                <div className="p-6 sm:p-8 md:p-10 grid grid-cols-1 lg:grid-cols-2 gap-8 md:gap-12 items-start bg-white">
                    
                    {/* Left: Ayushmaan Card Image */}
                    <div className="flex justify-center lg:justify-start w-full">
                        <div className="bg-slate-50 rounded-2xl p-4 sm:p-6 border border-slate-100 shadow-inner w-full flex justify-center">
                            <ImageWithFallback
                                fallbackSrc="/fallback-image.webp"
                                src={cardImgSrc}
                                width={600}
                                height={400}
                                alt="Ayushman Bharat cashless card accepted for cancer surgery, chemotherapy and ICU at Synergy Hospital Gorakhpur"
                                className="object-cover object-center w-full max-w-125 rounded-xl shadow-md hover:scale-[1.02] transition-transform duration-300"
                                loading="lazy"
                            />
                        </div>
                    </div>
                    
                    {/* Right: Benefits Section */}
                    <div className="space-y-6 w-full">
                        <h2 className="text-xl sm:text-2xl md:text-2xl font-bold flex items-center justify-center lg:justify-start gap-3 text-synergy-blue mb-6">
                            <FaIdCardAlt className="text-synergy-blue text-2xl md:text-2xl" />
                            <span>{(data.benefits as any)?.title || "Ayushmaan Bharat Card Benefits"}</span>
                        </h2>
                        
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2 gap-4 sm:gap-6">
                            {/* Card 1 */}
                            <div className="bg-white border border-slate-200 hover:border-synergy-blue/40 shadow-sm hover:shadow-md transition-all p-5 md:p-6 rounded-xl group">
                                <div className="flex items-center gap-3 mb-3">
                                    <FaCheckCircle className="text-green-500 text-xl shrink-0" />
                                    <h3 className="text-lg md:text-xl font-bold text-slate-800 group-hover:text-synergy-blue transition-colors">
                                        {data.benefits.whatIs.title}
                                    </h3>
                                </div>
                                <p className="text-slate-600 text-sm md:text-base leading-relaxed">
                                    {data.benefits.whatIs.description}
                                </p>
                            </div>

                            {/* Card 2 */}
                            <div className="bg-white border border-slate-200 hover:border-synergy-blue/40 shadow-sm hover:shadow-md transition-all p-5 md:p-6 rounded-xl group">
                                <div className="flex items-center gap-3 mb-3">
                                    <FaCheckCircle className="text-green-500 text-xl shrink-0" />
                                    <h3 className="text-lg md:text-xl font-bold text-slate-800 group-hover:text-synergy-blue transition-colors">
                                        {data.benefits.availing.title}
                                    </h3>
                                </div>
                                <p className="text-slate-600 text-sm md:text-base leading-relaxed">
                                    {data.benefits.availing.description}
                                </p>
                            </div>
                        </div>
                    </div>
                </div>

                {/* 3. FULL WIDTH TEXT PARAGRAPH */}
                <div className="px-5 sm:px-5 md:px-5 pb-4 pt-4 bg-white">
                    <p className="text-base text-sm sm:text-sm md:text-md text-slate-600 text-justify font-medium">
                        {data.description}
                    </p>
                </div>

                {/* 4. FULL WIDTH CTA BANNER (No Button) */}
                <div className="bg-linear-to-r from-synergy-blue via-blue-800 to-blue-900 text-white p-5 sm:p-10 md:p-12 w-full flex flex-col md:flex-row items-center justify-center text-center md:text-left gap-6 md:gap-8">
                    <div className="bg-white/10 p-4 md:p-5 rounded-full backdrop-blur-sm shadow-inner shrink-0">
                        <FaHospitalUser className="text-4xl md:text-4xl text-white" />
                    </div>
                    <div>
                        <h3 className="text-2xl sm:text-2xl md:text-2xl font-bold mb-2 tracking-wide">
                            {data.getCovered.title}
                        </h3>
                        <p className="text-blue-100 text-base sm:text-lg md:text-xl max-w-3xl leading-relaxed">
                            {data.getCovered.description}
                        </p>
                    </div>
                </div>

            </div>
        </section>
    );
};

export default AyushmaanBharatCard;
