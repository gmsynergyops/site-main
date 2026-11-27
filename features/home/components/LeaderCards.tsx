"use client";

import React, { useRef, useState, useEffect } from "react";
import { LeaderCard } from "@features/leadership/components/LeaderCard";
import { motion, useInView } from "framer-motion";
import { useLocale } from "next-intl";
import { useHomePageData } from "@features/home/data/cms-json/useHomePageData";
import { useLeadersData } from "@features/leadership/data/cms-json/useLeadersData";

export const LeaderCards = () => {
  const cmsData = useHomePageData();
  const leadersData = useLeadersData();
  const staticLeaders = leadersData.items;
  const leaderRef = useRef(null);
  const isInView = useInView(leaderRef, { once: true, margin: "-100px" });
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
    <div ref={leaderRef} className="max-w-6xl h-full w-full lg:py-16 p-4 space-y-10">
      <motion.h1
        initial={{ x: -100, opacity: 0 }}
        animate={isInView ? { x: 0, opacity: 1 } : {}}
        transition={{ duration: 0.8, ease: "easeOut" }}
        className="text-heading text-center"
      >
        {cmsData.leaders.title}
      </motion.h1>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 w-full">
        {Leaders.map((leader, index) => (
          <motion.div
            key={index}
            initial={{ y: -50, opacity: 0 }}
            animate={isInView ? { y: 0, opacity: 1 } : {}}
            transition={{
              duration: 0.8,
              ease: "easeOut",
              delay: index * 0.2,
            }}
          >
            <LeaderCard
              image={leader.image || "/fallback-image.webp"}
              name={leader.name || "Leader Name"}
              role={leader.role || "Senior Doctor"}
              description={leader.description || "No description provided"}
              onReadMore={leader.onReadMore}
            />
          </motion.div>
        ))}
      </div>
    </div>
  );
};
