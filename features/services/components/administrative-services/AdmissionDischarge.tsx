// pages/AdmissionDischarge.tsx
"use client";

import PageLayout from '@features/website/components/PageLayout';
import { buttonVariants } from '@/components/ui/button';
import { cn } from '@shared/lib/utils';
import { Link } from '@/i18n/navigation';
import { CONTACT_INFO } from '@features/contact/data/contactData';
import { useAdmissionDischargeData } from '@features/services/data/cms-json/useAdministrativeServicesData';

const AdmissionDischarge = () => {
  const data = useAdmissionDischargeData();

  return (
    <PageLayout title={data.title}>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mt-10">
        {data.features.map((feature) => (
          <div
            key={feature.id || feature.title}
            className="bg-white p-6 rounded-xl shadow-lg border border-indigo-100 hover:border-synergy-pink transition-all"
          >
            <div className="text-4xl mb-4 text-synergy-blue">{feature.icon}</div>
            <h3 className="text-xl font-semibold text-indigo-800 mb-2">{feature.title}</h3>
            <p className="text-gray-600">{feature.description}</p>
          </div>
        ))}
      </div>

      <div className="mt-16 bg-linear-to-r from-synergy-pink to-fuchsia-500 p-8 rounded-xl text-white">
        <h2 className="text-2xl font-bold mb-4">{data.support.title}</h2>
        <p className="mb-4">{data.support.description}</p>
        <Link href={`tel:${CONTACT_INFO.phoneNumbers.admissionDesk}`} className={cn("bg-white text-indigo-800 px-6 py-2 rounded-lg font-medium hover:bg-indigo-50 transition-colors", buttonVariants({variant: "default", size:"default"}))}>
          {data.support.button}
        </Link>
      </div>
    </PageLayout>
  );
};

export default AdmissionDischarge;
