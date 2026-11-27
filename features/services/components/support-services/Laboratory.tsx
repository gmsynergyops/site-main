"use client"
import { SupportServicePage } from '@features/services/components/SupportServicePage'
import { laboratoryData } from '@features/services/data/cms-json/useSupportServicesData'

export const Laboratory = () => {
  return (
    <SupportServicePage
    heroImage={laboratoryData.heroImage}
    title={laboratoryData.title}
    description={laboratoryData.description}
    services={laboratoryData.services}
    preparationTips={laboratoryData.preparationTips}
    whyChoose={laboratoryData.whyChoose}
    faqs={laboratoryData.faqs}
    cta={laboratoryData.cta}
  />
  )
}
