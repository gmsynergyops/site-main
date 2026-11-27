"use client"
import { SupportServicePage } from "@features/services/components/SupportServicePage"
import { diagnosticImagingData } from "@features/services/data/cms-json/useSupportServicesData"

export function DiagnosticImaging() {

    return (
        <SupportServicePage
        heroImage={diagnosticImagingData.heroImage}
        title={diagnosticImagingData.title}
        description={diagnosticImagingData.description}
        services={diagnosticImagingData.services}
        preparationTips={diagnosticImagingData.preparationTips}
        whyChoose={diagnosticImagingData.whyChoose}
        faqs={diagnosticImagingData.faqs}
        cta={diagnosticImagingData.cta}
      />
    )
}
