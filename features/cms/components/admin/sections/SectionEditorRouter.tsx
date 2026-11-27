"use client";

import React from "react";
import type { SectionEditorProps } from "@features/cms/types/cms-editor.types";

// Page: home
import { HeroSectionEditor } from "./home/HeroSectionEditor";
import { FloatingBarEditor } from "./home/FloatingBarEditor";
import { SpecialtiesEditor } from "./home/SpecialtiesEditor";
import { HospitalHighlightsEditor } from "./home/HospitalHighlightsEditor";
import { AyushmanBharatEditor } from "./home/AyushmanBharatEditor";
import { FaqsSectionEditor } from "./home/FaqsSectionEditor";
import { GalleryMarqueeEditor } from "./home/GalleryMarqueeEditor";
import { LeadersEditor } from "./home/LeadersEditor";
import { NewsSectionEditor } from "./home/NewsSectionEditor";
import { PatientTestimonialsEditor } from "./home/PatientTestimonialsEditor";

// Page: the-synergy-story (about)
import { OurMissionEditor } from "./the-synergy-story/OurMissionEditor";
import { OurVisionEditor } from "./the-synergy-story/OurVisionEditor";
import { ExcellenceEditor } from "./the-synergy-story/ExcellenceEditor";
import { OurLeadersEditor } from "./the-synergy-story/OurLeadersEditor";
import { AccoladesEditor } from "./the-synergy-story/AccoladesEditor";
import { TimelineEditor } from "./the-synergy-story/TimelineEditor";
import { CentreOfExcellenceEditor } from "./the-synergy-story/CentreOfExcellenceEditor";
import { DayAtSynergyEditor } from "./the-synergy-story/DayAtSynergyEditor";

// Page: centers
import { CentersNetworkEditor } from "./centers/CentersNetworkEditor";
import { CentersFindCenterEditor } from "./centers/CentersFindCenterEditor";
import { CentersOutstationEditor } from "./centers/CentersOutstationEditor";
import { CentersUiEditor } from "./centers/CentersUiEditor";

// Page: contact
import { ContactInfoEditor } from "./contact/ContactInfoEditor";

// Page: careers-vacancies
import { CareersVacanciesEditor } from "./careers/CareersVacanciesEditor";

// Page: health-library (cancer-types, patient-education, health-faqs)
import { HealthFaqsEditor } from "./health-library/HealthFaqsEditor";
import { CancerTypesEditor } from "./health-library/CancerTypesEditor";
import { PatientEducationEditor } from "./health-library/PatientEducationEditor";

// Page: services (tpa-insurance, specialized-services)
import { TpaInsuranceEditor } from "./services/TpaInsuranceEditor";
import { SpecializedServicesEditor } from "./services/SpecializedServicesEditor";

// Page: clinical (cancer-survivors)
import { CancerSurvivorsEditor } from "./clinical/CancerSurvivorsEditor";

// Shared / Common Narrative Fields
import { CommonNarrativeFields } from "./common/CommonNarrativeFields";

