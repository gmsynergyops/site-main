"use client"
import { SupportServicePage } from "@features/services/components/SupportServicePage";
import { useAmbulanceData } from "@features/services/data/cms-json/useSupportServicesData";

const Ambulance = () => {
  const ambulanceData = useAmbulanceData();

  return (
    <SupportServicePage
      heroImage={ambulanceData.heroImage}
      title={ambulanceData.title}
      description={ambulanceData.description}
      services={ambulanceData.services}
      preparationTips={ambulanceData.preparationTips}
      whyChoose={ambulanceData.whyChoose}
      faqs={ambulanceData.faqs}
      cta={ambulanceData.cta}
    />
  );
};

export default Ambulance;
