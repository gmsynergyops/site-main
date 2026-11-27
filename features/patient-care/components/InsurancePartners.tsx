"use client";

import React from 'react';
import { ImageWithFallback } from '@shared/components/ImageWithFallback';
import { useTpaInsuranceData } from '@features/patient-care/data/cms-json/useTpaInsuranceData';

const InsurancePartners = () => {
    const tpa = useTpaInsuranceData();
    const partners = tpa.partnersSection;

    return (
        <section className="py-16 px-4 bg-gray-50">
            <div className="max-w-6xl mx-auto">
                <h2 className="text-3xl font-semibold text-center mb-4 text-gray-800">
                    {partners.title}
                </h2>
                <p className="text-center text-gray-600 mb-12 max-w-2xl mx-auto">
                    {partners.subtitle}
                </p>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {partners.companies.map((company, index) => (
                        <div key={index} className="bg-white p-6 rounded-lg shadow-sm hover:shadow-md transition-shadow flex justify-start items-center w-full gap-x-4">
                            <div className="!max-w-32 overflow-hidden h-full relative object-center flex items-center justify-start ">
                                <ImageWithFallback
                                    fallbackSrc='/fallback-image.webp'
                                    src={company.logo}
                                    width={300}
                                    height={200}
                                    alt={company.name}
                                    loading="lazy"
                                    className='object-contain object-center max-h-[3rem]'
                                />
                            </div>
                            <span className="text-gray-700 font-medium text-sm">{company.name}</span>
                        </div>
                    ))}
                </div>
            </div>
        </section>
    );
};

export default InsurancePartners;
