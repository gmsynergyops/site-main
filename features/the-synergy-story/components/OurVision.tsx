"use client";

import { ImageWithFallback } from "@shared/components/ImageWithFallback";
import { useSynergyStoryData } from "@features/the-synergy-story/data/cms-json/useSynergyStoryData";

export const OurVision = () => {
  const { ourVision } = useSynergyStoryData();

  return (
    <section className="w-full md:px-8 py-8 md:py-12" id="Our-Vision">
      <div className="max-w-6xl mx-auto py-6 md:py-8 flex flex-col lg:flex-row-reverse">
        <div className="w-full lg:w-5/12 mb-6 lg:mb-0 lg:ml-8 space-y-8">
          {/* Responsive Image */}
          <div className="relative w-full aspect-video rounded-xl overflow-hidden">
            <ImageWithFallback
              fallbackSrc="/fallback-image.webp"
              src={ourVision.image || "/vision-horizon86tal.webp"}
              alt={ourVision.imageAlt}
              fill
              sizes="(max-width: 1024px) 100vw, 40vw"
              className="object-cover"
            />
          </div>
          <div className="bg-blue-50 p-4 rounded-lg aspect-video outline outline-blue-200">
            <p className="font-medium mb-2">{ourVision.coreValues.title}</p>
            <ul className="grid grid-cols-2 gap-2">
              {ourVision.coreValues.values.map((value: string) => (
                <li key={value} className="flex items-center">
                  <span className="text-primary font-medium">{value}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="w-full lg:w-7/12 space-y-6">
          <h1 className="text-2xl md:text-3xl font-bold text-synergy-blue leading-tight">
            {ourVision.title}
          </h1>

          <div className="space-y-4 text-sm md:text-base text-gray-700">
            {ourVision.paragraphs.map((paragraph: string, index: number) => (
              <p key={index}>{paragraph}</p>
            ))}

            <ul className="list-disc pl-5 space-y-1">
              {ourVision.visionPoints.map((point: string, index: number) => (
                <li key={index}>{point}</li>
              ))}
            </ul>

            <p>{ourVision.conclusion1}</p>
            <p>{ourVision.conclusion2}</p>
          </div>
        </div>
      </div>
    </section>
  );
};
