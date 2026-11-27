"use client";

import React, { useRef } from "react";
import { useInView, motion } from "framer-motion";
import { useSynergyStoryData } from "@features/the-synergy-story/data/cms-json/useSynergyStoryData";
import { Clock, Calendar, Quote } from "lucide-react";

const CARD_COLOR_STYLES: Record<string, { border: string; iconBg: string; glow: string }> = {
  blue: {
    border: "hover:border-blue-300",
    iconBg: "bg-blue-50 text-blue-700 border-blue-100",
    glow: "hover:shadow-blue-500/10",
  },
  green: {
    border: "hover:border-emerald-300",
    iconBg: "bg-emerald-50 text-emerald-700 border-emerald-100",
    glow: "hover:shadow-emerald-500/10",
  },
  purple: {
    border: "hover:border-purple-300",
    iconBg: "bg-purple-50 text-purple-700 border-purple-100",
    glow: "hover:shadow-purple-500/10",
  },
  amber: {
    border: "hover:border-amber-300",
    iconBg: "bg-amber-50 text-amber-700 border-amber-100",
    glow: "hover:shadow-amber-500/10",
  },
  rose: {
    border: "hover:border-rose-300",
    iconBg: "bg-rose-50 text-rose-700 border-rose-100",
    glow: "hover:shadow-rose-500/10",
  },
  cyan: {
    border: "hover:border-cyan-300",
    iconBg: "bg-cyan-50 text-cyan-700 border-cyan-100",
    glow: "hover:shadow-cyan-500/10",
  },
};

