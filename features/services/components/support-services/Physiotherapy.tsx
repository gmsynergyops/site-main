"use client"
import { SupportServicePage } from '@features/services/components/SupportServicePage'
import { usePhysiotherapyData } from '@features/services/data/cms-json/useSupportServicesData'

export const Physiotherapy = () => {
  const physiotherapyData = usePhysiotherapyData()

  return (
    <SupportServicePage
      heroImage={physiotherapyData.heroImage}
      title={physiotherapyData.title}
      description={physiotherapyData.description}
      services={physiotherapyData.services}
      preparationTips={physiotherapyData.preparationTips}
      whyChoose={physiotherapyData.whyChoose}
      faqs={physiotherapyData.faqs}
      cta={physiotherapyData.cta}
    />
  )
}
