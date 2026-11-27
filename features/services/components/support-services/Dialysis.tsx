"use client"
import { SupportServicePage } from '@features/services/components/SupportServicePage';
import { dialysisData } from '@features/services/data/cms-json/useSupportServicesData';

export const Dialysis = () => {
    return (
        <SupportServicePage
            heroImage={dialysisData.heroImage}
            title={dialysisData.title}
            description={dialysisData.description}
            services={dialysisData.services}
            preparationTips={dialysisData.preparationTips}
            whyChoose={dialysisData.whyChoose}
            faqs={dialysisData.faqs}
            cta={dialysisData.cta}
        />
    )
};
