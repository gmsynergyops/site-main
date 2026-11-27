"use client";

import { useInView, motion } from "framer-motion";
import { useRef, useState, useEffect } from "react";
import { LeaderCard } from "@features/leadership/components/LeaderCard";
import { useLocale } from "next-intl";
import { useLeadersData } from "@features/leadership/data/cms-json/useLeadersData";
import { useSynergyStoryData } from "@features/the-synergy-story/data/cms-json/useSynergyStoryData";

export const OurLeaders = () => {
  const LeaderRef = useRef(null);
  const isInView = useInView(LeaderRef, { once: true, margin: "-50px" });
  const { ourLeaders } = useSynergyStoryData();
  const { items: staticLeaders } = useLeadersData();
  const locale = useLocale();

  const [dynamicLeaders, setDynamicLeaders] = useState<any[] | null>(null);

  useEffect(() => {
    let isMounted = true;
    fetch("/api/leadership")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!isMounted) return;
        if (data?.leaders && Array.isArray(data.leaders) && data.leaders.length > 0) {
          const activeLeaders = data.leaders
            .filter((l: any) => l.isActive !== false)
            .map((l: any) => ({
              name: locale === "hi" ? l.nameHi || l.nameEn : l.nameEn,
              role: locale === "hi" ? l.roleHi || l.roleEn : l.roleEn,
              description:
                locale === "hi"
                  ? l.shortBioHi || l.qualificationHi || l.roleHi
                  : l.shortBioEn || l.qualificationEn || l.roleEn,
              image: l.image || "/fallback-image.webp",
              onReadMore: `/leadership/${l.slug}`,
            }));
          if (activeLeaders.length > 0) {
            setDynamicLeaders(activeLeaders);
          }
        }
      })
      .catch(() => {});

    return () => {
      isMounted = false;
    };
  }, [locale]);

  const Leaders = dynamicLeaders || staticLeaders;

  return (
    <section
      ref={LeaderRef}
      id="Leadership"
      className="w-full px-4 sm:px-6 lg:px-0 py-8 my-8"
    >
      <div className="p-6 sm:p-8 lg:px-0 flex flex-col items-center w-full max-w-6xl mx-auto">
        {/* Heading + Subheading */}
        <div className="w-full space-y-4 mb-8">
          <motion.h2
            initial={{ x: -50, opacity: 0 }}
            animate={isInView ? { x: 0, opacity: 1 } : {}}
            transition={{ duration: 0.6, ease: "easeOut" }}
            className="text-2xl sm:text-3xl font-semibold text-gray-900"
          >
            {ourLeaders.title}
          </motion.h2>

          <div className="space-y-3">
            <motion.p
              initial={{ x: -50, opacity: 0 }}
              animate={isInView ? { x: 0, opacity: 1 } : {}}
              transition={{ duration: 0.6, ease: "easeOut", delay: 0.1 }}
              className="text-sm sm:text-base text-gray-600"
            >
              {ourLeaders.subtitle}
            </motion.p>

            <motion.p
              initial={{ opacity: 0 }}
              animate={isInView ? { opacity: 1 } : {}}
              transition={{ duration: 0.6, ease: "easeOut", delay: 0.2 }}
              className="text-sm sm:text-base text-gray-700"
            >
              {ourLeaders.description}
            </motion.p>
          </div>
        </div>

        {/* Cards Grid */}
        <div className="w-full">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6 w-full">
            {Leaders.map((leader, index) => (
              <motion.div
                key={index}
                initial={{ y: 30, opacity: 0 }}
                animate={isInView ? { y: 0, opacity: 1 } : {}}
                transition={{
                  duration: 0.5,
                  ease: "easeOut",
                  delay: index * 0.08,
                }}
                className="w-full hover:shadow-xs hover:shadow-indigo-50 transition-shadow"
              >
                <LeaderCard
                  image={leader.image || "/fallback-image.webp"}
                  name={leader.name || ourLeaders.defaultName}
                  role={leader.role || ourLeaders.defaultRole}
                  description={leader.description || ourLeaders.defaultDescription}
                  onReadMore={leader.onReadMore}
                />
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};
