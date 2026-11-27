import {
  Home,
  BookOpen,
  Hospital,
  PhoneCall,
  Award,
  Briefcase,
  Flame,
  HeartHandshake,
  ShieldCheck,
  Sparkles,
  HelpCircle,
  Layers,
  type LucideIcon,
} from "lucide-react";

export const getDraftKey = (pageSlug: string, sectionKey: string) =>
  `admin_cms_draft_${pageSlug}_${sectionKey}`;

export interface PageCategory {
  id: string;
  label: string;
}

export interface AvailablePage {
  slug: string;
  label: string;
  category: string;
  icon: LucideIcon;
  livePath: string;
  desc: string;
}

export const PAGE_CATEGORIES: PageCategory[] = [
  { id: "all", label: "All Hubs" },
  { id: "core", label: "Core Pages" },
  { id: "clinical", label: "Clinical & Cancer Care" },
  { id: "services", label: "Hospital Services" },
  { id: "health-library", label: "Health Library" },
];

export const AVAILABLE_PAGES: AvailablePage[] = [
  // Core Pages
  { slug: "home", label: "Homepage", category: "core", icon: Home, livePath: "/", desc: "Hero video banner, clinical USPs, FAQs, Ayushman" },
  { slug: "the-synergy-story", label: "The Synergy Story", category: "core", icon: BookOpen, livePath: "/the-synergy-story", desc: "Mission, vision, excellence, milestones & values" },
  { slug: "centers", label: "Centers & Network", category: "core", icon: Hospital, livePath: "/centers/network", desc: "Gorakhpur campuses & outstation care" },
  { slug: "contact", label: "Contact & Helplines", category: "core", icon: PhoneCall, livePath: "/contact", desc: "Emergency numbers, directions & desk extensions" },
  { slug: "careers-page", label: "Careers Intro & Culture", category: "core", icon: Award, livePath: "/careers", desc: "Why work at Synergy, culture & opportunities" },
  { slug: "careers-vacancies", label: "Job Openings & Vacancies", category: "core", icon: Briefcase, livePath: "/careers", desc: "Doctor, nursing & healthcare job openings" },

  // Clinical & Cancer Care
  { slug: "cancer-care", label: "Cancer Care Programs", category: "clinical", icon: Flame, livePath: "/cancer-care/preventive-oncology", desc: "Preventive, surgical, medical & radiation oncology" },
  { slug: "cancer-survivors", label: "Survivors Stories of Hope", category: "clinical", icon: HeartHandshake, livePath: "/cancer-survivors/stories-of-hope", desc: "Survivor testimonials & victory journeys" },
  { slug: "institute", label: "Synergy Institute & Academics", category: "clinical", icon: Award, livePath: "/institute/overview", desc: "Cancer education, clinical research & DNB programs" },

  // Hospital Services
  { slug: "patient-care", label: "Patient Care Services", category: "services", icon: ShieldCheck, livePath: "/patient-care/emergency-care", desc: "24x7 Emergency, IPD, OPD & Second Opinion" },
  { slug: "specialized-services", label: "Specialized Clinical Services", category: "services", icon: Sparkles, livePath: "/services/specialized-services", desc: "TrueBeam Linac, Modular OTs & Dialysis" },
  { slug: "support-services", label: "Support & Ancillary Services", category: "services", icon: Hospital, livePath: "/services/support-services", desc: "Ambulance, Pharmacy, Blood Bank, Lab & Dietary" },
  { slug: "administrative-services", label: "Administrative & Records", category: "services", icon: Layers, livePath: "/services/administrative-services", desc: "Admission, Discharge & Medical Records (MRD)" },
  { slug: "tpa-insurance", label: "TPA & Cashless Insurance", category: "services", icon: ShieldCheck, livePath: "/patient-care/insurance", desc: "Insurance partners & cashless hospitalization" },

  // Health Library
  { slug: "cancer-types", label: "Cancer Types Encyclopedia", category: "health-library", icon: BookOpen, livePath: "/health-library/types-of-cancer", desc: "34 cancer types overview, symptoms & treatments" },
  { slug: "patient-education", label: "Patient Education & Guides", category: "health-library", icon: BookOpen, livePath: "/health-library/patient-education/cancer-prevention", desc: "Prevention, diagnosis, nutrition & treatments" },
  { slug: "health-faqs", label: "Health Library FAQs", category: "health-library", icon: HelpCircle, livePath: "/health-library/faqs", desc: "Comprehensive patient FAQs on oncology & care" },
];

