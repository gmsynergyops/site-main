"use client";

import FaqAccordion from '@features/home/components/FaqAccordion';
import React from 'react';
import { useFaqsData } from '@features/health-library/data/cms-json/useFaqsData';

export const Faqs = () => {
    const data = useFaqsData();

    return (
        <main className='bg-indigo-50 py-20 -mt-24 flex items-center justify-center flex-col'>
            {/* General FAQs */}
            <section
                id='general'
                className="max-w-7xl w-full my-12 px-2 md:px-6 lg:px-24 py-4"
            >
                <div className='lg:p-8 md:px-4 px-2 py-5 rounded-2xl bg-white space-y-12'>
                    <div className='container mx-auto'>
                        <h2 className='text-heading'>{data.general.title}</h2>
                        <div className="space-y-4">
                            <p className='text-base md:text-sm text-gray-700 leading-relaxed'>
                                {data.general.p1}
                            </p>
                            <p className='text-base sm:text-sm md:text-base lg:text-base text-left'>
                                {data.general.p2}
                            </p>
                        </div>
                    </div>
                    <div className='flex items-center justify-start w-full'>
                        <FaqAccordion items={data.general.questions} />
                    </div>
                </div>
            </section>

            {/* Before You Visit */}
            <section
                className='max-w-7xl w-full my-12 bg-indigo-50 px-2 md:px-6 lg:px-24 py-4'
                id='before-visit'
            >
                <div className='lg:p-8 md:px-4 px-2 py-5 rounded-2xl bg-white space-y-12'>
                    <div className='container mx-auto'>
                        <h2 className='text-heading'>{data.beforeVisit.title}</h2>
                        <div className="space-y-4">
                            <p className='text-base md:text-sm text-gray-700 leading-relaxed'>
                                {data.beforeVisit.p1}
                            </p>
                            <p className='text-base sm:text-sm md:text-base lg:text-base text-left'>
                                {data.beforeVisit.p2}
                            </p>
                        </div>
                    </div>
                    <div className='flex items-center justify-start w-full'>
                        <FaqAccordion items={data.beforeVisit.questions}/>
                    </div>
                </div>
            </section>

            {/* During Treatment */}
            <section
                className='max-w-7xl w-full my-12 bg-indigo-50 px-2 md:px-6 lg:px-24 py-4'
                id='during-treatment'
            >
                <div className='lg:p-8 md:px-4 px-2 py-5 rounded-2xl bg-white space-y-12'>
                    <div className='container mx-auto'>
                        <h2 className='text-heading'>{data.duringTreatment.title}</h2>
                        <div className="space-y-4">
                            <p className='text-base md:text-sm text-gray-700 leading-relaxed'>
                                {data.duringTreatment.p1}
                            </p>
                            <p className='text-base sm:text-sm md:text-base lg:text-base text-left'>
                                {data.duringTreatment.p2}
                            </p>
                        </div>
                    </div>
                    <div className='flex items-center justify-start w-full'>
                        <FaqAccordion items={data.duringTreatment.questions}/>
                    </div>
                </div>
            </section>

            {/* After Treatment */}
            <section
                className='max-w-7xl w-full my-12 bg-indigo-50 px-2 md:px-6 lg:px-24 py-4'
                id='after-treatment'
            >
                <div className='lg:p-8 md:px-4 px-2 py-5 rounded-2xl bg-white space-y-12'>
                    <div className='container mx-auto'>
                        <h2 className='text-heading'>{data.afterTreatment.title}</h2>
                        <div className="space-y-4">
                            <p className='text-base md:text-sm text-gray-700 leading-relaxed'>
                                {data.afterTreatment.p1}
                            </p>
                            <p className='text-base sm:text-sm md:text-base lg:text-base text-left'>
                                {data.afterTreatment.p2}
                            </p>
                        </div>
                    </div>
                    <div className='flex items-center justify-start w-full'>
                        <FaqAccordion items={data.afterTreatment.questions} />
                    </div>
                </div>
            </section>
        </main>
    );
};

export default Faqs;
