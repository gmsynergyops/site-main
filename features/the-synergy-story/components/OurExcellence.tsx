"use client";

import React from "react";
import FaqAccordion from "@features/home/components/FaqAccordion";
import { useSynergyStoryData } from "@features/the-synergy-story/data/cms-json/useSynergyStoryData";

export const OurExcellence = () => {
  const { ourExcellence } = useSynergyStoryData();

  return (
    <section className="w-full px-4 sm:px-6 md:p-8 py-8 md:py-12">
      <div className="max-w-6xl mx-auto py-6 sm:py-8">
        <div className="overflow-hidden space-y-4">
          <h2 className="text-2xl sm:text-3xl font-semibold text-gray-900 leading-loose">
            {ourExcellence.title}
          </h2>

          <p className="text-sm sm:text-base text-gray-600">
            {ourExcellence.subtitle}
          </p>

          <p className="text-sm sm:text-base text-gray-600">
            {ourExcellence.description}
          </p>
        </div>

        <div className="mt-6 w-full">
          <FaqAccordion items={ourExcellence.items} />
        </div>
      </div>
    </section>
  );
};
