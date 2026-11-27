"use client"
import { SupportServicePage } from '@features/services/components/SupportServicePage'
import { usePharmacyData } from '@features/services/data/cms-json/useSupportServicesData'
import React from 'react'

export const Pharmacy = () => {
  const pharmacyData = usePharmacyData()

  return (
    <SupportServicePage
      heroImage={pharmacyData.heroImage}
      title={pharmacyData.title}
      description={pharmacyData.description}
      services={pharmacyData.services}
      preparationTips={pharmacyData.preparationTips}
      whyChoose={pharmacyData.whyChoose}
      faqs={pharmacyData.faqs}
      cta={pharmacyData.cta}
    />
  )
}
