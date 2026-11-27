"use client"
import { SupportServicePage } from "@features/services/components/SupportServicePage";
import { useBloodBankData } from "@features/services/data/cms-json/useSupportServicesData";

const BloodBank = () => {
  const bloodBankData = useBloodBankData();

  return (
    <SupportServicePage
      heroImage={bloodBankData.heroImage}
      title={bloodBankData.title}
      description={bloodBankData.description}
      services={bloodBankData.services}
      preparationTips={bloodBankData.preparationTips}
      whyChoose={bloodBankData.whyChoose}
      faqs={bloodBankData.faqs}
      cta={bloodBankData.cta}
    />
  );
};

export default BloodBank;
