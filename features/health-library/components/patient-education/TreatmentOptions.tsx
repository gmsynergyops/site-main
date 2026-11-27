'use client';

import React from 'react';
import { ImageWithFallback } from '@shared/components/ImageWithFallback';
import { Card, CardContent } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import {
  Syringe,
} from 'lucide-react';
import { useTreatmentOptionsData } from '@features/health-library/data/cms-json/usePatientEducationData';
import { PatientEducationIcon } from './PatientEducationIcon';

/** Legacy look preserved: per-icon default when no DB color is stored. */
const DEFAULT_COLORS: Record<string, string> = {
  Landmark: 'text-sky-600',
  Radiation: 'text-amber-600',
  Syringe: 'text-red-600',
  FlaskConical: 'text-indigo-600',
  HeartPulse: 'text-green-600',
  Pill: 'text-pink-500',
};

export const TreatmentOptions = () => {
  const data = useTreatmentOptionsData();

  return (
    <div className="flex flex-col min-h-screen">
      {/* Hero Section */}
      <section className="relative w-full aspect-[3/1]">
        <ImageWithFallback
          fallbackSrc="/fallback-image.webp"
          src={data.hero.banner}
          alt={data.hero.title}
          fill
          priority
          className="object-cover"
        />
      </section>

      <main className="px-6 py-16 max-w-6xl mx-auto space-y-16">
        {/* Intro */}
        <section className="space-y-6 text-center">
          <h2 className="text-3xl font-semibold">{data.intro.title}</h2>
          <p className="text-gray-700 max-w-3xl mx-auto text-lg">
            {data.intro.description}
          </p>
        </section>

        <Separator />

        {/* Treatment Options */}
        <section className="space-y-8">
          <h3 className="text-2xl font-semibold text-center">{data.treatmentsSection.title}</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
            {data.treatmentsSection.treatments.map((treatment, index) => (
              <Card
                key={index}
                className="hover:shadow-xl transition-shadow border border-muted rounded-xl bg-gray-100 py-0"
              >
                <CardContent className="p-6 space-y-4">
                  <div className="flex gap-4 items-center">
                    <div className="w-10 h-10 rounded-full bg-muted flex items-center justify-center">
                      <PatientEducationIcon
                        item={treatment}
                        fallbackIcon={Syringe}
                        fallbackColor={
                          (treatment.iconKey && DEFAULT_COLORS[treatment.iconKey]) ||
                          'text-red-600'
                        }
                      />
                    </div>
                    <h4 className="text-lg font-semibold">{treatment.title}</h4>
                  </div>
                  <p className="text-sm text-gray-700">{treatment.description}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </section>
      </main>
    </div>
  );
};
