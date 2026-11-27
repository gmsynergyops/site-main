"use client";

import React, { useState, useMemo } from "react";
import {
  Briefcase,
  MapPin,
  Clock,
  Users,
  Search,
  CheckCircle2,
  ChevronRight,
  X,
  Sparkles,
  ArrowRight,
  Filter,
} from "lucide-react";
import CareerForm, { SelectedVacancy } from "@features/careers/components/CareerForm";

export interface VacancyItem {
  id?: string;
  _id?: string;
  slug?: string;
  title: string;
  department: string;
  location: string;
  type: string;
  experience: string;
  openings: number;
  salary?: string;
  overview: string;
  responsibilities: string[];
  qualifications: string[];
  benefits: string[];
  status: string;
  isFeatured?: boolean;
}

interface CareersVacanciesSectionProps {
  initialVacancies: VacancyItem[];
  locale?: string;
}

export default function CareersVacanciesSection({
  initialVacancies,
  locale = "en",
}: CareersVacanciesSectionProps) {
  const isHi = locale === "hi";

  const [searchQuery, setSearchQuery] = useState("");
  const [selectedDepartment, setSelectedDepartment] = useState("all");
  const [detailModalVacancy, setDetailModalVacancy] = useState<VacancyItem | null>(null);
  const [selectedVacancyForForm, setSelectedVacancyForForm] = useState<SelectedVacancy | null>(null);

  // Extract unique departments
  const departments = useMemo(() => {
    const set = new Set<string>();
    initialVacancies.forEach((v) => {
      if (v.department) set.add(v.department);
    });
    return ["all", ...Array.from(set)];
  }, [initialVacancies]);

  // Filter vacancies
  const filteredVacancies = useMemo(() => {
    return initialVacancies.filter((v) => {
      const matchesDept =
        selectedDepartment === "all" ||
        v.department.toLowerCase() === selectedDepartment.toLowerCase();

      const q = searchQuery.trim().toLowerCase();
      const matchesSearch =
        !q ||
        v.title.toLowerCase().includes(q) ||
        v.department.toLowerCase().includes(q) ||
        v.overview.toLowerCase().includes(q);

      return matchesDept && matchesSearch;
    });
  }, [initialVacancies, selectedDepartment, searchQuery]);

  const handleApplyClick = (vacancy: VacancyItem) => {
    setDetailModalVacancy(null);
    setSelectedVacancyForForm({
      id: vacancy.id || vacancy._id,
      title: vacancy.title,
      department: vacancy.department,
    });

    const formElement = document.getElementById("apply");
    if (formElement) {
      formElement.scrollIntoView({ behavior: "smooth" });
    }
  };

  return (
    <div>
      {/* 1. Vacancies Explorer Section */}
      <section id="vacancies" className="max-w-6xl mx-auto px-4 sm:px-6 py-12 scroll-mt-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
          <div>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-synergy-blue/10 text-synergy-blue text-xs font-semibold uppercase tracking-wider mb-2">
              <Sparkles className="w-3.5 h-3.5 text-synergy-pink" />
              {isHi ? "खुली नियुक्तियां" : "Current Openings"}
            </div>
            <h2 className="text-3xl sm:text-4xl font-bold text-synergy-blue tracking-tight">
              {isHi ? "सिनर्जी में अपने करियर की शुरुआत करें" : "Explore Open Vacancies"}
            </h2>
            <p className="text-gray-600 text-sm sm:text-base mt-1 max-w-xl">
              {isHi
                ? "हमारी समर्पित चिकित्सा और प्रशासनिक टीम का हिस्सा बनें। अपनी विशेषज्ञता के अनुसार पद चुनें।"
                : "Join our dedicated medical and administration teams. Find the role that aligns with your expertise."}
            </p>
          </div>

          <div className="text-sm text-gray-500 font-medium">
            {isHi ? "कुल पद उपलब्ध" : "Total Openings"}:{" "}
            <span className="font-bold text-synergy-pink text-base">
              {filteredVacancies.reduce((acc, curr) => acc + (curr.openings || 1), 0)}
            </span>{" "}
            ({filteredVacancies.length} {isHi ? "रिक्तियां" : "Positions"})
          </div>
        </div>

        {/* Filter Bar */}
        <div className="bg-white p-4 rounded-2xl border border-gray-200 shadow-xs mb-8 flex flex-col md:flex-row gap-3 items-stretch md:items-center justify-between">
          {/* Search Input */}
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={isHi ? "पद का नाम या कीवर्ड खोजें..." : "Search by position title or keyword..."}
              className="w-full pl-9 pr-4 py-2 text-sm bg-gray-50 border border-gray-200 rounded-xl focus:outline-hidden focus:ring-2 focus:ring-synergy-blue/20 focus:border-synergy-blue transition"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery("")}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          {/* Department Filter Pills */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 md:pb-0 scrollbar-none">
            <Filter className="w-3.5 h-3.5 text-gray-400 shrink-0 ml-1 hidden sm:block" />
            {departments.slice(0, 6).map((dept) => {
              const isSelected = selectedDepartment.toLowerCase() === dept.toLowerCase();
              return (
                <button
                  key={dept}
                  type="button"
                  onClick={() => setSelectedDepartment(dept)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-medium whitespace-nowrap transition cursor-pointer ${
                    isSelected
                      ? "bg-synergy-blue text-white shadow-xs"
                      : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                  }`}
                >
                  {dept === "all" ? (isHi ? "सभी विभाग" : "All Departments") : dept}
                </button>
              );
            })}
          </div>
        </div>

        {/* Vacancy Cards Grid */}
        {filteredVacancies.length === 0 ? (
          <div className="text-center py-16 bg-white rounded-2xl border border-gray-200">
            <Briefcase className="w-12 h-12 text-gray-300 mx-auto mb-3" />
            <h3 className="text-base font-semibold text-gray-800">
              {isHi ? "कोई पद नहीं मिला" : "No open vacancies found"}
            </h3>
            <p className="text-sm text-gray-500 mt-1">
              {isHi
                ? "कृपया अलग कीवर्ड से खोजें या सामान्य आवेदन फॉर्म भरें।"
                : "Try adjusting your search criteria or submit a general application below."}
            </p>
            <button
              onClick={() => {
                setSearchQuery("");
                setSelectedDepartment("all");
              }}
              className="mt-4 text-xs font-semibold text-synergy-blue hover:underline"
            >
              {isHi ? "फ़िल्टर रीसेट करें" : "Reset Filters"}
            </button>
          </div>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
            {filteredVacancies.map((vacancy) => (
              <div
                key={vacancy.id || vacancy._id || vacancy.slug}
                className="bg-white rounded-2xl border border-gray-200 hover:border-synergy-blue/40 hover:shadow-md transition-all duration-200 flex flex-col justify-between overflow-hidden group"
              >
                <div className="p-5">
                  {/* Top Badges */}
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <span className="inline-block px-2.5 py-1 rounded-md bg-[#EEF2FF] text-[#3730A3] text-xs font-semibold">
                      {vacancy.department}
                    </span>
                    {vacancy.isFeatured && (
                      <span className="px-2 py-0.5 rounded-full bg-synergy-pink/10 text-synergy-pink text-[11px] font-bold">
                        {isHi ? "प्राथमिकता" : "Urgent"}
                      </span>
                    )}
                  </div>

                  {/* Title */}
                  <h3 className="text-lg font-bold text-synergy-blue group-hover:text-synergy-pink transition-colors line-clamp-2">
                    {vacancy.title}
                  </h3>

                  {/* Meta items */}
                  <div className="space-y-1.5 mt-3 text-xs text-gray-600">
                    <div className="flex items-center gap-2">
                      <MapPin className="w-3.5 h-3.5 text-gray-400 shrink-0" />
                      <span>{vacancy.location}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Briefcase className="w-3.5 h-3.5 text-gray-400 shrink-0" />
                      <span>{vacancy.type}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Clock className="w-3.5 h-3.5 text-gray-400 shrink-0" />
                      <span>{vacancy.experience}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Users className="w-3.5 h-3.5 text-gray-400 shrink-0" />
                      <span>
                        {vacancy.openings} {isHi ? "पद रिक्त" : "Openings"}
                      </span>
                    </div>
                  </div>

                  {/* Overview snippet */}
                  <p className="text-xs text-gray-500 mt-4 line-clamp-3 leading-relaxed border-t border-gray-100 pt-3">
                    {vacancy.overview}
                  </p>
                </div>

                {/* Bottom Actions */}
                <div className="px-5 py-3.5 bg-gray-50 border-t border-gray-100 flex items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => setDetailModalVacancy(vacancy)}
                    className="text-xs font-semibold text-synergy-blue hover:text-synergy-pink hover:underline flex items-center gap-1 cursor-pointer"
                  >
                    {isHi ? "विवरण पढ़ें" : "View Details"}
                    <ChevronRight className="w-3.5 h-3.5" />
                  </button>

                  <button
                    type="button"
                    onClick={() => handleApplyClick(vacancy)}
                    className="px-3.5 py-1.5 rounded-lg bg-synergy-blue hover:bg-synergy-blue/90 text-white text-xs font-medium transition cursor-pointer flex items-center gap-1 shadow-xs"
                  >
                    {isHi ? "आवेदन करें" : "Apply"}
                    <ArrowRight className="w-3 h-3" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* 2. Detail Modal Dialog */}
      {detailModalVacancy && (
        <div data-lenis-prevent className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-xs animate-in fade-in duration-200">
          <div
          
            className="bg-white rounded-3xl max-w-2xl w-full max-h-[90vh] flex flex-col shadow-2xl overflow-hidden border border-gray-200"
            role="dialog"
            aria-modal="true"
          >
            {/* Modal Header */}
            <div className="p-6 border-b border-gray-100 flex items-start justify-between gap-4 bg-gray-50/70">
              <div>
                <div className="flex items-center gap-2 mb-2">
                  <span className="px-2.5 py-1 rounded-md bg-synergy-blue/10 text-synergy-blue text-xs font-semibold">
                    {detailModalVacancy.department}
                  </span>
                  <span className="px-2.5 py-1 rounded-md bg-gray-200 text-gray-700 text-xs font-medium">
                    {detailModalVacancy.type}
                  </span>
                </div>
                <h3 className="text-xl sm:text-2xl font-bold text-synergy-blue">
                  {detailModalVacancy.title}
                </h3>
                <div className="flex flex-wrap items-center gap-4 text-xs text-gray-500 mt-2">
                  <span className="flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5 text-gray-400" />
                    {detailModalVacancy.location}
                  </span>
                  <span className="flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5 text-gray-400" />
                    {detailModalVacancy.experience}
                  </span>
                  <span className="flex items-center gap-1">
                    <Users className="w-3.5 h-3.5 text-gray-400" />
                    {detailModalVacancy.openings} {isHi ? "पद रिक्त" : "Openings"}
                  </span>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setDetailModalVacancy(null)}
                className="w-9 h-9 rounded-full bg-gray-200 hover:bg-gray-300 flex items-center justify-center text-gray-600 transition shrink-0 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Modal Scrollable Body */}
            <div className="p-6 overflow-y-auto space-y-6 text-sm text-gray-700">
              {/* Overview */}
              <div>
                <h4 className="text-xs uppercase font-bold text-gray-400 tracking-wider mb-2">
                  {isHi ? "पद का विवरण" : "Role Overview"}
                </h4>
                <p className="leading-relaxed text-gray-700">{detailModalVacancy.overview}</p>
              </div>

              {/* Responsibilities */}
              {detailModalVacancy.responsibilities?.length > 0 && (
                <div>
                  <h4 className="text-xs uppercase font-bold text-gray-400 tracking-wider mb-2">
                    {isHi ? "मुख्य जिम्मेदारियां" : "Key Responsibilities"}
                  </h4>
                  <ul className="space-y-2">
                    {detailModalVacancy.responsibilities.map((item, idx) => (
                      <li key={idx} className="flex items-start gap-2 text-xs sm:text-sm">
                        <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Qualifications */}
              {detailModalVacancy.qualifications?.length > 0 && (
                <div>
                  <h4 className="text-xs uppercase font-bold text-gray-400 tracking-wider mb-2">
                    {isHi ? "योग्यता एवं अनुभव" : "Qualifications & Requirements"}
                  </h4>
                  <ul className="space-y-2">
                    {detailModalVacancy.qualifications.map((item, idx) => (
                      <li key={idx} className="flex items-start gap-2 text-xs sm:text-sm">
                        <span className="w-1.5 h-1.5 rounded-full bg-synergy-pink shrink-0 mt-2" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Benefits */}
              {detailModalVacancy.benefits?.length > 0 && (
                <div>
                  <h4 className="text-xs uppercase font-bold text-gray-400 tracking-wider mb-2">
                    {isHi ? "लाभ एवं सुविधाएं" : "Benefits & Perks"}
                  </h4>
                  <ul className="space-y-2">
                    {detailModalVacancy.benefits.map((item, idx) => (
                      <li key={idx} className="flex items-start gap-2 text-xs sm:text-sm">
                        <span className="w-1.5 h-1.5 rounded-full bg-synergy-blue shrink-0 mt-2" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>

            {/* Modal Footer */}
            <div className="p-4 bg-gray-50 border-t border-gray-100 flex items-center justify-between gap-3">
              <span className="text-xs text-gray-500 font-medium">
                {detailModalVacancy.salary || "Competitive Compensation"}
              </span>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setDetailModalVacancy(null)}
                  className="px-4 py-2 rounded-xl border border-gray-300 text-gray-700 text-xs font-semibold hover:bg-gray-100 transition cursor-pointer"
                >
                  {isHi ? "बंद करें" : "Close"}
                </button>
                <button
                  type="button"
                  onClick={() => handleApplyClick(detailModalVacancy)}
                  className="px-5 py-2 rounded-xl bg-synergy-blue hover:bg-synergy-pink text-white text-xs font-semibold transition cursor-pointer flex items-center gap-1.5 shadow-sm"
                >
                  {isHi ? "इस पद के लिए आवेदन करें" : "Apply for this Position"}
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 3. Application Form Anchor Section */}
      <section id="apply" className="max-w-3xl mx-auto px-4 sm:px-6 py-16 scroll-mt-10">
        <div className="text-center mb-8">
          <span className="text-xs font-bold uppercase tracking-wider text-synergy-pink">
            {isHi ? "ऑनलाइन आवेदन" : "Online Application"}
          </span>
          <h2 className="text-2xl sm:text-3xl font-bold text-synergy-blue mt-1">
            {selectedVacancyForForm
              ? `${isHi ? "आवेदन पत्र" : "Apply for"}: ${selectedVacancyForForm.title}`
              : isHi
              ? "सिनर्जी टीम का हिस्सा बनें"
              : "Apply to Join Synergy Hospital"}
          </h2>
          <p className="text-gray-600 text-sm mt-2 max-w-md mx-auto">
            {isHi
              ? "नीचे दिया गया फॉर्म भरें और अपना रिज्यूमे अपलोड करें। हमारी एचआर टीम शीघ्र संपर्क करेगी।"
              : "Fill out the application below and attach your CV. Our recruitment team will review and get in touch."}
          </p>
        </div>

        <div className="rounded-2xl bg-white border border-[#E1E8E3] p-6 sm:p-8 shadow-xs">
          <CareerForm
            selectedVacancy={selectedVacancyForForm}
            onClearVacancy={() => setSelectedVacancyForForm(null)}
          />
        </div>
      </section>
    </div>
  );
}