export const RestSections = () => {
  const awardsRef = useRef(null);
  const achievementsRef = useRef(null);
  const dayAtSynergyRef = useRef(null);
  const dailyVisionRef = useRef(null);

  const isAwardsInView = useInView(awardsRef, { once: true, margin: "-50px" });
  const isAchievementsInView = useInView(achievementsRef, { once: true, margin: "-50px" });
  const isDayAtSynergyInView = useInView(dayAtSynergyRef, { once: true, margin: "-50px" });
  const isDailyVisionInView = useInView(dailyVisionRef, { once: true, margin: "-50px" });

  const { restSections } = useSynergyStoryData();
  const qualityAccolades = restSections.accolades.items;
  const synergyTimeline = restSections.timeline.items;
  const centreOfExcellence = restSections.centreOfExcellence.items;
  const futureVision = restSections.futureVision.description;
  const { schedule: dailySchedule, cards } = restSections.dayAtSynergy;

  return (
    <div className="space-y-8 md:space-y-12">
      {/* Quality & Accolades Section */}
      <section
        ref={awardsRef}
        id="Awards-and-Accolades"
        className="w-full px-4 py-12 sm:px-6 lg:px-8 lg:py-16"
      >
        <div className="mx-auto max-w-7xl">
          {/* Heading */}
          <motion.div
            initial={{ x: -40, opacity: 0 }}
            animate={isAwardsInView ? { x: 0, opacity: 1 } : {}}
            transition={{
              duration: 0.6,
              ease: "easeOut",
            }}
            className="mb-10"
          >
            <p className="mb-3 text-xs font-bold uppercase tracking-[0.2em] text-[#29498f]">
              {restSections.accolades.badge}
            </p>

            <h2 className="text-3xl font-bold tracking-tight text-gray-900 sm:text-4xl">
              {restSections.accolades.title}
            </h2>

            <p className="mt-4 max-w-3xl text-sm leading-7 text-gray-600 sm:text-base">
              {restSections.accolades.description}
            </p>
          </motion.div>

          {/* Accolades */}
          <div className="grid gap-5 md:grid-cols-2">
            {qualityAccolades.map((accolade, index) => (
              <motion.div
                key={accolade.title}
                initial={{
                  y: 30,
                  opacity: 0,
                }}
                animate={
                  isAwardsInView
                    ? {
                        y: 0,
                        opacity: 1,
                      }
                    : {}
                }
                transition={{
                  delay: index * 0.12,
                  duration: 0.5,
                }}
                className="group relative overflow-hidden rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-lg sm:p-8"
              >
                {/* Accent */}
                <div className="absolute left-0 top-0 h-full w-1 bg-[#29498f]" />

                <div className="flex flex-col gap-5 sm:flex-row sm:items-start">
                  {/* Date */}
                  <div className="shrink-0">
                    <span className="inline-flex rounded-full bg-[#eef3fb] px-3 py-1.5 text-xs font-bold text-[#29498f]">
                      {accolade.date || (accolade as any).year}
                    </span>
                  </div>

                  {/* Content */}
                  <div>
                    <h3 className="text-xl font-bold text-gray-900">
                      {accolade.title}
                    </h3>

                    <p className="mt-3 text-sm leading-7 text-gray-600">
                      {accolade.description}
                    </p>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Achievements and Milestones Section */}
      <section
        ref={achievementsRef}
        id="Achievements-and-Milestones"
        className="w-full px-4 py-16 sm:px-6 lg:px-8 lg:py-24"
      >
        <div className="mx-auto max-w-7xl">
          {/* Heading */}
          <motion.div
            initial={{
              y: 30,
              opacity: 0,
            }}
            animate={
              isAchievementsInView
                ? {
                    y: 0,
                    opacity: 1,
                  }
                : {}
            }
            transition={{
              duration: 0.6,
            }}
            className="mx-auto max-w-3xl text-center"
          >
            <p className="mb-3 text-xs font-bold uppercase tracking-[0.2em] text-[#29498f]">
              {restSections.timeline.badge}
            </p>

            <h2 className="text-3xl font-bold tracking-tight text-gray-900 sm:text-4xl lg:text-5xl">
              {restSections.timeline.title}
            </h2>

            <p className="mt-5 text-sm leading-7 text-gray-600 sm:text-base">
              {restSections.timeline.description}
            </p>
          </motion.div>

          {/* Timeline */}
          <div className="relative mt-16">
            {/* Vertical line */}
            <div className="absolute bottom-0 left-4.25 top-0 hidden w-px bg-slate-200 md:left-1/2 md:block md:-translate-x-1/2" />

            <div className="space-y-10 md:space-y-14">
              {synergyTimeline.map((item, index) => {
                const isLeft = index % 2 === 0;

                return (
                  <motion.div
                    key={`${item.date}-${item.title}`}
                    initial={{
                      opacity: 0,
                      y: 35,
                    }}
                    animate={
                      isAchievementsInView
                        ? {
                            opacity: 1,
                            y: 0,
                          }
                        : {}
                    }
                    transition={{
                      duration: 0.55,
                      delay: index * 0.08,
                    }}
                    className="relative md:grid md:grid-cols-2 md:gap-16"
                  >
                    {/* Mobile / Desktop dot */}
                    <div className="absolute left-0 top-7 z-10 flex h-9 w-9 items-center justify-center rounded-full border-4 border-white bg-[#29498f] shadow-md md:left-1/2 md:-translate-x-1/2">
                      <div className="h-2 w-2 rounded-full bg-white" />
                    </div>

                    {/* Empty side */}
                    <div
                      className={`hidden md:block ${
                        isLeft ? "order-2" : "order-1"
                      }`}
                    />

                    {/* Card */}
                    <div
                      className={`pl-14 md:pl-0 ${
                        isLeft ? "md:order-1" : "md:order-2"
                      }`}
                    >
                      <div
                        className={`group relative overflow-hidden rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-xl sm:p-8 ${
                          isLeft ? "md:text-right" : "md:text-left"
                        }`}
                      >
                        {/* Date */}
                        <div
                          className={`flex ${
                            isLeft ? "md:justify-end" : "md:justify-start"
                          }`}
                        >
                          <span className="inline-flex rounded-full bg-[#eef3fb] px-3 py-1.5 text-xs font-bold uppercase tracking-wide text-[#29498f]">
                            {item.date || (item as any).year}
                          </span>
                        </div>

                        {/* Title */}
                        <h3 className="mt-4 text-xl font-bold text-gray-900 sm:text-2xl">
                          {item.title}
                        </h3>

                        {/* Description */}
                        <p className="mt-3 text-sm leading-7 text-gray-600">
                          {item.description}
                        </p>

                        {/* Bullet Points */}
                        {item.points && item.points.length > 0 && (
                          <div
                            className={`mt-5 space-y-2 ${
                              isLeft ? "md:text-right" : "md:text-left"
                            }`}
                          >
                            {item.points.map((point) => (
                              <div
                                key={point}
                                className={`flex items-start gap-2 ${
                                  isLeft ? "md:flex-row-reverse" : ""
                                }`}
                              >
                                <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#29498f]" />

                                <span className="text-sm leading-6 text-gray-600">
                                  {point}
                                </span>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          </div>

          {/* Centre of Excellence */}
          <motion.div
            initial={{
              opacity: 0,
              y: 30,
            }}
            animate={
              isAchievementsInView
                ? {
                    opacity: 1,
                    y: 0,
                  }
                : {}
            }
            transition={{
              delay: 0.7,
              duration: 0.6,
            }}
            className="mt-20 overflow-hidden rounded-3xl bg-[#173b78] text-white"
          >
            <div className="grid lg:grid-cols-[0.8fr_1.2fr]">
              {/* Intro */}
              <div className="relative overflow-hidden p-7 sm:p-10 lg:p-12">
                <div className="absolute -right-24 -top-24 h-64 w-64 rounded-full bg-white/5" />
                <div className="absolute -bottom-24 -left-20 h-64 w-64 rounded-full bg-white/5" />

                <div className="relative">
                  <p className="text-xs font-bold uppercase tracking-[0.2em] text-blue-200">
                    {restSections.centreOfExcellence.badge}
                  </p>

                  <h3 className="mt-4 text-3xl font-bold leading-tight sm:text-4xl whitespace-pre-line">
                    {restSections.centreOfExcellence.title}
                  </h3>

                  <p className="mt-6 text-sm leading-7 text-blue-100/80">
                    {restSections.centreOfExcellence.description}
                  </p>
                </div>
              </div>

              {/* Highlights */}
              <div className="bg-white p-7 text-gray-900 sm:p-10 lg:p-12">
                <div className="grid gap-x-8 gap-y-4 sm:grid-cols-2">
                  {centreOfExcellence.map((item) => (
                    <div key={item} className="flex items-start gap-3">
                      <span className="mt-1 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#eef3fb] text-[#29498f]">
                        <span className="h-1.5 w-1.5 rounded-full bg-[#29498f]" />
                      </span>

                      <span className="text-sm leading-6 text-gray-600">
                        {item}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </motion.div>

          {/* Future Vision */}
          <motion.div
            initial={{
              opacity: 0,
              y: 30,
            }}
            animate={
              isAchievementsInView
                ? {
                    opacity: 1,
                    y: 0,
                  }
                : {}
            }
            transition={{
              delay: 0.85,
              duration: 0.6,
            }}
            className="mt-8 rounded-2xl border border-[#dce5f4] bg-[#f7f9fc] p-7 sm:p-10"
          >
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#29498f]">
              {restSections.futureVision.badge}
            </p>

            <p className="mt-4 max-w-5xl text-sm leading-7 text-gray-600 sm:text-base">
              {futureVision}
            </p>
          </motion.div>
        </div>
      </section>

      {/* A Day at Synergy Section */}
      <section
        ref={dayAtSynergyRef}
        id="A-Day-at-Synergy"
        className="w-full px-4 sm:px-6 lg:px-8 py-10 md:py-16"
      >
        <div className="mx-auto max-w-7xl space-y-10">
          {/* Header */}
          <div>
            <div className="flex items-center gap-2 mb-3">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-widest bg-blue-50 text-[#173b78] border border-blue-200/60 shadow-2xs">
                <Clock className="w-3.5 h-3.5 text-blue-600" />
                24×7 Hospital Operations
              </span>
            </div>

            <motion.h2
              initial={{ x: -40, opacity: 0 }}
              animate={isDayAtSynergyInView ? { x: 0, opacity: 1 } : {}}
              transition={{ duration: 0.5, ease: "easeOut" }}
              className="text-3xl sm:text-4xl font-bold tracking-tight text-gray-900"
            >
              {restSections.dayAtSynergy.title}
            </motion.h2>

            {restSections.dayAtSynergy.description && (
              <p className="mt-3 text-base sm:text-lg text-gray-600 leading-relaxed max-w-3xl">
                {restSections.dayAtSynergy.description}
              </p>
            )}
          </div>

          {/* Highlight Cards Grid */}
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {cards.map((item, index) => {
              const style = CARD_COLOR_STYLES[item.color] || CARD_COLOR_STYLES.blue;
              return (
                <motion.div
                  key={index}
                  initial={{ scale: 0.95, opacity: 0 }}
                  animate={isDayAtSynergyInView ? { scale: 1, opacity: 1 } : {}}
                  transition={{ delay: 0.1 * (index + 1), duration: 0.4 }}
                  className={`group relative overflow-hidden rounded-2xl bg-white p-6 border border-slate-200/80 ${style.border} ${style.glow} shadow-xs hover:shadow-md hover:-translate-y-1 transition-all duration-300`}
                >
                  <div
                    className={`w-12 h-12 rounded-xl flex items-center justify-center text-2xl mb-4 border ${style.iconBg} group-hover:scale-105 transition-transform shadow-2xs`}
                  >
                    {item.icon}
                  </div>
                  <h3 className="text-lg font-bold text-gray-900 mb-1.5 tracking-tight">
                    {item.title}
                  </h3>
                  <p className="text-sm text-gray-600 leading-relaxed">{item.description}</p>
                </motion.div>
              );
            })}
          </div>

          {/* Daily Schedule Timeline */}
          <div ref={dailyVisionRef} className="pt-6 space-y-6">
            <div className="flex items-center gap-2.5">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-100 text-[#173b78]">
                <Calendar className="w-4 h-4" />
              </span>
              <h3 className="text-xl sm:text-2xl font-bold text-gray-900 tracking-tight">
                {restSections.dayAtSynergy.subtitle}
              </h3>
            </div>

            <div className="relative">
              {/* Gradient Track Line: mathematically centered behind the 32px (w-8) node markers */}
              <div className="absolute left-4 -translate-x-1/2 top-5 bottom-5 w-0.5 bg-gradient-to-b from-[#173b78] via-blue-300 to-slate-200 pointer-events-none" />

              <div className="space-y-4">
                {dailySchedule.map((item, index) => (
                  <motion.div
                    key={index}
                    initial={{ y: 20, opacity: 0 }}
                    animate={isDailyVisionInView ? { y: 0, opacity: 1 } : {}}
                    transition={{ delay: index * 0.08, duration: 0.4 }}
                    className="relative flex items-start gap-4 sm:gap-6"
                  >
                    {/* Node Marker */}
                    <div className="relative z-10 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white border-2 border-[#173b78] shadow-xs mt-1">
                      <span className="h-2.5 w-2.5 rounded-full bg-[#173b78]" />
                    </div>

                    {/* Schedule Card */}
                    <div className="flex-1 rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs hover:border-blue-300 hover:shadow-sm transition-all">
                      <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md text-xs font-mono font-bold bg-blue-50 text-blue-700 border border-blue-100 mb-2">
                        <Clock className="w-3 h-3 text-blue-600" />
                        {item.time}
                      </div>
                      <h4 className="text-base font-bold text-gray-900 mb-1">
                        {item.activity}
                      </h4>
                      <p className="text-sm text-gray-600 leading-relaxed">
                        {item.description}
                      </p>
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>

            {/* Summary Ethos Statement */}
            {restSections.dayAtSynergy.summary && (
              <motion.div
                initial={{ opacity: 0, y: 15 }}
                animate={isDailyVisionInView ? { opacity: 1, y: 0 } : {}}
                transition={{ delay: 0.5, duration: 0.5 }}
                className="mt-10 rounded-2xl border border-blue-200/70 bg-gradient-to-r from-blue-50/60 via-slate-50 to-blue-50/60 p-6 sm:p-8 text-center max-w-3xl mx-auto shadow-xs"
              >
                <Quote className="w-6 h-6 text-[#173b78] mx-auto mb-2 opacity-60" />
                <p className="text-base sm:text-lg font-medium text-gray-800 italic leading-relaxed">
                  &quot;{restSections.dayAtSynergy.summary}&quot;
                </p>
              </motion.div>
            )}
          </div>
        </div>
      </section>
    </div>
  );
};