export function SectionEditorRouter(props: SectionEditorProps) {
  const { selectedPage, sectionKey } = props;

  return (
    <div className="space-y-6">
      {/* 1. HERO BANNER & VIDEO */}
      {sectionKey === "hero" && <HeroSectionEditor {...props} />}

      {/* 2. FLOATING BAR (QUICK ACTIONS) */}
      {sectionKey === "floatingBar" && <FloatingBarEditor {...props} />}

      {/* 3. SPECIALTIES LIST */}
      {sectionKey === "specialties" && <SpecialtiesEditor {...props} />}

      {/* 4. HOSPITAL HIGHLIGHTS & IMPACT METRICS */}
      {(sectionKey === "hospitalHighlights" || sectionKey === "stats") && (
        <HospitalHighlightsEditor {...props} />
      )}

      {/* 5. AYUSHMAN BHARAT & CASHLESS SCHEME */}
      {(sectionKey === "ayushmanBharat" || sectionKey === "ayushman") && (
        <AyushmanBharatEditor {...props} />
      )}

      {/* 6. FAQS SECTION */}
      {sectionKey === "faqs" && <FaqsSectionEditor {...props} />}

      {/* 7. GALLERY MARQUEE */}
      {(sectionKey === "galleryMarquee" || sectionKey === "gallery") && (
        <GalleryMarqueeEditor {...props} />
      )}

      {/* 7B. LEADERSHIP TEAM SHOWCASE (HOME) */}
      {sectionKey === "leaders" && selectedPage === "home" && <LeadersEditor {...props} />}

      {/* 7E. LEADERSHIP TEAM SHOWCASE (THE SYNERGY STORY) */}
      {(sectionKey === "ourLeaders" ||
        (selectedPage === "the-synergy-story" && sectionKey === "leaders")) && (
        <OurLeadersEditor {...props} />
      )}

      {/* 7C. HOSPITAL NEWS & MEDIA SLIDER */}
      {sectionKey === "news" && <NewsSectionEditor {...props} />}

      {/* 7D. PATIENT RECOVERY JOURNEYS & TESTIMONIALS */}
      {sectionKey === "patientTestimonials" && (
        <PatientTestimonialsEditor {...props} />
      )}

      {/* 8A. OUR MISSION NARRATIVE & PARAGRAPHS */}
      {(sectionKey === "mission" || sectionKey === "ourMission") && (
        <OurMissionEditor {...props} />
      )}

      {/* 8B. OUR VISION NARRATIVES & PRINCIPLES */}
      {(sectionKey === "vision" || sectionKey === "ourVision") && (
        <OurVisionEditor {...props} />
      )}

      {/* 9. CLINICAL EXCELLENCE Q&A / NABH QUALITY */}
      {(sectionKey === "excellence" || sectionKey === "ourExcellence") && (
        <ExcellenceEditor {...props} />
      )}

      {/* 10A. QUALITY ACCOLADES & ACCREDITATIONS */}
      {(sectionKey === "accolades" || sectionKey === "restSections_accolades") && (
        <AccoladesEditor {...props} />
      )}

      {/* 10B. HOSPITAL TIMELINE & HISTORY */}
      {(sectionKey === "timeline" || sectionKey === "restSections_timeline") && (
        <TimelineEditor {...props} />
      )}

      {/* 11. CENTRE OF EXCELLENCE & FUTURE VISION */}
      {(sectionKey === "centreOfExcellence" ||
        sectionKey === "restSections_centreOfExcellence") && (
        <CentreOfExcellenceEditor {...props} />
      )}

      {/* 12. DAY AT SYNERGY */}
      {(sectionKey === "dayAtSynergy" || sectionKey === "restSections_dayAtSynergy") && (
        <DayAtSynergyEditor {...props} />
      )}

      {/* 14. CENTERS & NETWORK CAMPUSES */}
      {selectedPage === "centers" && sectionKey === "network" && (
        <CentersNetworkEditor {...props} />
      )}
      {selectedPage === "centers" && sectionKey === "find-center" && (
        <CentersFindCenterEditor {...props} />
      )}
      {selectedPage === "centers" && sectionKey === "outstation-support" && (
        <CentersOutstationEditor {...props} />
      )}
      {selectedPage === "centers" && sectionKey === "ui" && (
        <CentersUiEditor {...props} />
      )}

      {/* 14B. CONTACT & HELPLINES */}
      {selectedPage === "contact" && sectionKey === "contactInfo" && (
        <ContactInfoEditor {...props} />
      )}

      {/* 15. CAREERS VACANCIES OPENING */}
      {selectedPage === "careers-vacancies" && (
        <CareersVacanciesEditor {...props} />
      )}

      {/* 16. HEALTH LIBRARY FAQS BY CATEGORY */}
      {selectedPage === "health-faqs" && <HealthFaqsEditor {...props} />}

      {/* 17. CANCER TYPES ENCYCLOPEDIA */}
      {selectedPage === "cancer-types" && <CancerTypesEditor {...props} />}

      {/* 18. PATIENT EDUCATION & CLINICAL GUIDES */}
      {selectedPage === "patient-education" && (
        <PatientEducationEditor {...props} />
      )}

      {/* 19. TPA & CASHLESS INSURANCE */}
      {selectedPage === "tpa-insurance" && <TpaInsuranceEditor {...props} />}

      {/* 20. SPECIALIZED CLINICAL SERVICES */}
      {selectedPage === "specialized-services" && (
        <SpecializedServicesEditor {...props} />
      )}

      {/* 21. CANCER SURVIVORS: STORIES OF HOPE */}
      {selectedPage === "cancer-survivors" &&
        sectionKey.startsWith("story_") && <CancerSurvivorsEditor {...props} />}

      {/* COMMON TITLE, SUBTITLE & MAIN NARRATIVE FIELDS */}
      {selectedPage !== "centers" &&
        selectedPage !== "contact" &&
        sectionKey !== "hero" &&
        sectionKey !== "floatingBar" &&
        sectionKey !== "specialties" &&
        sectionKey !== "leaders" &&
        sectionKey !== "galleryMarquee" &&
        sectionKey !== "gallery" &&
        sectionKey !== "news" &&
        sectionKey !== "patientTestimonials" &&
        sectionKey !== "mission" &&
        sectionKey !== "ourMission" &&
        sectionKey !== "vision" &&
        sectionKey !== "ourVision" &&
        sectionKey !== "excellence" &&
        sectionKey !== "ourExcellence" &&
        sectionKey !== "ourLeaders" &&
        sectionKey !== "accolades" &&
        sectionKey !== "restSections_accolades" &&
        sectionKey !== "timeline" &&
        sectionKey !== "restSections_timeline" &&
        sectionKey !== "centreOfExcellence" &&
        sectionKey !== "restSections_centreOfExcellence" &&
        sectionKey !== "dayAtSynergy" &&
        sectionKey !== "restSections_dayAtSynergy" &&
        sectionKey !== "futureVision" && (
        <CommonNarrativeFields
          activeLang={props.activeLang}
          activeContent={props.activeContent}
          setField={props.setField}
        />
      )}
    </div>
  );
}
