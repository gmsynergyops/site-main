"use client";

import { useState, useEffect, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
  SheetFooter,
} from "@/components/ui/sheet";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { toast } from "sonner";
import { ConfirmDialog } from "@shared/components/admin/confirm-dialog";
import {
  Building2,
  Plus,
  Pencil,
  Trash2,
  Loader2,
  Search,
  ExternalLink,
  Layers,
  Sparkles,
  Stethoscope,
  BarChart3,
  CheckCircle2,
  RefreshCw,
  Image as ImageIcon,
  MapPin,
  Phone,
  Clock,
  Compass,
  FileEdit,
  Save,
  Send,
  RotateCcw,
  Hospital,
  ShieldCheck,
  Zap,
  Activity,
  Heart,
  Shield,
  X,
  Users,
  FlaskConical,
  MessageSquareQuote,
  Globe,
  UserPlus,
  Award,
  HelpCircle,
  Code2,
} from "lucide-react";
import { ImageKitUploader } from "@features/media/components/admin/ImageKitUploader";
import { RawJsonEditor } from "@features/departments/components/admin/content-editor-shared";
import {
  SupportServiceEditor,
  SupportServiceOfferItem,
  SupportWhyChooseItem,
  SupportFaqItem,
  SupportCTAButton,
} from "@features/departments/components/admin/SupportServiceEditor";
import { AdministrativeServiceEditor } from "@features/departments/components/admin/AdministrativeServiceEditor";
import { PatientCareServiceEditor } from "@features/departments/components/admin/PatientCareServiceEditor";
import { TpaInsuranceEditor } from "@features/departments/components/admin/TpaInsuranceEditor";
import { SpecializedServiceEditor } from "@features/departments/components/admin/SpecializedServiceEditor";
import { DiagnosticServiceEditor } from "@features/departments/components/admin/DiagnosticServiceEditor";
import { prefillPageContent } from "@features/departments/data/cms-json/prefill";

/** Per-pageType editor tabs for the Department sheet header (Medical Services pages). */
const PAGE_TYPE_EDITOR: Record<
  string,
  { tabs: Array<{ value: string; label: string }> }
> = {
  administrative: {
    tabs: [
      { value: "admin-hero", label: "Page & Hero" },
      { value: "admin-features", label: "Highlights" },
      { value: "admin-cta", label: "Support & CTA" },
    ],
  },
  "tpa-insurance": {
    tabs: [
      { value: "t-hero", label: "Hero" },
      { value: "t-overview", label: "Overview" },
      { value: "t-steps", label: "Claim Steps" },
      { value: "t-support", label: "TPA Desk" },
      { value: "t-partners", label: "Partners" },
    ],
  },
  specialized: {
    tabs: [
      { value: "sp-info", label: "Tab Info" },
      { value: "sp-stats", label: "Stats & Services" },
      { value: "sp-blocks", label: "Blocks" },
      { value: "sp-why", label: "Why & Images" },
    ],
  },
};

const PATIENT_CARE_TABS: Record<string, Array<{ value: string; label: string }>> = {
  "second-opinion": [
    { value: "pc-hero", label: "Hero" },
    { value: "pc-how", label: "How It Works" },
    { value: "pc-why", label: "Why Us" },
    { value: "pc-specialties", label: "Specialties" },
    { value: "pc-form", label: "Form Labels" },
    { value: "pc-testimonials", label: "Testimonials" },
    { value: "pc-faqs", label: "FAQs" },
  ],
  emergency: [
    { value: "pc-hero", label: "Hero & Sticky" },
    { value: "pc-dialog", label: "Emergency Dialog" },
    { value: "pc-services", label: "Services" },
    { value: "pc-process", label: "Process" },
    { value: "pc-why", label: "Why Us" },
    { value: "pc-testimonial", label: "Testimonial" },
    { value: "pc-cta", label: "Bottom CTA" },
  ],
  "in-patient": [
    { value: "pc-hero", label: "Hero" },
    { value: "pc-facilities", label: "Facilities" },
    { value: "pc-rooms", label: "Rooms" },
    { value: "pc-process", label: "Process" },
    { value: "pc-why", label: "Why Us" },
    { value: "pc-testimonials", label: "Testimonials" },
    { value: "pc-helpdesk", label: "Helpdesk" },
  ],
  "out-patient": [
    { value: "pc-hero", label: "Hero" },
    { value: "pc-clinics", label: "Clinics" },
    { value: "pc-cta", label: "CTA & Features" },
    { value: "pc-faqs", label: "FAQs" },
  ],
  "health-checks": [
    { value: "pc-header", label: "Header" },
    { value: "pc-packages", label: "Packages" },
    { value: "pc-cta", label: "CTA" },
  ],
};

/** First tab to activate when opening a sheet for a department type. */
function firstTabForType(pageType: string, slug: string, category: string): string {
  if (pageType && PAGE_TYPE_EDITOR[pageType]) return PAGE_TYPE_EDITOR[pageType].tabs[0].value;
  if (pageType === "patient-care") return PATIENT_CARE_TABS[slug]?.[0]?.value || "pc-hero";
  if (pageType === "diagnostic") return "hero";
  if (category === "support") return "support-hero";
  return "hero";
}

/**
 * Auto-seed bilingual pageContent (en + hi) from the live site JSON the first
 * time a dedicated page type is opened or type is switched — so editors always
 * start with the current public content instead of empty fields.
 */
function seedDedicatedContent(pageType: string, slug: string): { en: any; hi: any } | null {
  const seeded = prefillPageContent(pageType, slug || "");
  return seeded && seeded.en ? seeded : null;
}

/** Dedicated Medical Services page types managed with their own editors. */
const DEDICATED_PAGE_TYPES = ["administrative", "patient-care", "tpa-insurance", "specialized"];

/** Human-readable labels for department types / categories (filters, switcher). */
const DEPT_TYPE_LABELS: Record<string, string> = {
  clinical: "Clinical",
  diagnostic: "Diagnostic",
  support: "Support & Day Care",
  administrative: "Administrative Services",
  "patient-care": "Patient Care",
  "tpa-insurance": "Insurance & TPA",
  specialized: "Specialized Services",
  all: "All",
};

/**
 * Effective filter bucket of a department: dedicated page types get their own
 * bucket (so they don't pollute the classic support/clinical filters), while
 * classic departments bucket by category.
 */
function effectiveDeptType(d: { pageType?: string; category?: string }): string {
  if (d.pageType && DEDICATED_PAGE_TYPES.includes(d.pageType)) return d.pageType;
  return d.category || "clinical";
}

/** Global filter options covering every department type. */
const DEPT_FILTERS = [
  "all",
  "clinical",
  "diagnostic",
  "specialized",
  "patient-care",
  "tpa-insurance",
  "administrative",
  "support",
] as const;

const LOCAL_STORAGE_DEPT_DRAFT_KEY = "synergy_dept_draft_v2";

interface TreatmentItem {
  titleEn: string;
  titleHi: string;
  descriptionEn: string;
  descriptionHi: string;
}

interface StatItem {
  value: string;
  labelEn: string;
  labelHi: string;
}

interface AdditionalSectionItem {
  titleEn: string;
  titleHi: string;
  itemsEn: string[];
  itemsHi: string[];
}

interface TeamMemberItem {
  nameEn: string;
  nameHi: string;
  roleEn: string;
  roleHi: string;
  credentialsEn: string;
  credentialsHi: string;
  specialtyEn: string;
  specialtyHi: string;
  image: string;
}

interface ResearchItem {
  titleEn: string;
  titleHi: string;
  contentEn: string;
  contentHi: string;
  icon: string;
}

interface TestimonialItem {
  quoteEn: string;
  quoteHi: string;
  authorEn: string;
  authorHi: string;
  image: string;
}

interface DepartmentFormData {
  _id?: string;
  slug: string;
  nameEn: string;
  nameHi: string;
  category: "clinical" | "diagnostic" | "support";
  /**
   * Editor/page type for Dedicated Medical Services pages. "" (empty) means a
   * classic department (clinical / diagnostic / support category flow).
   * administrative | patient-care | tpa-insurance | specialized select the
   * dedicated page editors (per Medical Services menu links, excluding
   * "View All" links).
   */
  pageType: string;
  /** Bilingual content blob consumed by the dedicated page editors. */
  pageContent: { en?: any; hi?: any } | null;
  icon: string;
  heroImage: string;
  bannerImage: string;
  bannerImageMobile: string;
  heroTitleEn: string;
  heroTitleHi: string;
  heroSubtitleEn: string;
  heroSubtitleHi: string;
  shortDescriptionEn: string;
  shortDescriptionHi: string;
  themeBgClass: string;
  order: number;
  isActive: boolean;
  isFeatured: boolean;
  isDraft: boolean;
  overviewTitleEn: string;
  overviewTitleHi: string;
  overviewDescEn: string;
  overviewDescHi: string;
  additionalSections: AdditionalSectionItem[];
  treatmentsTitleEn: string;
  treatmentsTitleHi: string;
  treatments: TreatmentItem[];
  statsTitleEn: string;
  statsTitleHi: string;
  stats: StatItem[];
  teamTitleEn: string;
  teamTitleHi: string;
  teamMembers: TeamMemberItem[];
  facilitiesTitleEn: string;
  facilitiesTitleHi: string;
  facilitiesDescEn: string;
  facilitiesDescHi: string;
  facilitiesFeaturesEn: string[];
  facilitiesFeaturesHi: string[];
  facilitiesImage: string;
  researchTitleEn: string;
  researchTitleHi: string;
  researchItems: ResearchItem[];
  testimonialsTitleEn: string;
  testimonialsTitleHi: string;
  testimonialsItems: TestimonialItem[];
  ctaTitleEn: string;
  ctaTitleHi: string;
  ctaSubtitleEn: string;
  ctaSubtitleHi: string;
  ctaButtonTextEn: string;
  ctaButtonTextHi: string;

  // Support Service specific fields (Image 2)
  supportServicesList: SupportServiceOfferItem[];
  supportWhyChooseTitleEn: string;
  supportWhyChooseTitleHi: string;
  supportWhyChooseItems: SupportWhyChooseItem[];
  supportGuidelinesTitleEn: string;
  supportGuidelinesTitleHi: string;
  supportGuidelinesTipsEn: string[];
  supportGuidelinesTipsHi: string[];
  supportFaqsTitleEn: string;
  supportFaqsTitleHi: string;
  supportFaqsItems: SupportFaqItem[];
  supportCtaTitleEn: string;
  supportCtaTitleHi: string;
  supportCtaDescEn: string;
  supportCtaDescHi: string;
  supportCtaButtons: SupportCTAButton[];
}

const DEFAULT_DEPT_FORM: DepartmentFormData = {
  slug: "",
  nameEn: "",
  nameHi: "",
  category: "clinical",
  pageType: "",
  pageContent: null,
  icon: "Stethoscope",
  heroImage: "",
  bannerImage: "",
  bannerImageMobile: "",
  heroTitleEn: "",
  heroTitleHi: "",
  heroSubtitleEn: "",
  heroSubtitleHi: "",
  shortDescriptionEn: "",
  shortDescriptionHi: "",
  themeBgClass: "bg-linear-to-br from-blue-50/50 via-white to-blue-50/80",
  order: 1,
  isActive: true,
  isFeatured: false,
  isDraft: false,
  overviewTitleEn: "Comprehensive Care Overview",
  overviewTitleHi: "व्यापक देखभाल अवलोकन",
  overviewDescEn: "",
  overviewDescHi: "",
  additionalSections: [],
  treatmentsTitleEn: "Treatments & Procedures",
  treatmentsTitleHi: "उपचार एवं प्रक्रियाएं",
  treatments: [
    { titleEn: "", titleHi: "", descriptionEn: "", descriptionHi: "" },
  ],
  statsTitleEn: "Department Highlights",
  statsTitleHi: "प्रमुख उपलब्धियां",
  stats: [
    { value: "5,000+", labelEn: "Patients Treated Annually", labelHi: "प्रति वर्ष उपचारित मरीज" },
    { value: "98%", labelEn: "Patient Satisfaction", labelHi: "मरीज संतुष्टि दर" },
  ],
  teamTitleEn: "Meet Our Specialists",
  teamTitleHi: "हमारे विशेषज्ञों से मिलें",
  teamMembers: [],
  facilitiesTitleEn: "Advanced Facilities",
  facilitiesTitleHi: "उन्नत सुविधाएं",
  facilitiesDescEn: "",
  facilitiesDescHi: "",
  facilitiesFeaturesEn: [],
  facilitiesFeaturesHi: [],
  facilitiesImage: "",
  researchTitleEn: "Research & Clinical Innovations",
  researchTitleHi: "अनुसंधान एवं नवाचार",
  researchItems: [],
  testimonialsTitleEn: "Patient Experiences",
  testimonialsTitleHi: "मरीज के अनुभव",
  testimonialsItems: [],
  ctaTitleEn: "Schedule a Consultation",
  ctaTitleHi: "परामर्श का समय निर्धारित करें",
  ctaSubtitleEn: "Our team of super-specialists is ready to assist you.",
  ctaSubtitleHi: "हमारे सुपर-विशेषज्ञों की टीम आपकी सहायता के लिए तैयार है।",
  ctaButtonTextEn: "Book Appointment",
  ctaButtonTextHi: "अपॉइंटमेंट बुक करें",

  // Support Service Defaults
  supportServicesList: [],
  supportWhyChooseTitleEn: "Why Choose Us?",
  supportWhyChooseTitleHi: "हमें क्यों चुनें?",
  supportWhyChooseItems: [
    { badge: "1", titleEn: "24/7 Availability", titleHi: "24/7 उपलब्धता", descriptionEn: "Round-the-clock emergency services", descriptionHi: "चौबीसों घंटे आपातकालीन सेवाएं" },
    { badge: "2", titleEn: "Accuracy Guaranteed", titleHi: "सटीकता की गारंटी", descriptionEn: "Robotic dispensing with triple checks", descriptionHi: "सटीक एवं सुरक्षित वितरण" },
    { badge: "3", titleEn: "Expert Counsel", titleHi: "विशेषज्ञ परामर्श", descriptionEn: "Free medication counseling", descriptionHi: "निःशुल्क विशेषज्ञ परामर्श" },
  ],
  supportGuidelinesTitleEn: "Preparation Guidelines",
  supportGuidelinesTitleHi: "तैयारी संबंधी दिशानिर्देश",
  supportGuidelinesTipsEn: [
    "Carry valid prescription",
    "Check insurance coverage",
    "Bring medication list",
    "Ask about generic alternatives",
    "Verify dosage instructions",
  ],
  supportGuidelinesTipsHi: [
    "वैध डॉक्टर का पर्चा साथ रखें",
    "बीमा कवरेज की जांच करें",
    "वर्तमान दवाओं की सूची साथ लाएं",
    "जेनेरिक विकल्पों के बारे में पूछें",
    "खुराक के निर्देशों को सत्यापित करें",
  ],
  supportFaqsTitleEn: "FAQs",
  supportFaqsTitleHi: "अक्सर पूछे जाने वाले प्रश्न",
  supportFaqsItems: [
    {
      questionEn: "Do you deliver medications?",
      questionHi: "क्या आप दवाएं डिलीवर करते हैं?",
      answerEn: "Yes, emergency delivery is available within city limits.",
      answerHi: "हाँ, शहर की सीमा के भीतर आपातकालीन डिलीवरी उपलब्ध है।",
    },
    {
      questionEn: "Can I get generic medicines?",
      questionHi: "क्या मुझे जेनेरिक दवाएं मिल सकती हैं?",
      answerEn: "Yes, we stock high-quality, certified generic alternatives.",
      answerHi: "हाँ, हमारे पास उच्च गुणवत्ता वाली प्रमाणित जेनेरिक दवाएं उपलब्ध हैं।",
    },
  ],
  supportCtaTitleEn: "",
  supportCtaTitleHi: "",
  supportCtaDescEn: "",
  supportCtaDescHi: "",
  supportCtaButtons: [
    {
      textEn: "Emergency Meds: +91 7234006595",
      textHi: "इमरजेंसी दवाएं: +91 7234006595",
      variant: "default",
      href: "tel:+917234006595",
    },
    {
      textEn: "Request Callback",
      textHi: "कॉलबैक का अनुरोध करें",
      variant: "outline",
      href: "/contact",
    },
  ],
};

interface HospitalCenter {
  id: string;
  number: string;
  nameEn: string;
  nameHi: string;
  shortNameEn: string;
  shortNameHi: string;
  tagEn: string;
  tagHi: string;
  addressEn: string;
  addressHi: string;
  descriptionEn: string;
  descriptionHi: string;
  mapUrl: string;
  accent: string;
  bannerImage: string;
  phone: string;
  status: string;
}

export default function CentresAndDepartmentsPage() {
  const [mainView, setMainView] = useState<"departments" | "centres">("departments");

  // Departments State
  const [departments, setDepartments] = useState<any[]>([]);
  const [doctorsList, setDoctorsList] = useState<any[]>([]);
  const [loadingDepts, setLoadingDepts] = useState(true);
  const [searchDept, setSearchDept] = useState("");
  const [categoryFilter, setCategoryFilter] = useState<string>("all");
  const [statusFilter, setStatusFilter] = useState<"all" | "published" | "draft">("all");
  const [deleteTargetDept, setDeleteTargetDept] = useState<{ id: string; name: string } | null>(null);
  const [deptSheetOpen, setDeptSheetOpen] = useState(false);
  const [savingDept, setSavingDept] = useState(false);
  const [syncingDepts, setSyncingDepts] = useState(false);
  const [editingDept, setEditingDept] = useState<any | null>(null);
  const [deptActiveTab, setDeptActiveTab] = useState("hero");
  const [deptEditorMode, setDeptEditorMode] = useState<"visual" | "raw">("visual");
  const [deptFormData, setDeptFormData] = useState<DepartmentFormData>(DEFAULT_DEPT_FORM);
  /** True when the open sheet has unsaved modifications (drives the footer indicator + cancel guard). */
  const [deptDirty, setDeptDirty] = useState(false);

  // Doctor Import Dialog
  const [doctorPickerOpen, setDoctorPickerOpen] = useState(false);

  // Draft Auto-Save State
  const [hasDeptDraft, setHasDeptDraft] = useState(false);
  const [draftSavedAt, setDraftSavedAt] = useState<string | null>(null);

  // Quick inputs
  const [featureEnInput, setFeatureEnInput] = useState("");
  const [featureHiInput, setFeatureHiInput] = useState("");

  // Centres State
  const [centres, setCentres] = useState<HospitalCenter[]>([]);
  const [loadingCentres, setLoadingCentres] = useState(true);
  const [centreSheetOpen, setCentreSheetOpen] = useState(false);
  const [editingCentre, setEditingCentre] = useState<HospitalCenter | null>(null);
  const [savingCentre, setSavingCentre] = useState(false);
  const [centreFormData, setCentreFormData] = useState<Partial<HospitalCenter>>({});

  // -------------------------------------------------------------
  // Load Departments & Doctors
  // -------------------------------------------------------------
  const loadDepartments = useCallback(async (forceSync = false) => {
    try {
      if (forceSync) setSyncingDepts(true);
      else setLoadingDepts(true);

      const url = forceSync ? "/api/admin/departments?sync=true" : "/api/admin/departments";
      const [deptRes, docRes] = await Promise.all([
        fetch(url),
        fetch("/api/admin/doctors"),
      ]);

      const deptJson = await deptRes.json();
      const docJson = await docRes.json();

      if (deptJson.success) {
        setDepartments(deptJson.departments || []);
        if (forceSync) {
          toast.success("Synchronized all departments with full specialists team and data from norms!");
        }
      }
      if (docJson.success) {
        setDoctorsList(docJson.doctors || []);
      }
    } catch {
      toast.error("Failed to load departments");
    } finally {
      setLoadingDepts(false);
      setSyncingDepts(false);
    }
  }, []);

  const loadCentres = useCallback(async () => {
    try {
      setLoadingCentres(true);
      const res = await fetch("/api/admin/centers");
      const json = await res.json();
      if (json.success) {
        setCentres(json.centers || []);
      }
    } catch {
      toast.error("Failed to load centres");
    } finally {
      setLoadingCentres(false);
    }
  }, []);

  useEffect(() => {
    loadDepartments();
    loadCentres();
  }, [loadDepartments, loadCentres]);

  // Check LocalStorage Draft on Mount
  useEffect(() => {
    try {
      const saved = localStorage.getItem(LOCAL_STORAGE_DEPT_DRAFT_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed && parsed.data && parsed.savedAt) {
          setHasDeptDraft(true);
          setDraftSavedAt(
            new Date(parsed.savedAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
          );
        }
      }
    } catch {
      // ignore
    }
  }, []);

  const handleDeptFormChange = (updated: DepartmentFormData) => {
    setDeptFormData(updated);
    setDeptDirty(true);
    try {
      localStorage.setItem(
        LOCAL_STORAGE_DEPT_DRAFT_KEY,
        JSON.stringify({ data: updated, savedAt: new Date().toISOString() })
      );
      setHasDeptDraft(true);
      setDraftSavedAt(new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }));
    } catch {
      // ignore
    }
  };

  const clearDeptDraft = () => {
    try {
      localStorage.removeItem(LOCAL_STORAGE_DEPT_DRAFT_KEY);
      setHasDeptDraft(false);
      setDraftSavedAt(null);
      toast.info("Saved draft cleared");
    } catch {
      // ignore
    }
  };

  /**
   * Bilingual patcher used by the dedicated Medical Services page editors
   * (administrative / patient-care / tpa-insurance / specialized).
   */
  const patchPageContent = (lo: "en" | "hi", next: any) => {
    const base = { en: deptFormData.pageContent?.en ?? {}, hi: deptFormData.pageContent?.hi ?? {} };
    handleDeptFormChange({
      ...deptFormData,
      pageContent: { ...base, [lo]: next },
    });
  };

  // -------------------------------------------------------------
  // Open Department Create / Edit Sheet
  // -------------------------------------------------------------
  const openCreateDeptSheet = () => {
    setEditingDept(null);
    const isDedicatedFilter = DEDICATED_PAGE_TYPES.includes(categoryFilter);
    const initialCategory: "clinical" | "diagnostic" | "support" =
      categoryFilter === "support"
        ? "support"
        : categoryFilter === "diagnostic"
        ? "diagnostic"
        : isDedicatedFilter
        ? "support"
        : "clinical";

    setDeptFormData({
      ...DEFAULT_DEPT_FORM,
      category: initialCategory,
      pageType: isDedicatedFilter ? categoryFilter : initialCategory === "diagnostic" ? "diagnostic" : "",
      pageContent: isDedicatedFilter ? seedDedicatedContent(categoryFilter, "") : null,
      order: departments.length + 1,
    });
    setDeptActiveTab(
      firstTabForType(
        isDedicatedFilter ? categoryFilter : initialCategory === "diagnostic" ? "diagnostic" : "",
        "",
        initialCategory
      )
    );
    setDeptDirty(false);
    setDeptSheetOpen(true);
  };

  /**
   * GLOBAL Department Type switch handler — used by the sheet-header switcher
   * so the type can be changed from any tab (not only the Basic Info tab).
   */
  const handleDeptTypeChange = (val: string) => {
    const dedicated = DEDICATED_PAGE_TYPES.includes(val) || val === "diagnostic";
    const newCat: "clinical" | "diagnostic" | "support" =
      val === "clinical" || val === "diagnostic" || val === "support" ? (val as any) : "support";
    const isDedicatedType = DEDICATED_PAGE_TYPES.includes(val);
    handleDeptFormChange({
      ...deptFormData,
      category: newCat,
      pageType: dedicated ? val : "",
      /* Auto-seed full en+hi content when switching to a dedicated type with no content yet */
      pageContent: isDedicatedType && !deptFormData.pageContent
        ? seedDedicatedContent(val, deptFormData.slug)
        : deptFormData.pageContent,
    });
    setDeptActiveTab(
      dedicated
        ? firstTabForType(val, deptFormData.slug, newCat)
        : val === "support"
        ? "support-hero"
        : "hero"
    );
  };

  const openEditDeptSheet = (dept: any) => {
    setEditingDept(dept);
    const sData = dept.supportService || {};

    const supportServicesList: SupportServiceOfferItem[] = (sData.services || []).map((s: any, idx: number) => ({
      id: s.id || `s-${idx + 1}`,
      titleEn: s.titleEn || s.title || "",
      titleHi: s.titleHi || s.title || "",
      descriptionEn: s.descriptionEn || s.description || "",
      descriptionHi: s.descriptionHi || s.description || "",
      iconKey: s.iconKey || "FaPills",
    }));

    const supportWhyChooseItems: SupportWhyChooseItem[] = (sData.whyChoose?.items || []).map((w: any, idx: number) => ({
      badge: w.badge || String(idx + 1),
      titleEn: w.titleEn || w.title || "",
      titleHi: w.titleHi || w.title || "",
      descriptionEn: w.descriptionEn || w.description || "",
      descriptionHi: w.descriptionHi || w.description || "",
    }));

    const supportGuidelinesTipsEn: string[] = sData.preparationGuidelines?.tipsEn || sData.preparationTips || [];
    const supportGuidelinesTipsHi: string[] = sData.preparationGuidelines?.tipsHi || sData.preparationTips || [];

    const supportFaqsItems: SupportFaqItem[] = (sData.faqs?.items || sData.faqs || []).map((f: any) => ({
      questionEn: f.questionEn || f.question || "",
      questionHi: f.questionHi || f.question || "",
      answerEn: f.answerEn || f.answer || "",
      answerHi: f.answerHi || f.answer || "",
    }));

    const supportCtaButtons: SupportCTAButton[] = (sData.cta?.buttons || []).map((b: any) => ({
      textEn: b.textEn || b.text || "",
      textHi: b.textHi || b.text || "",
      variant: b.variant || "default",
      href: b.href || "/contact",
    }));

    setDeptFormData({
      _id: dept._id,
      slug: dept.slug || "",
      nameEn: dept.nameEn || "",
      nameHi: dept.nameHi || "",
      category: dept.category || "clinical",
      pageType: dept.pageType || "",
      pageContent:
        dept.pageContent ||
        (DEDICATED_PAGE_TYPES.includes(dept.pageType || "")
          ? seedDedicatedContent(dept.pageType, dept.slug || "")
          : null),
      icon: dept.icon || "Stethoscope",
      heroImage: dept.heroImage || "",
      bannerImage: dept.bannerImage || "",
      bannerImageMobile: dept.bannerImageMobile || "",
      heroTitleEn: dept.heroTitleEn || "",
      heroTitleHi: dept.heroTitleHi || "",
      heroSubtitleEn: dept.heroSubtitleEn || "",
      heroSubtitleHi: dept.heroSubtitleHi || "",
      shortDescriptionEn: dept.shortDescriptionEn || "",
      shortDescriptionHi: dept.shortDescriptionHi || "",
      themeBgClass: dept.themeBgClass || "bg-linear-to-br from-blue-50/50 via-white to-blue-50/80",
      order: dept.order ?? 0,
      isActive: dept.isActive ?? true,
      isFeatured: dept.isFeatured ?? false,
      isDraft: dept.isDraft ?? false,
      overviewTitleEn: dept.overview?.titleEn || "Comprehensive Care Overview",
      overviewTitleHi: dept.overview?.titleHi || "व्यापक देखभाल अवलोकन",
      overviewDescEn: (dept.overview?.descriptionEn || []).join("\n\n"),
      overviewDescHi: (dept.overview?.descriptionHi || []).join("\n\n"),
      additionalSections: (dept.overview?.additionalSections || []).map((sec: any) => ({
        titleEn: sec.titleEn || "",
        titleHi: sec.titleHi || "",
        itemsEn: sec.itemsEn || [],
        itemsHi: sec.itemsHi || [],
      })),
      treatmentsTitleEn: dept.treatments?.titleEn || "Treatments & Procedures",
      treatmentsTitleHi: dept.treatments?.titleHi || "उपचार एवं प्रक्रियाएं",
      treatments:
        (dept.treatments?.items || []).length > 0
          ? dept.treatments.items
          : [{ titleEn: "", titleHi: "", descriptionEn: "", descriptionHi: "" }],
      statsTitleEn: dept.stats?.titleEn || "Department Highlights",
      statsTitleHi: dept.stats?.titleHi || "प्रमुख उपलब्धियां",
      stats:
        (dept.stats?.items || []).length > 0
          ? dept.stats.items
          : [
              { value: "5,000+", labelEn: "Patients Treated Annually", labelHi: "प्रति वर्ष उपचारित मरीज" },
              { value: "98%", labelEn: "Patient Satisfaction", labelHi: "मरीज संतुष्टि दर" },
            ],
      teamTitleEn: dept.team?.titleEn || "Meet Our Specialists",
      teamTitleHi: dept.team?.titleHi || "हमारे विशेषज्ञों से मिलें",
      teamMembers: (dept.team?.members || []).map((m: any) => ({
        nameEn: m.nameEn || "",
        nameHi: m.nameHi || "",
        roleEn: m.roleEn || "",
        roleHi: m.roleHi || "",
        credentialsEn: m.credentialsEn || "",
        credentialsHi: m.credentialsHi || "",
        specialtyEn: m.specialtyEn || "",
        specialtyHi: m.specialtyHi || "",
        image: m.image || "/fallback-image.webp",
      })),
      facilitiesTitleEn: dept.facilities?.titleEn || "Advanced Facilities",
      facilitiesTitleHi: dept.facilities?.titleHi || "उन्नत सुविधाएं",
      facilitiesDescEn: dept.facilities?.descriptionEn || "",
      facilitiesDescHi: dept.facilities?.descriptionHi || "",
      facilitiesFeaturesEn: dept.facilities?.featuresEn || [],
      facilitiesFeaturesHi: dept.facilities?.featuresHi || [],
      facilitiesImage: dept.facilities?.image || "",
      researchTitleEn: dept.research?.titleEn || "Research & Clinical Innovations",
      researchTitleHi: dept.research?.titleHi || "अनुसंधान एवं नवाचार",
      researchItems: (dept.research?.items || []).map((r: any) => ({
        titleEn: r.titleEn || "",
        titleHi: r.titleHi || "",
        contentEn: r.contentEn || "",
        contentHi: r.contentHi || "",
        icon: r.icon || "flask",
      })),
      testimonialsTitleEn: dept.testimonials?.titleEn || "Patient Experiences",
      testimonialsTitleHi: dept.testimonials?.titleHi || "मरीज के अनुभव",
      testimonialsItems: (dept.testimonials?.items || []).map((t: any) => ({
        quoteEn: t.quoteEn || "",
        quoteHi: t.quoteHi || "",
        authorEn: t.authorEn || "",
        authorHi: t.authorHi || "",
        image: t.image || "/fallback-image.webp",
      })),
      ctaTitleEn: dept.cta?.titleEn || "Schedule a Consultation",
      ctaTitleHi: dept.cta?.titleHi || "परामर्श का समय निर्धारित करें",
      ctaSubtitleEn: dept.cta?.subtitleEn || "Our team of super-specialists is ready to assist you.",
      ctaSubtitleHi: dept.cta?.subtitleHi || "हमारे सुपर-विशेषज्ञों की टीम आपकी सहायता के लिए तैयार है।",
      ctaButtonTextEn: dept.cta?.buttonTextEn || "Book Appointment",
      ctaButtonTextHi: dept.cta?.buttonTextHi || "अपॉइंटमेंट बुक करें",

      // Support Service specific fields
      supportServicesList: supportServicesList.length > 0 ? supportServicesList : DEFAULT_DEPT_FORM.supportServicesList,
      supportWhyChooseTitleEn: sData.whyChoose?.titleEn || sData.whyChoose?.title || "Why Choose Us?",
      supportWhyChooseTitleHi: sData.whyChoose?.titleHi || sData.whyChoose?.title || "हमें क्यों चुनें?",
      supportWhyChooseItems: supportWhyChooseItems.length > 0 ? supportWhyChooseItems : DEFAULT_DEPT_FORM.supportWhyChooseItems,
      supportGuidelinesTitleEn: sData.preparationGuidelines?.titleEn || "Preparation Guidelines",
      supportGuidelinesTitleHi: sData.preparationGuidelines?.titleHi || "तैयारी संबंधी दिशानिर्देश",
      supportGuidelinesTipsEn: supportGuidelinesTipsEn.length > 0 ? supportGuidelinesTipsEn : DEFAULT_DEPT_FORM.supportGuidelinesTipsEn,
      supportGuidelinesTipsHi: supportGuidelinesTipsHi.length > 0 ? supportGuidelinesTipsHi : DEFAULT_DEPT_FORM.supportGuidelinesTipsHi,
      supportFaqsTitleEn: sData.faqs?.titleEn || "FAQs",
      supportFaqsTitleHi: sData.faqs?.titleHi || "अक्सर पूछे जाने वाले प्रश्न",
      supportFaqsItems: supportFaqsItems.length > 0 ? supportFaqsItems : DEFAULT_DEPT_FORM.supportFaqsItems,
      supportCtaTitleEn: sData.cta?.titleEn || dept.nameEn || "",
      supportCtaTitleHi: sData.cta?.titleHi || dept.nameHi || "",
      supportCtaDescEn: sData.cta?.descriptionEn || sData.cta?.description || dept.shortDescriptionEn || "",
      supportCtaDescHi: sData.cta?.descriptionHi || sData.cta?.description || dept.shortDescriptionHi || "",
      supportCtaButtons: supportCtaButtons.length >= 2 ? supportCtaButtons : DEFAULT_DEPT_FORM.supportCtaButtons,
    });
    setDeptActiveTab(
      firstTabForType(dept.pageType || "", dept.slug || "", dept.category || "clinical")
    );
    setDeptDirty(false);
    setDeptSheetOpen(true);
  };

  // Import doctor from Doctors registry into Team
  const importDoctorToTeam = (doc: any) => {
    const newMember: TeamMemberItem = {
      nameEn: doc.nameEn || "",
      nameHi: doc.nameHi || "",
      roleEn: doc.designationEn || doc.departmentEn || "Super Specialist",
      roleHi: doc.designationHi || doc.departmentHi || "सुपर स्पेशलिस्ट",
      credentialsEn: doc.qualificationEn || "",
      credentialsHi: doc.qualificationHi || "",
      specialtyEn: doc.departmentEn || deptFormData.nameEn,
      specialtyHi: doc.departmentHi || deptFormData.nameHi,
      image: doc.image || "/fallback-image.webp",
    };

    handleDeptFormChange({
      ...deptFormData,
      teamMembers: [...deptFormData.teamMembers, newMember],
    });
    setDoctorPickerOpen(false);
    toast.success(`Added ${doc.nameEn} to Department Specialists team!`);
  };

  // -------------------------------------------------------------
  // Save Department
  // -------------------------------------------------------------
  const handleSaveDepartment = async (asDraft = false) => {
    if (!deptFormData.slug.trim() || !deptFormData.nameEn.trim()) {
      toast.error("Department slug and English name are required.");
      return;
    }

    try {
      setSavingDept(true);

      const payload = {
        _id: editingDept?._id,
        slug: deptFormData.slug.trim().toLowerCase(),
        nameEn: deptFormData.nameEn.trim(),
        nameHi: deptFormData.nameHi.trim() || deptFormData.nameEn.trim(),
        category: deptFormData.category,
        pageType: deptFormData.pageType || "",
        pageContent: deptFormData.pageContent || null,
        icon: deptFormData.icon || "Stethoscope",
        heroImage: deptFormData.heroImage || "",
        bannerImage: deptFormData.bannerImage || "",
        bannerImageMobile: deptFormData.bannerImageMobile || "",
        heroTitleEn: deptFormData.heroTitleEn || "",
        heroTitleHi: deptFormData.heroTitleHi || "",
        heroSubtitleEn: deptFormData.heroSubtitleEn || "",
        heroSubtitleHi: deptFormData.heroSubtitleHi || "",
        shortDescriptionEn: deptFormData.shortDescriptionEn || "",
        shortDescriptionHi: deptFormData.shortDescriptionHi || "",
        themeBgClass: deptFormData.themeBgClass || "",
        order: Number(deptFormData.order) || 0,
        isActive: deptFormData.isActive,
        isFeatured: deptFormData.isFeatured,
        isDraft: asDraft,
        overview: {
          titleEn: deptFormData.overviewTitleEn,
          titleHi: deptFormData.overviewTitleHi,
          descriptionEn: deptFormData.overviewDescEn.split("\n\n").map((s) => s.trim()).filter(Boolean),
          descriptionHi: deptFormData.overviewDescHi.split("\n\n").map((s) => s.trim()).filter(Boolean),
          additionalSections: deptFormData.additionalSections,
        },
        treatments: {
          titleEn: deptFormData.treatmentsTitleEn,
          titleHi: deptFormData.treatmentsTitleHi,
          items: deptFormData.treatments.filter((t) => t.titleEn.trim() || t.titleHi.trim()),
        },
        stats: {
          titleEn: deptFormData.statsTitleEn,
          titleHi: deptFormData.statsTitleHi,
          items: deptFormData.stats.filter((s) => s.value.trim() || s.labelEn.trim()),
        },
        team: {
          titleEn: deptFormData.teamTitleEn,
          titleHi: deptFormData.teamTitleHi,
          members: deptFormData.teamMembers.filter((m) => m.nameEn.trim()),
        },
        facilities: {
          titleEn: deptFormData.facilitiesTitleEn,
          titleHi: deptFormData.facilitiesTitleHi,
          descriptionEn: deptFormData.facilitiesDescEn,
          descriptionHi: deptFormData.facilitiesDescHi,
          featuresEn: deptFormData.facilitiesFeaturesEn,
          featuresHi: deptFormData.facilitiesFeaturesHi,
          image: deptFormData.facilitiesImage,
        },
        research: {
          titleEn: deptFormData.researchTitleEn,
          titleHi: deptFormData.researchTitleHi,
          items: deptFormData.researchItems.filter((r) => r.titleEn.trim()),
        },
        testimonials: {
          titleEn: deptFormData.testimonialsTitleEn,
          titleHi: deptFormData.testimonialsTitleHi,
          items: deptFormData.testimonialsItems.filter((t) => t.authorEn.trim() || t.quoteEn.trim()),
        },
        cta: {
          titleEn: deptFormData.ctaTitleEn,
          titleHi: deptFormData.ctaTitleHi,
          subtitleEn: deptFormData.ctaSubtitleEn,
          subtitleHi: deptFormData.ctaSubtitleHi,
          buttonTextEn: deptFormData.ctaButtonTextEn,
          buttonTextHi: deptFormData.ctaButtonTextHi,
        },
        supportService:
          deptFormData.category === "support" &&
          !["administrative", "patient-care", "tpa-insurance", "specialized"].includes(deptFormData.pageType)
            ? {
                services: (deptFormData.supportServicesList || []).map((s, idx) => ({
                  id: s.id || `s-${idx + 1}`,
                  titleEn: s.titleEn,
                  titleHi: s.titleHi || s.titleEn,
                  descriptionEn: s.descriptionEn,
                  descriptionHi: s.descriptionHi || s.descriptionEn,
                  iconKey: s.iconKey || "FaPills",
                  detailsEn: s.descriptionEn,
                  detailsHi: s.descriptionHi || s.descriptionEn,
                })),
                preparationGuidelines: {
                  titleEn: deptFormData.supportGuidelinesTitleEn || "Preparation Guidelines",
                  titleHi: deptFormData.supportGuidelinesTitleHi || "तैयारी संबंधी दिशानिर्देश",
                  tipsEn: deptFormData.supportGuidelinesTipsEn || [],
                  tipsHi: deptFormData.supportGuidelinesTipsHi || [],
                },
                whyChoose: {
                  titleEn: deptFormData.supportWhyChooseTitleEn || "Why Choose Us?",
                  titleHi: deptFormData.supportWhyChooseTitleHi || "हमें क्यों चुनें?",
                  items: (deptFormData.supportWhyChooseItems || []).map((w, idx) => ({
                    badge: w.badge || String(idx + 1),
                    titleEn: w.titleEn,
                    titleHi: w.titleHi || w.titleEn,
                    descriptionEn: w.descriptionEn,
                    descriptionHi: w.descriptionHi || w.descriptionEn,
                  })),
                },
                faqs: {
                  titleEn: deptFormData.supportFaqsTitleEn || "FAQs",
                  titleHi: deptFormData.supportFaqsTitleHi || "अक्सर पूछे जाने वाले प्रश्न",
                  items: (deptFormData.supportFaqsItems || []).map((f) => ({
                    questionEn: f.questionEn,
                    questionHi: f.questionHi || f.questionEn,
                    answerEn: f.answerEn,
                    answerHi: f.answerHi || f.answerEn,
                  })),
                },
                cta: {
                  titleEn: deptFormData.supportCtaTitleEn || deptFormData.nameEn,
                  titleHi: deptFormData.supportCtaTitleHi || deptFormData.nameHi || deptFormData.nameEn,
                  descriptionEn: deptFormData.supportCtaDescEn || deptFormData.shortDescriptionEn || "",
                  descriptionHi: deptFormData.supportCtaDescHi || deptFormData.shortDescriptionHi || "",
                  buttons:
                    deptFormData.supportCtaButtons && deptFormData.supportCtaButtons.length >= 2
                      ? deptFormData.supportCtaButtons
                      : [
                          {
                            textEn: "Emergency Meds: +91 7234006595",
                            textHi: "इमरजेंसी दवाएं: +91 7234006595",
                            variant: "default",
                            href: "tel:+917234006595",
                          },
                          {
                            textEn: "Request Callback",
                            textHi: "कॉलबैक का अनुरोध करें",
                            variant: "outline",
                            href: "/contact",
                          },
                        ],
                },
              }
            : editingDept?.supportService || null,
        ...(editingDept?.seo ? { seo: editingDept.seo } : {}),
      };

      const method = editingDept ? "PUT" : "POST";
      const res = await fetch("/api/admin/departments", {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const json = await res.json();
      if (!res.ok || json.error) {
        throw new Error(json.error || "Failed to save department");
      }

      toast.success(
        editingDept
          ? `${deptFormData.nameEn} updated ${asDraft ? "as Draft" : "and published"}!`
          : `${deptFormData.nameEn} created ${asDraft ? "as Draft" : "successfully"}!`
      );

      clearDeptDraft();
      setDeptDirty(false);
      setDeptSheetOpen(false);
      loadDepartments();
    } catch (err: any) {
      toast.error(err.message || "Error saving department");
    } finally {
      setSavingDept(false);
    }
  };

  const handleDeleteDept = async (id: string, name: string) => {
    try {
      const res = await fetch(`/api/admin/departments?id=${id}`, { method: "DELETE" });
      const json = await res.json();
      if (!res.ok || json.error) throw new Error(json.error || "Failed to delete");
      toast.success(`Department "${name}" deleted.`);
      setDeleteTargetDept(null);
      loadDepartments();
    } catch (err: any) {
      toast.error(err.message || "Failed to delete department");
    }
  };

  // -------------------------------------------------------------
  // Open / Save Centre Sheet
  // -------------------------------------------------------------
  const openEditCentreSheet = (centre: HospitalCenter) => {
    setEditingCentre(centre);
    setCentreFormData({ ...centre });
    setCentreSheetOpen(true);
  };

  const handleSaveCentre = async () => {
    if (!editingCentre?.id) return;
    try {
      setSavingCentre(true);
      const res = await fetch("/api/admin/centers", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: editingCentre.id,
          ...centreFormData,
        }),
      });

      const json = await res.json();
      if (!res.ok || json.error) throw new Error(json.error || "Failed to update centre");

      toast.success(`${centreFormData.nameEn || "Centre"} updated successfully!`);
      setCentreSheetOpen(false);
      loadCentres();
    } catch (err: any) {
      toast.error(err.message || "Failed to update centre");
    } finally {
      setSavingCentre(false);
    }
  };

  // Filtered Departments
  const filteredDepts = departments.filter((d) => {
    const matchesSearch =
      d.nameEn.toLowerCase().includes(searchDept.toLowerCase()) ||
      d.nameHi.includes(searchDept) ||
      d.slug.toLowerCase().includes(searchDept.toLowerCase());

    const matchesCat = categoryFilter === "all" || effectiveDeptType(d) === categoryFilter;
    const matchesStatus =
      statusFilter === "all" ||
      (statusFilter === "draft" && d.isDraft) ||
      (statusFilter === "published" && !d.isDraft);

    return matchesSearch && matchesCat && matchesStatus;
  });

  const deptStats = {
    total: departments.length,
    clinical: departments.filter((d) => effectiveDeptType(d) === "clinical").length,
    diagnostic: departments.filter((d) => effectiveDeptType(d) === "diagnostic").length,
    support: departments.filter((d) => effectiveDeptType(d) === "support").length,
    dedicated: departments.filter((d) => DEDICATED_PAGE_TYPES.includes(d.pageType)).length,
    drafts: departments.filter((d) => d.isDraft).length,
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-12">
      {/* Top Banner & Title */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-2 border-b border-border">
        <div>
          <div className="flex items-center gap-2 text-xs text-muted-foreground mb-1">
            <Hospital className="size-3.5 text-primary" />
            <span>Hospital Operations</span>
            <span>&gt;</span>
            <span className="text-foreground font-medium">Centres &amp; Departments</span>
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground flex items-center gap-2">
            <Building2 className="size-6 text-primary" />
            Centres &amp; Medical Departments Hub
          </h1>
          <p className="text-xs text-muted-foreground mt-0.5">
            Super-speciality clinical departments, specialist oncologist teams, facilities, research, and hospital network centres.
          </p>
        </div>

        {/* View Switcher: Departments vs Centres */}
        <div className="flex items-center gap-2">
          <Tabs value={mainView} onValueChange={(v) => setMainView(v as any)} className="w-auto">
            <TabsList className="bg-muted p-1 h-9">
              <TabsTrigger value="departments" className="text-xs px-3 gap-1.5">
                <Stethoscope className="size-3.5" />
                Departments ({deptStats.total})
              </TabsTrigger>
              <TabsTrigger value="centres" className="text-xs px-3 gap-1.5">
                <Compass className="size-3.5" />
                Hospital Centres ({centres.length})
              </TabsTrigger>
            </TabsList>
          </Tabs>

          {mainView === "departments" && (
            <Button
              size="sm"
              onClick={openCreateDeptSheet}
              className="h-9 gap-1.5 text-xs font-semibold bg-primary text-primary-foreground hover:bg-primary/90"
            >
              <Plus className="size-3.5" /> Post New Department
            </Button>
          )}
        </div>
      </div>

      {/* ======================================================== */}
      {/* VIEW 1: DEPARTMENTS TAB                                  */}
      {/* ======================================================== */}
      {mainView === "departments" && (
        <div className="space-y-5">
          {/* Stat Summary Cards */}
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
            <Card className="border-border bg-card/60 backdrop-blur-xs">
              <CardContent className="p-3.5">
                <div className="text-[11px] text-muted-foreground font-medium">Total Departments</div>
                <div className="text-xl font-bold text-foreground mt-0.5">{deptStats.total}</div>
                <div className="text-[10px] text-primary mt-0.5 font-medium">Live on CMS</div>
              </CardContent>
            </Card>

            <Card className="border-border bg-card/60 backdrop-blur-xs">
              <CardContent className="p-3.5">
                <div className="text-[11px] text-muted-foreground font-medium">Clinical Super-Specialities</div>
                <div className="text-xl font-bold text-foreground mt-0.5">{deptStats.clinical}</div>
                <div className="text-[10px] text-emerald-500 mt-0.5 font-medium">With Specialist Teams</div>
              </CardContent>
            </Card>

            <Card className="border-border bg-card/60 backdrop-blur-xs">
              <CardContent className="p-3.5">
                <div className="text-[11px] text-muted-foreground font-medium">Diagnostic Laboratories</div>
                <div className="text-xl font-bold text-foreground mt-0.5">{deptStats.diagnostic}</div>
                <div className="text-[10px] text-blue-500 mt-0.5 font-medium">Pathology, Imaging, Micro</div>
              </CardContent>
            </Card>

            <Card className="border-border bg-card/60 backdrop-blur-xs">
              <CardContent className="p-3.5">
                <div className="text-[11px] text-muted-foreground font-medium">Support &amp; Day Care</div>
                <div className="text-xl font-bold text-foreground mt-0.5">{deptStats.support}</div>
                <div className="text-[10px] text-amber-500 mt-0.5 font-medium">Pharmacy, Blood Bank</div>
              </CardContent>
            </Card>

            <Card className="border-border bg-card/60 backdrop-blur-xs">
              <CardContent className="p-3.5">
                <div className="text-[11px] text-muted-foreground font-medium">Dedicated Pages</div>
                <div className="text-xl font-bold text-foreground mt-0.5">{deptStats.dedicated}</div>
                <div className="text-[10px] text-indigo-500 mt-0.5 font-medium">Patient Care, TPA, Admin</div>
              </CardContent>
            </Card>

            <Card className="border-border bg-card/60 backdrop-blur-xs">
              <CardContent className="p-3.5">
                <div className="text-[11px] text-muted-foreground font-medium">Draft Departments</div>
                <div className="text-xl font-bold text-foreground mt-0.5">{deptStats.drafts}</div>
                <div className="text-[10px] text-muted-foreground mt-0.5 font-medium">Unpublished</div>
              </CardContent>
            </Card>
          </div>

          {/* Filter Bar & Search */}
          <div className="flex flex-col sm:flex-row items-center justify-between gap-3 p-3 rounded-xl border border-border bg-card/40">
            <div className="relative w-full sm:w-80">
              <Search className="absolute left-3 top-2.5 size-3.5 text-muted-foreground" />
              <Input
                placeholder="Search departments by name or slug..."
                value={searchDept}
                onChange={(e) => setSearchDept(e.target.value)}
                className="pl-8 h-8 text-xs bg-background"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
              <div className="flex flex-wrap items-center gap-1 bg-muted/60 p-0.5 rounded-lg text-xs">
                {DEPT_FILTERS.map((cat) => (
                  <button
                    key={cat}
                    onClick={() => setCategoryFilter(cat)}
                    className={`px-2.5 py-1 rounded-md text-[11px] font-medium transition-all ${
                      categoryFilter === cat
                        ? "bg-primary text-primary-foreground shadow-xs"
                        : "text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    {DEPT_TYPE_LABELS[cat] || cat}
                  </button>
                ))}
              </div>

              <div className="flex items-center gap-1 bg-muted/60 p-0.5 rounded-lg text-xs">
                {(["all", "published", "draft"] as const).map((st) => (
                  <button
                    key={st}
                    onClick={() => setStatusFilter(st)}
                    className={`px-2 py-1 rounded-md text-[11px] font-medium capitalize transition-all ${
                      statusFilter === st
                        ? "bg-background text-foreground shadow-xs font-semibold"
                        : "text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    {st}
                  </button>
                ))}
              </div>

              <Button
                variant="outline"
                size="sm"
                onClick={() => loadDepartments(true)}
                disabled={syncingDepts}
                className="h-8 text-xs gap-1"
                title="Sync all departments, teams, research & testimonials from norms JSON"
              >
                <RefreshCw className={`size-3 ${syncingDepts ? "animate-spin" : ""}`} />
                Sync Full Data
              </Button>
            </div>
          </div>

          {/* Department Grid */}
          {loadingDepts ? (
            <div className="flex flex-col items-center justify-center min-h-[35vh] space-y-2">
              <Loader2 className="size-7 animate-spin text-primary" />
              <p className="text-xs text-muted-foreground">Loading departments database...</p>
            </div>
          ) : filteredDepts.length === 0 ? (
            <div className="text-center py-16 border border-dashed border-border rounded-xl bg-card/20">
              <Building2 className="size-10 mx-auto text-muted-foreground/40 mb-2" />
              <p className="text-sm font-medium text-muted-foreground">No departments match your filter criteria.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredDepts.map((dept) => {
                const isDraft = dept.isDraft;
                const deptType = effectiveDeptType(dept);
                const isDedicatedCard = DEDICATED_PAGE_TYPES.includes(deptType);
                const specialistsCount = (dept.team?.members || []).length;
                const researchCount = (dept.research?.items || []).length;
                const testCount = (dept.testimonials?.items || []).length;

                return (
                  <Card
                    key={dept._id || dept.slug}
                    className="border-border hover:border-primary/40 transition-all flex flex-col justify-between overflow-hidden group bg-card"
                  >
                    <CardHeader className="p-4 pb-3 border-b border-border/50 bg-muted/20">
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-center gap-2.5">
                          <div className={`size-9 rounded-lg flex items-center justify-center shrink-0 ${
                            deptType === "support"
                              ? "bg-blue-500/10 text-blue-600"
                              : deptType === "diagnostic"
                              ? "bg-purple-500/10 text-purple-600"
                              : isDedicatedCard
                              ? "bg-indigo-500/10 text-indigo-600"
                              : "bg-primary/10 text-primary"
                          }`}>
                            {deptType === "support" ? (
                              <Heart className="size-4" />
                            ) : deptType === "diagnostic" ? (
                              <FlaskConical className="size-4" />
                            ) : isDedicatedCard ? (
                              <Layers className="size-4" />
                            ) : (
                              <Stethoscope className="size-4" />
                            )}
                          </div>
                          <div>
                            <CardTitle className="text-sm font-bold text-foreground leading-snug">
                              {dept.nameEn}
                            </CardTitle>
                            <div className="text-xs text-muted-foreground mt-0.5">{dept.nameHi}</div>
                          </div>
                        </div>

                        <Badge
                          variant={isDraft ? "outline" : "default"}
                          className={`text-[10px] px-2 py-0.5 shrink-0 capitalize ${
                            isDraft
                              ? "bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/30"
                              : "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/30"
                          }`}
                        >
                          {isDraft ? "Draft" : "Published"}
                        </Badge>
                      </div>
                    </CardHeader>

                    <CardContent className="p-4 pt-3 flex-1 flex flex-col justify-between space-y-3">
                      <div className="space-y-2.5">
                        <div className="flex items-center gap-2 text-[11px] text-muted-foreground">
                          <Badge
                            variant="secondary"
                            className={`text-[10px] uppercase font-mono px-1.5 py-0 ${
                              deptType === "support"
                                ? "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300"
                                : isDedicatedCard
                                ? "bg-indigo-100 text-indigo-800 dark:bg-indigo-900/30 dark:text-indigo-300"
                                : ""
                            }`}
                          >
                            {deptType}
                          </Badge>
                          <span className="truncate font-mono">
                            {dept.slug === "specialized-services" ? "/services/specialized-services" :
                             deptType === "support" ? `/services/${dept.slug}` :
                             isDedicatedCard && deptType === "administrative" ? `/services/${dept.slug}` :
                             isDedicatedCard ? `/patient-care/${dept.slug}` :
                             `/services/${dept.slug}`}
                          </span>
                        </div>

                        <p className="text-xs text-muted-foreground line-clamp-2 leading-relaxed">
                          {dept.shortDescriptionEn ||
                            (deptType === "support"
                              ? "Dedicated hospital support and day care service unit."
                              : isDedicatedCard
                              ? `Managed ${DEPT_TYPE_LABELS[deptType] || deptType} page — edited via its dedicated form.`
                              : "Super-speciality clinical department with advanced diagnosis and treatment facilities.")}
                        </p>

                        {/* Badges for sections */}
                        {isDedicatedCard ? (
                          <div className="flex flex-wrap items-center gap-1.5 pt-1 text-[11px]">
                            <Badge variant="outline" className="text-[10px] gap-1 bg-indigo-500/10 text-indigo-600 border-indigo-500/30">
                              <Layers className="size-3" /> Dedicated Page
                            </Badge>
                            <Badge variant="outline" className="text-[10px] gap-1 bg-muted/40 text-muted-foreground">
                              <Sparkles className="size-3" /> {DEPT_TYPE_LABELS[deptType] || deptType}
                            </Badge>
                          </div>
                        ) : deptType === "support" ? (
                          <div className="flex flex-wrap items-center gap-1.5 pt-1 text-[11px]">
                            <Badge variant="outline" className="text-[10px] gap-1 bg-blue-500/10 text-blue-600 border-blue-500/30">
                              <Sparkles className="size-3" /> {(dept.supportService?.services || []).length} Offerings
                            </Badge>
                            <Badge variant="outline" className="text-[10px] gap-1 bg-muted/40 text-muted-foreground">
                              <Award className="size-3" /> {(dept.supportService?.whyChoose?.items || []).length} Highlights
                            </Badge>
                            <Badge variant="outline" className="text-[10px] gap-1 bg-muted/40 text-muted-foreground">
                              <HelpCircle className="size-3" /> {(dept.supportService?.faqs?.items || dept.supportService?.faqs || []).length} FAQs
                            </Badge>
                          </div>
                        ) : (
                          <div className="flex flex-wrap items-center gap-1.5 pt-1 text-[11px]">
                            <Badge variant="outline" className="text-[10px] gap-1 bg-primary/5 text-primary border-primary/20">
                              <Users className="size-3" /> {specialistsCount} Specialists
                            </Badge>
                            <Badge variant="outline" className="text-[10px] gap-1 bg-muted/40 text-muted-foreground">
                              <Activity className="size-3" /> {(dept.treatments?.items || []).length} Procedures
                            </Badge>
                            {researchCount > 0 && (
                              <Badge variant="outline" className="text-[10px] gap-1 bg-muted/40 text-muted-foreground">
                                <FlaskConical className="size-3" /> {researchCount} Studies
                              </Badge>
                            )}
                            {testCount > 0 && (
                              <Badge variant="outline" className="text-[10px] gap-1 bg-muted/40 text-muted-foreground">
                                <MessageSquareQuote className="size-3" /> {testCount} Stories
                              </Badge>
                            )}
                          </div>
                        )}
                      </div>

                      {/* Card Footer Actions */}
                      <div className="pt-2 border-t border-border/40 flex items-center justify-between">
                        <a
                          href={`/services/${dept.slug}`}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1 text-[11px] text-muted-foreground hover:text-primary transition-colors"
                        >
                          <ExternalLink className="size-3" /> Live Page
                        </a>

                        <div className="flex items-center gap-1">
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => openEditDeptSheet(dept)}
                            className="h-7 text-xs px-2.5 gap-1 font-semibold"
                          >
                            <Pencil className="size-3" /> Edit Full Dept
                          </Button>
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => setDeleteTargetDept({ id: dept._id, name: dept.nameEn })}
                            className="size-7 p-0 text-destructive hover:bg-destructive/10"
                            aria-label={`Delete department ${dept.nameEn}`}
                            title="Delete Department"
                          >
                            <Trash2 className="size-3" />
                          </Button>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* ======================================================== */}
      {/* VIEW 2: HOSPITAL CENTRES TAB                             */}
      {/* ======================================================== */}
      {mainView === "centres" && (
        <div className="space-y-5">
          <div className="p-4 rounded-xl border border-border bg-card/40 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h3 className="text-sm font-bold text-foreground flex items-center gap-2">
                <Compass className="size-4 text-primary" />
                Hospital Network Centres (Gorakhpur)
              </h3>
              <p className="text-xs text-muted-foreground mt-0.5">
                Physical hospital branches providing specialized cancer, surgical, and day-care services.
              </p>
            </div>
            <a
              href="/centers/network"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 text-xs text-primary hover:underline font-semibold"
            >
              <ExternalLink className="size-3.5" /> View Public Centres Page
            </a>
          </div>

          {loadingCentres ? (
            <div className="flex flex-col items-center justify-center min-h-[30vh] space-y-2">
              <Loader2 className="size-7 animate-spin text-primary" />
              <p className="text-xs text-muted-foreground">Loading hospital centres...</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {centres.map((c) => (
                <Card key={c.id} className="border-border bg-card overflow-hidden hover:border-primary/50 transition-all flex flex-col justify-between">
                  <CardHeader className="p-5 pb-3 border-b border-border/50 bg-muted/20">
                    <div className="flex items-start justify-between gap-2">
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <Badge variant="outline" className="text-[10px] font-mono px-1.5 py-0 border-primary/30 text-primary">
                            Centre #{c.number || "01"}
                          </Badge>
                          <Badge variant="secondary" className="text-[10px] font-medium">
                            {c.tagEn}
                          </Badge>
                        </div>
                        <CardTitle className="text-base font-bold text-foreground">
                          {c.nameEn}
                        </CardTitle>
                        <div className="text-xs text-muted-foreground">{c.nameHi}</div>
                      </div>

                      <div className="size-10 rounded-xl bg-primary/10 text-primary flex items-center justify-center font-bold text-sm shrink-0">
                        {c.number}
                      </div>
                    </div>
                  </CardHeader>

                  <CardContent className="p-5 pt-4 space-y-4 flex-1 flex flex-col justify-between">
                    <div className="space-y-3">
                      <div className="flex items-start gap-2 text-xs text-muted-foreground">
                        <MapPin className="size-4 text-primary shrink-0 mt-0.5" />
                        <div>
                          <div className="font-medium text-foreground">{c.addressEn}</div>
                          <div className="text-muted-foreground mt-0.5">{c.addressHi}</div>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 text-xs text-muted-foreground">
                        <Phone className="size-3.5 text-primary shrink-0" />
                        <span>Helpline: 07234006597 (24x7 Emergency Available)</span>
                      </div>

                      <p className="text-xs text-muted-foreground leading-relaxed">
                        {c.descriptionEn}
                      </p>

                      {c.mapUrl && (
                        <div className="rounded-lg overflow-hidden border border-border h-36 bg-muted/30">
                          <iframe
                            src={c.mapUrl}
                            title={c.nameEn}
                            className="w-full h-full border-0"
                            loading="lazy"
                          />
                        </div>
                      )}
                    </div>

                    <div className="pt-3 border-t border-border flex items-center justify-between">
                      <span className="text-[11px] text-muted-foreground">
                        Status: <strong className="text-emerald-600 dark:text-emerald-400">Operational</strong>
                      </span>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => openEditCentreSheet(c)}
                        className="h-8 text-xs gap-1.5 font-medium"
                      >
                        <Pencil className="size-3.5" /> Edit Centre Details
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </div>
      )}

      {/* ======================================================== */}
      {/* 60% WIDTH SHEET: COMPREHENSIVE DEPARTMENT EDITOR         */}
      {/* ======================================================== */}
      <Sheet
        open={deptSheetOpen}
        onOpenChange={(open) => {
          /* Guard: prevent accidental discard of unsaved changes via the X / ESC */
          if (!open && deptDirty && !window.confirm("You have unsaved changes. Discard them and close?")) return;
          setDeptSheetOpen(open);
        }}
      >
        <SheetContent
          side="right"
          className="w-full sm:w-[60vw] sm:max-w-[60vw] max-w-[60vw] p-0 flex flex-col h-full overflow-hidden bg-background border-l border-border shadow-2xl"
        >
          {/* Header with Draft Pulse & Visual/Raw Toggle */}
          <SheetHeader className="p-5 pb-3 border-b border-border shrink-0 bg-muted/20">
            <div className="flex flex-wrap items-center justify-between gap-3 pr-8">
              <div>
                <SheetTitle className="text-base font-bold text-foreground flex items-center gap-2">
                  <Building2 className="size-4 text-primary" />
                  {editingDept ? `Edit Department: ${editingDept.nameEn}` : "Add New Medical Department"}
                </SheetTitle>
                <SheetDescription className="text-xs text-muted-foreground mt-0.5">
                  {(() => {
                    const pt = deptFormData.pageType;
                    if (pt === "administrative")
                      return "Manage Administrative Service page: Title, Hero banner, Highlights and Support Desk.";
                    if (pt === "patient-care")
                      return `Manage Patient Care page (/patient-care/${deptFormData.slug || "slug"}): dedicated sections mirrored from the live page.`;
                    if (pt === "tpa-insurance")
                      return "Manage Insurance & TPA page: Hero, Overview, Cashless steps, TPA desk and Empanelled Partners.";
                    if (pt === "specialized")
                      return "Manage Specialized Services tab (ICU / OT / Physiotherapy): identity, stats, services, blocks, why-us and gallery.";
                    return deptFormData.category === "support"
                      ? "Manage Support Service page: Banner, Key Offerings cards, Numbered Why Choose Us, Guidelines & FAQs, and Bottom Actions."
                      : "Complete management of Hero, Specialists Team, Procedures, Facilities, Research, Testimonials, and SEO.";
                  })()}
                </SheetDescription>
              </div>

              <div className="flex items-center gap-2">
                <div className="flex items-center gap-1 bg-muted/70 p-0.5 rounded-lg border border-border">
                  <button
                    type="button"
                    onClick={() => setDeptEditorMode("visual")}
                    className={`px-2.5 py-1 text-xs rounded font-medium flex items-center gap-1.5 transition-all cursor-pointer ${
                      deptEditorMode === "visual"
                        ? "bg-background text-foreground shadow-xs"
                        : "text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    <Sparkles className="size-3.5 text-primary" /> Visual Schema Form
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeptEditorMode("raw")}
                    className={`px-2.5 py-1 text-xs rounded font-medium flex items-center gap-1.5 transition-all cursor-pointer ${
                      deptEditorMode === "raw"
                        ? "bg-background text-foreground shadow-xs"
                        : "text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    <Code2 className="size-3.5 text-primary" /> &lt;/&gt; Raw JSON Editor
                  </button>
                </div>

                {hasDeptDraft && (
                  <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-amber-500/10 border border-amber-500/30 text-[11px] text-amber-600 dark:text-amber-400">
                    <span className="size-1.5 rounded-full bg-amber-500 animate-pulse" />
                    Draft auto-saved ({draftSavedAt})
                  </div>
                )}
              </div>
            </div>

            {/* GLOBAL Department Type switcher — visible from every tab */}
            <div className="pt-3 flex flex-wrap items-center gap-2.5">
              <span className="text-[11px] font-semibold text-muted-foreground">Department Type</span>
              <select
                value={
                  [...DEDICATED_PAGE_TYPES, "diagnostic"].includes(deptFormData.pageType)
                    ? deptFormData.pageType
                    : deptFormData.category
                }
                onChange={(e) => handleDeptTypeChange(e.target.value)}
                className="h-7 px-2 text-xs rounded-md border border-input bg-background text-foreground"
              >
                <option value="clinical">Clinical Super-Speciality</option>
                <option value="diagnostic">Diagnostic Laboratory</option>
                <option value="support">Support &amp; Day Care</option>
                <option value="patient-care">Patient Care Page (dedicated)</option>
                <option value="tpa-insurance">Insurance &amp; TPA Page (dedicated)</option>
                <option value="administrative">Administrative Service Page (dedicated)</option>
                <option value="specialized">Specialized Services Tab (ICU/OT/Physio)</option>
              </select>
              {[...DEDICATED_PAGE_TYPES, "diagnostic"].includes(deptFormData.pageType) && (
                <span className="text-[10px] text-indigo-500 font-medium">
                  Switch any time — tabs below adapt automatically
                </span>
              )}
            </div>

            {/* Navigation Tabs — driven by department page type */}
            <div className="pt-1">
              {(() => {
                const pt = deptFormData.pageType;
                let tabs: Array<{ value: string; label: string }>;
                if (pt === "patient-care") {
                  tabs = PATIENT_CARE_TABS[deptFormData.slug] || PATIENT_CARE_TABS["second-opinion"];
                } else if (pt && PAGE_TYPE_EDITOR[pt]) {
                  tabs = PAGE_TYPE_EDITOR[pt].tabs;
                } else if (pt === "diagnostic") {
                  tabs = [
                    { value: "hero", label: "Basic Info" },
                    { value: "overview", label: "Overview" },
                    { value: "treatments", label: "Tests & Services" },
                    { value: "stats", label: "Highlights" },
                    { value: "facilities", label: "Facilities" },
                    { value: "team", label: "Team" },
                    { value: "media", label: "Media & CTA" },
                  ];
                } else if (deptFormData.category === "support") {
                  tabs = [
                    { value: "support-hero", label: "Banner & Title" },
                    { value: "support-services", label: `Offerings (${deptFormData.supportServicesList?.length || 0})` },
                    { value: "support-why", label: "Why Choose Us" },
                    { value: "support-guidelines", label: "Guidelines & FAQs" },
                    { value: "support-cta", label: "CTA & Actions" },
                  ];
                } else {
                  tabs = [
                    { value: "hero", label: "Basic Info" },
                    { value: "team", label: `Team (${deptFormData.teamMembers.length})` },
                    { value: "overview", label: "Overview" },
                    { value: "treatments", label: "Treatments" },
                    { value: "facilities", label: "Facilities" },
                    { value: "research", label: "Research & Stories" },
                    { value: "media", label: "Media & CTA" },
                  ];
                }
                return (
                  <Tabs value={deptActiveTab} onValueChange={setDeptActiveTab} className="w-full">
                    <TabsList
                      className="w-full h-8 bg-muted p-0.5 text-xs"
                      style={{ gridTemplateColumns: `repeat(${tabs.length}, minmax(0, 1fr))`, display: "grid" }}
                    >
                      {tabs.map((t) => (
                        <TabsTrigger key={t.value} value={t.value} className="text-[11px] py-1 truncate">
                          {t.label}
                        </TabsTrigger>
                      ))}
                    </TabsList>
                  </Tabs>
                );
              })()}
            </div>
          </SheetHeader>

          {/* Sheet Scrollable Body */}
          {deptEditorMode === "raw" ? (
            <div className="flex-1 overflow-y-auto px-6 py-5">
              <RawJsonEditor
                value={deptFormData}
                onChange={(updated) => {
                  setDeptFormData(updated);
                  setDeptDirty(true);
                }}
              />
            </div>
          ) : (
            <div className="flex-1 overflow-y-auto px-6 py-5 space-y-6">
            {(() => {
              const pt = deptFormData.pageType;
              // Dedicated Medical Services page editors (managed via the
              // Department module; each has its own form structure).
              if (pt === "administrative") {
                return (
                  <AdministrativeServiceEditor
                    activeTab={deptActiveTab}
                    deptSlug={deptFormData.slug}
                    contentEn={deptFormData.pageContent?.en || {}}
                    contentHi={deptFormData.pageContent?.hi || {}}
                    onPatch={patchPageContent}
                  />
                );
              }
              if (pt === "patient-care") {
                return (
                  <PatientCareServiceEditor
                    activeTab={deptActiveTab}
                    slug={deptFormData.slug || "second-opinion"}
                    deptSlug={deptFormData.slug}
                    contentEn={deptFormData.pageContent?.en || {}}
                    contentHi={deptFormData.pageContent?.hi || {}}
                    onPatch={patchPageContent}
                  />
                );
              }
              if (pt === "tpa-insurance") {
                return (
                  <TpaInsuranceEditor
                    activeTab={deptActiveTab}
                    deptSlug={deptFormData.slug}
                    contentEn={deptFormData.pageContent?.en || {}}
                    contentHi={deptFormData.pageContent?.hi || {}}
                    onPatch={patchPageContent}
                  />
                );
              }
              if (pt === "specialized") {
                return (
                  <SpecializedServiceEditor
                    activeTab={deptActiveTab}
                    deptSlug={deptFormData.slug}
                    contentEn={deptFormData.pageContent?.en || {}}
                    contentHi={deptFormData.pageContent?.hi || {}}
                    onPatch={patchPageContent}
                  />
                );
              }
              // Diagnostic Laboratory dedicated editor
              if (deptFormData.category === "diagnostic" || pt === "diagnostic") {
                return (
                  <DiagnosticServiceEditor
                    activeTab={deptActiveTab}
                    formData={deptFormData}
                    onChange={handleDeptFormChange}
                    editingDept={editingDept}
                    onPickDoctor={() => setDoctorPickerOpen(true)}
                  />
                );
              }
              return null;
            })() ?? null}
            {deptFormData.category === "support" && !["administrative", "patient-care", "tpa-insurance", "specialized"].includes(deptFormData.pageType) ? (
              <SupportServiceEditor
                activeTab={deptActiveTab}
                onTabChange={setDeptActiveTab}
                formData={deptFormData}
                onChange={handleDeptFormChange}
                editingDept={editingDept}
              />
            ) : null}
            {!["administrative", "patient-care", "tpa-insurance", "specialized"].includes(deptFormData.pageType) &&
            deptFormData.category === "clinical" ? (
              <>
                {/* TAB 1: Basic Info */}
                {deptActiveTab === "hero" && (
                  <div className="space-y-4">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div className="space-y-1.5">
                        <Label className="text-xs font-semibold">Department Slug (URL) *</Label>
                        <Input
                          placeholder="e.g. surgical-oncology"
                          value={deptFormData.slug}
                          onChange={(e) => handleDeptFormChange({ ...deptFormData, slug: e.target.value })}
                          disabled={!!editingDept}
                          className="text-xs h-8 font-mono"
                        />
                        <span className="text-[10px] text-muted-foreground">Permanent unique identifier used in URLs.</span>
                      </div>

                      <div className="space-y-1.5">
                        <Label className="text-xs font-semibold">Department Type</Label>
                        <div className="h-8 px-2.5 flex items-center rounded-md border border-input bg-muted/40 text-xs text-muted-foreground">
                          {DEPT_TYPE_LABELS[deptFormData.pageType || deptFormData.category] || "—"} (change from header)
                        </div>
                      </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <Label className="text-xs font-semibold">Department Name (English) *</Label>
                    <Input
                      placeholder="e.g. Surgical Oncology"
                      value={deptFormData.nameEn}
                      onChange={(e) => handleDeptFormChange({ ...deptFormData, nameEn: e.target.value })}
                      className="text-xs h-8"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <Label className="text-xs font-semibold">Department Name (Hindi) *</Label>
                    <Input
                      placeholder="उदा. सर्जिकल ऑन्कोलॉजी"
                      value={deptFormData.nameHi}
                      onChange={(e) => handleDeptFormChange({ ...deptFormData, nameHi: e.target.value })}
                      className="text-xs h-8"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <Label className="text-xs font-semibold">Hero Heading (English)</Label>
                    <Input
                      placeholder="e.g. Advanced Cancer Surgery &amp; Robotic Resection"
                      value={deptFormData.heroTitleEn}
                      onChange={(e) => handleDeptFormChange({ ...deptFormData, heroTitleEn: e.target.value })}
                      className="text-xs h-8"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <Label className="text-xs font-semibold">Hero Heading (Hindi)</Label>
                    <Input
                      placeholder="उदा. उन्नत कैंसर सर्जरी एवं रोबोटिक रिसेक्शन"
                      value={deptFormData.heroTitleHi}
                      onChange={(e) => handleDeptFormChange({ ...deptFormData, heroTitleHi: e.target.value })}
                      className="text-xs h-8"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <Label className="text-xs font-semibold">Hero Subtitle (English)</Label>
                    <Input
                      placeholder="e.g. Precision oncological surgery led by experienced super-specialists."
                      value={deptFormData.heroSubtitleEn}
                      onChange={(e) => handleDeptFormChange({ ...deptFormData, heroSubtitleEn: e.target.value })}
                      className="text-xs h-8"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <Label className="text-xs font-semibold">Hero Subtitle (Hindi)</Label>
                    <Input
                      placeholder="उदा. अनुभवी सुपर-विशेषज्ञों द्वारा सटीक ऑन्कोलॉजिकल सर्जरी।"
                      value={deptFormData.heroSubtitleHi}
                      onChange={(e) => handleDeptFormChange({ ...deptFormData, heroSubtitleHi: e.target.value })}
                      className="text-xs h-8"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <Label className="text-xs font-semibold">Short Summary (English)</Label>
                    <Textarea
                      placeholder="Brief overview snippet for search cards and listings..."
                      value={deptFormData.shortDescriptionEn}
                      onChange={(e) => handleDeptFormChange({ ...deptFormData, shortDescriptionEn: e.target.value })}
                      className="text-xs min-h-[60px]"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <Label className="text-xs font-semibold">Short Summary (Hindi)</Label>
                    <Textarea
                      placeholder="कार्ड्स और खोज परिणामों के लिए संक्षिप्त विवरण..."
                      value={deptFormData.shortDescriptionHi}
                      onChange={(e) => handleDeptFormChange({ ...deptFormData, shortDescriptionHi: e.target.value })}
                      className="text-xs min-h-[60px]"
                    />
                  </div>
                </div>

                <div className="flex items-center gap-6 pt-2">
                  <label className="flex items-center gap-2 text-xs font-medium cursor-pointer">
                    <input
                      type="checkbox"
                      checked={deptFormData.isActive}
                      onChange={(e) => handleDeptFormChange({ ...deptFormData, isActive: e.target.checked })}
                      className="rounded size-4 text-primary"
                    />
                    Live on Website
                  </label>

                  <label className="flex items-center gap-2 text-xs font-medium cursor-pointer">
                    <input
                      type="checkbox"
                      checked={deptFormData.isFeatured}
                      onChange={(e) => handleDeptFormChange({ ...deptFormData, isFeatured: e.target.checked })}
                      className="rounded size-4 text-primary"
                    />
                    Featured on Homepage
                  </label>
                </div>
              </div>
            )}

            {/* TAB 2: SPECIALIST TEAM (USER HIGHLIGHT) */}
            {deptActiveTab === "team" && (
              <div className="space-y-5">
                <div className="p-4 rounded-xl border border-primary/20 bg-primary/5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <h4 className="text-xs font-bold text-foreground flex items-center gap-2">
                      <Users className="size-4 text-primary" />
                      Department Specialists &amp; Doctors Team
                    </h4>
                    <p className="text-[11px] text-muted-foreground mt-0.5">
                      Add and manage oncologists, consultants, and surgical faculty associated with this department.
                    </p>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      onClick={() => setDoctorPickerOpen(true)}
                      className="h-8 text-xs gap-1.5 bg-background border-primary/30 text-primary hover:bg-primary/10"
                    >
                      <UserPlus className="size-3.5" /> Pick from Doctors Database
                    </Button>

                    <Button
                      type="button"
                      size="sm"
                      onClick={() =>
                        handleDeptFormChange({
                          ...deptFormData,
                          teamMembers: [
                            ...deptFormData.teamMembers,
                            {
                              nameEn: "",
                              nameHi: "",
                              roleEn: "Specialist Consultant",
                              roleHi: "विशेषज्ञ परामर्शदाता",
                              credentialsEn: "",
                              credentialsHi: "",
                              specialtyEn: deptFormData.nameEn,
                              specialtyHi: deptFormData.nameHi,
                              image: "/fallback-image.webp",
                            },
                          ],
                        })
                      }
                      className="h-8 text-xs gap-1"
                    >
                      <Plus className="size-3.5" /> Add Specialist
                    </Button>
                  </div>
                </div>

                {/* Team Section Title */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <Label className="text-xs font-semibold">Specialists Section Title (English)</Label>
                    <Input
                      placeholder="e.g. Meet Our Oncologists"
                      value={deptFormData.teamTitleEn}
                      onChange={(e) => handleDeptFormChange({ ...deptFormData, teamTitleEn: e.target.value })}
                      className="text-xs h-8"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <Label className="text-xs font-semibold">Specialists Section Title (Hindi)</Label>
                    <Input
                      placeholder="उदा. हमारे ऑन्कोलॉजिस्ट से मिलें"
                      value={deptFormData.teamTitleHi}
                      onChange={(e) => handleDeptFormChange({ ...deptFormData, teamTitleHi: e.target.value })}
                      className="text-xs h-8"
                    />
                  </div>
                </div>

                {/* Team Members List */}
                {deptFormData.teamMembers.length === 0 ? (
                  <div className="text-center py-12 border border-dashed border-border rounded-xl bg-muted/20">
                    <Users className="size-8 mx-auto text-muted-foreground/40 mb-2" />
                    <p className="text-xs font-medium text-muted-foreground">No specialists added to this department yet.</p>
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      onClick={() => setDoctorPickerOpen(true)}
                      className="mt-3 text-xs gap-1.5"
                    >
                      <UserPlus className="size-3.5 text-primary" /> Choose from Registered Doctors
                    </Button>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {deptFormData.teamMembers.map((member, idx) => (
                      <div key={idx} className="p-4 rounded-xl border border-border bg-card/60 space-y-3.5">
                        <div className="flex items-center justify-between pb-2 border-b border-border/50">
                          <div className="flex items-center gap-2">
                            <Badge variant="outline" className="text-[10px] font-mono">
                              Specialist #{idx + 1}
                            </Badge>
                            <span className="font-semibold text-xs text-foreground">
                              {member.nameEn || "New Specialist"}
                            </span>
                          </div>

                          <Button
                            type="button"
                            size="sm"
                            variant="ghost"
                            onClick={() =>
                              handleDeptFormChange({
                                ...deptFormData,
                                teamMembers: deptFormData.teamMembers.filter((_, i) => i !== idx),
                              })
                            }
                            className="size-7 p-0 text-destructive hover:bg-destructive/10"
                            title="Remove Doctor"
                          >
                            <Trash2 className="size-3.5" />
                          </Button>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          <div className="space-y-1">
                            <Label className="text-[11px] font-medium">Doctor Name (English) *</Label>
                            <Input
                              placeholder="e.g. Dr. Saurabh Mishra"
                              value={member.nameEn}
                              onChange={(e) => {
                                const updated = [...deptFormData.teamMembers];
                                updated[idx] = { ...updated[idx], nameEn: e.target.value };
                                handleDeptFormChange({ ...deptFormData, teamMembers: updated });
                              }}
                              className="h-8 text-xs"
                            />
                          </div>

                          <div className="space-y-1">
                            <Label className="text-[11px] font-medium">Doctor Name (Hindi)</Label>
                            <Input
                              placeholder="उदा. डॉ. सौरभ मिश्रा"
                              value={member.nameHi}
                              onChange={(e) => {
                                const updated = [...deptFormData.teamMembers];
                                updated[idx] = { ...updated[idx], nameHi: e.target.value };
                                handleDeptFormChange({ ...deptFormData, teamMembers: updated });
                              }}
                              className="h-8 text-xs"
                            />
                          </div>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          <div className="space-y-1">
                            <Label className="text-[11px] font-medium">Role / Title (English)</Label>
                            <Input
                              placeholder="e.g. Chief Medical Oncologist"
                              value={member.roleEn}
                              onChange={(e) => {
                                const updated = [...deptFormData.teamMembers];
                                updated[idx] = { ...updated[idx], roleEn: e.target.value };
                                handleDeptFormChange({ ...deptFormData, teamMembers: updated });
                              }}
                              className="h-8 text-xs"
                            />
                          </div>

                          <div className="space-y-1">
                            <Label className="text-[11px] font-medium">Role / Title (Hindi)</Label>
                            <Input
                              placeholder="उदा. मुख्य मेडिकल ऑन्कोलॉजिस्ट"
                              value={member.roleHi}
                              onChange={(e) => {
                                const updated = [...deptFormData.teamMembers];
                                updated[idx] = { ...updated[idx], roleHi: e.target.value };
                                handleDeptFormChange({ ...deptFormData, teamMembers: updated });
                              }}
                              className="h-8 text-xs"
                            />
                          </div>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          <div className="space-y-1">
                            <Label className="text-[11px] font-medium">Qualifications / Degrees (English)</Label>
                            <Input
                              placeholder="e.g. MBBS (KGMU), MD (Medicine), ECMO, DNB"
                              value={member.credentialsEn}
                              onChange={(e) => {
                                const updated = [...deptFormData.teamMembers];
                                updated[idx] = { ...updated[idx], credentialsEn: e.target.value };
                                handleDeptFormChange({ ...deptFormData, teamMembers: updated });
                              }}
                              className="h-8 text-xs"
                            />
                          </div>

                          <div className="space-y-1">
                            <Label className="text-[11px] font-medium">Qualifications / Degrees (Hindi)</Label>
                            <Input
                              placeholder="उदा. एमबीबीएस, एमडी, ईसीएमओ, डीएनबी"
                              value={member.credentialsHi}
                              onChange={(e) => {
                                const updated = [...deptFormData.teamMembers];
                                updated[idx] = { ...updated[idx], credentialsHi: e.target.value };
                                handleDeptFormChange({ ...deptFormData, teamMembers: updated });
                              }}
                              className="h-8 text-xs"
                            />
                          </div>
                        </div>

                        {/* ImageKit Uploader for Specialist Portrait */}
                        <div className="pt-1">
                          <ImageKitUploader
                            value={member.image}
                            onChange={(val) => {
                              const url = typeof val === "string" ? val : val?.url || "";
                              const updated = [...deptFormData.teamMembers];
                              updated[idx] = { ...updated[idx], image: url };
                              handleDeptFormChange({ ...deptFormData, teamMembers: updated });
                            }}
                            folder="/hospital-cms/doctors"
                            label="Specialist Photo / Portrait"
                            helperText="Recommended: 400x500px portrait."
                            compact
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* TAB 3: Overview */}
            {deptActiveTab === "overview" && (
              <div className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <Label className="text-xs font-semibold">Overview Section Title (English)</Label>
                    <Input
                      placeholder="e.g. Comprehensive Care Overview"
                      value={deptFormData.overviewTitleEn}
                      onChange={(e) => handleDeptFormChange({ ...deptFormData, overviewTitleEn: e.target.value })}
                      className="text-xs h-8"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <Label className="text-xs font-semibold">Overview Section Title (Hindi)</Label>
                    <Input
                      placeholder="उदा. व्यापक देखभाल अवलोकन"
                      value={deptFormData.overviewTitleHi}
                      onChange={(e) => handleDeptFormChange({ ...deptFormData, overviewTitleHi: e.target.value })}
                      className="text-xs h-8"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <Label className="text-xs font-semibold">Overview Paragraphs (English)</Label>
                    <Textarea
                      placeholder="Separate paragraphs with a blank line..."
                      value={deptFormData.overviewDescEn}
                      onChange={(e) => handleDeptFormChange({ ...deptFormData, overviewDescEn: e.target.value })}
                      className="text-xs min-h-[140px]"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <Label className="text-xs font-semibold">Overview Paragraphs (Hindi)</Label>
                    <Textarea
                      placeholder="अनुच्छेदों को एक खाली पंक्ति से अलग करें..."
                      value={deptFormData.overviewDescHi}
                      onChange={(e) => handleDeptFormChange({ ...deptFormData, overviewDescHi: e.target.value })}
                      className="text-xs min-h-[140px]"
                    />
                  </div>
                </div>
              </div>
            )}

            {/* TAB 4: Treatments */}
            {deptActiveTab === "treatments" && (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <Label className="text-xs font-bold text-foreground">Clinical Procedures &amp; Treatments</Label>
                    <p className="text-[11px] text-muted-foreground">List key treatments, surgeries, and therapies provided.</p>
                  </div>
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={() =>
                      handleDeptFormChange({
                        ...deptFormData,
                        treatments: [
                          ...deptFormData.treatments,
                          { titleEn: "", titleHi: "", descriptionEn: "", descriptionHi: "" },
                        ],
                      })
                    }
                    className="h-7 text-xs gap-1"
                  >
                    <Plus className="size-3" /> Add Treatment
                  </Button>
                </div>

                <div className="space-y-3">
                  {deptFormData.treatments.map((tr, idx) => (
                    <div key={idx} className="p-3.5 rounded-xl border border-border bg-card/60 space-y-2.5">
                      <div className="flex items-center justify-between">
                        <Badge variant="outline" className="text-[10px] font-mono">
                          Procedure #{idx + 1}
                        </Badge>
                        {deptFormData.treatments.length > 1 && (
                          <Button
                            type="button"
                            size="sm"
                            variant="ghost"
                            onClick={() =>
                              handleDeptFormChange({
                                ...deptFormData,
                                treatments: deptFormData.treatments.filter((_, i) => i !== idx),
                              })
                            }
                            className="size-6 p-0 text-destructive hover:bg-destructive/10"
                          >
                            <Trash2 className="size-3" />
                          </Button>
                        )}
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <Input
                          placeholder="Treatment Title (English)"
                          value={tr.titleEn}
                          onChange={(e) => {
                            const updated = [...deptFormData.treatments];
                            updated[idx] = { ...updated[idx], titleEn: e.target.value };
                            handleDeptFormChange({ ...deptFormData, treatments: updated });
                          }}
                          className="h-8 text-xs"
                        />
                        <Input
                          placeholder="उपचार का नाम (हिंदी)"
                          value={tr.titleHi}
                          onChange={(e) => {
                            const updated = [...deptFormData.treatments];
                            updated[idx] = { ...updated[idx], titleHi: e.target.value };
                            handleDeptFormChange({ ...deptFormData, treatments: updated });
                          }}
                          className="h-8 text-xs"
                        />
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <Textarea
                          placeholder="Description of procedure (English)..."
                          value={tr.descriptionEn}
                          onChange={(e) => {
                            const updated = [...deptFormData.treatments];
                            updated[idx] = { ...updated[idx], descriptionEn: e.target.value };
                            handleDeptFormChange({ ...deptFormData, treatments: updated });
                          }}
                          className="text-xs min-h-[50px]"
                        />
                        <Textarea
                          placeholder="प्रक्रिया का संक्षिप्त विवरण (हिंदी)..."
                          value={tr.descriptionHi}
                          onChange={(e) => {
                            const updated = [...deptFormData.treatments];
                            updated[idx] = { ...updated[idx], descriptionHi: e.target.value };
                            handleDeptFormChange({ ...deptFormData, treatments: updated });
                          }}
                          className="text-xs min-h-[50px]"
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* TAB 5: Facilities */}
            {deptActiveTab === "facilities" && (
              <div className="space-y-5">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <Label className="text-xs font-semibold">Facilities Heading (English)</Label>
                    <Input
                      placeholder="e.g. Advanced Surgical Suites &amp; Modular OTs"
                      value={deptFormData.facilitiesTitleEn}
                      onChange={(e) => handleDeptFormChange({ ...deptFormData, facilitiesTitleEn: e.target.value })}
                      className="text-xs h-8"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <Label className="text-xs font-semibold">Facilities Heading (Hindi)</Label>
                    <Input
                      placeholder="उदा. उन्नत सर्जिकल सूट एवं मॉड्यूलर ओटी"
                      value={deptFormData.facilitiesTitleHi}
                      onChange={(e) => handleDeptFormChange({ ...deptFormData, facilitiesTitleHi: e.target.value })}
                      className="text-xs h-8"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <Label className="text-xs font-semibold">Facilities Description (English)</Label>
                    <Textarea
                      placeholder="Overview of medical infrastructure..."
                      value={deptFormData.facilitiesDescEn}
                      onChange={(e) => handleDeptFormChange({ ...deptFormData, facilitiesDescEn: e.target.value })}
                      className="text-xs min-h-[70px]"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <Label className="text-xs font-semibold">Facilities Description (Hindi)</Label>
                    <Textarea
                      placeholder="चिकित्सा बुनियादी ढांचे का विवरण..."
                      value={deptFormData.facilitiesDescHi}
                      onChange={(e) => handleDeptFormChange({ ...deptFormData, facilitiesDescHi: e.target.value })}
                      className="text-xs min-h-[70px]"
                    />
                  </div>
                </div>

                {/* Facility Image with ImageKit */}
                <ImageKitUploader
                  value={deptFormData.facilitiesImage}
                  onChange={(val) => {
                    const url = typeof val === "string" ? val : val?.url || "";
                    handleDeptFormChange({ ...deptFormData, facilitiesImage: url });
                  }}
                  folder="/hospital-cms/facilities"
                  label="Department Facility Photo"
                  helperText="Photograph of equipment, labs, or operating rooms."
                />

                {/* Bullet Points */}
                <div className="space-y-2 pt-2 border-t border-border">
                  <Label className="text-xs font-semibold">Equipment / Feature Bullet Points</Label>
                  <div className="flex gap-2">
                    <Input
                      placeholder="Add feature (English)..."
                      value={featureEnInput}
                      onChange={(e) => setFeatureEnInput(e.target.value)}
                      className="h-8 text-xs"
                    />
                    <Input
                      placeholder="हिंदी अनुवाद..."
                      value={featureHiInput}
                      onChange={(e) => setFeatureHiInput(e.target.value)}
                      className="h-8 text-xs"
                    />
                    <Button
                      type="button"
                      size="sm"
                      onClick={() => {
                        if (!featureEnInput.trim()) return;
                        handleDeptFormChange({
                          ...deptFormData,
                          facilitiesFeaturesEn: [...deptFormData.facilitiesFeaturesEn, featureEnInput.trim()],
                          facilitiesFeaturesHi: [
                            ...deptFormData.facilitiesFeaturesHi,
                            featureHiInput.trim() || featureEnInput.trim(),
                          ],
                        });
                        setFeatureEnInput("");
                        setFeatureHiInput("");
                      }}
                      className="h-8 text-xs shrink-0"
                    >
                      Add
                    </Button>
                  </div>

                  <div className="space-y-1.5 pt-1">
                    {deptFormData.facilitiesFeaturesEn.map((feat, idx) => (
                      <div key={idx} className="flex items-center justify-between px-3 py-1.5 rounded-md bg-muted/40 text-xs">
                        <span>
                          {feat} <span className="text-muted-foreground">({deptFormData.facilitiesFeaturesHi[idx]})</span>
                        </span>
                        <Button
                          type="button"
                          size="sm"
                          variant="ghost"
                          onClick={() => {
                            handleDeptFormChange({
                              ...deptFormData,
                              facilitiesFeaturesEn: deptFormData.facilitiesFeaturesEn.filter((_, i) => i !== idx),
                              facilitiesFeaturesHi: deptFormData.facilitiesFeaturesHi.filter((_, i) => i !== idx),
                            });
                          }}
                          className="size-5 p-0 text-destructive"
                        >
                          <X className="size-3" />
                        </Button>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* TAB 6: Research & Testimonials */}
            {deptActiveTab === "research" && (
              <div className="space-y-6">
                {/* Research Section */}
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <Label className="text-xs font-bold text-foreground">Clinical Research &amp; Innovations</Label>
                      <p className="text-[11px] text-muted-foreground">Clinical trials, novel therapies, and academic studies.</p>
                    </div>
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      onClick={() =>
                        handleDeptFormChange({
                          ...deptFormData,
                          researchItems: [
                            ...deptFormData.researchItems,
                            { titleEn: "", titleHi: "", contentEn: "", contentHi: "", icon: "flask" },
                          ],
                        })
                      }
                      className="h-7 text-xs gap-1"
                    >
                      <Plus className="size-3" /> Add Research Item
                    </Button>
                  </div>

                  <div className="space-y-3">
                    {deptFormData.researchItems.map((resItem, idx) => (
                      <div key={idx} className="p-3.5 rounded-xl border border-border bg-card/60 space-y-2.5">
                        <div className="flex items-center justify-between">
                          <Badge variant="outline" className="text-[10px] font-mono">
                            Research #{idx + 1}
                          </Badge>
                          <Button
                            type="button"
                            size="sm"
                            variant="ghost"
                            onClick={() =>
                              handleDeptFormChange({
                                ...deptFormData,
                                researchItems: deptFormData.researchItems.filter((_, i) => i !== idx),
                              })
                            }
                            className="size-6 p-0 text-destructive hover:bg-destructive/10"
                          >
                            <Trash2 className="size-3" />
                          </Button>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          <Input
                            placeholder="Study Title (English)"
                            value={resItem.titleEn}
                            onChange={(e) => {
                              const updated = [...deptFormData.researchItems];
                              updated[idx] = { ...updated[idx], titleEn: e.target.value };
                              handleDeptFormChange({ ...deptFormData, researchItems: updated });
                            }}
                            className="h-8 text-xs"
                          />
                          <Input
                            placeholder="शोध शीर्षक (हिंदी)"
                            value={resItem.titleHi}
                            onChange={(e) => {
                              const updated = [...deptFormData.researchItems];
                              updated[idx] = { ...updated[idx], titleHi: e.target.value };
                              handleDeptFormChange({ ...deptFormData, researchItems: updated });
                            }}
                            className="h-8 text-xs"
                          />
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          <Textarea
                            placeholder="Clinical study content / findings (English)..."
                            value={resItem.contentEn}
                            onChange={(e) => {
                              const updated = [...deptFormData.researchItems];
                              updated[idx] = { ...updated[idx], contentEn: e.target.value };
                              handleDeptFormChange({ ...deptFormData, researchItems: updated });
                            }}
                            className="text-xs min-h-[50px]"
                          />
                          <Textarea
                            placeholder="शोध का विवरण (हिंदी)..."
                            value={resItem.contentHi}
                            onChange={(e) => {
                              const updated = [...deptFormData.researchItems];
                              updated[idx] = { ...updated[idx], contentHi: e.target.value };
                              handleDeptFormChange({ ...deptFormData, researchItems: updated });
                            }}
                            className="text-xs min-h-[50px]"
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Patient Testimonials */}
                <div className="pt-4 border-t border-border space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <Label className="text-xs font-bold text-foreground">Patient Stories &amp; Testimonials</Label>
                      <p className="text-[11px] text-muted-foreground">Stories of patients treated in this department.</p>
                    </div>
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      onClick={() =>
                        handleDeptFormChange({
                          ...deptFormData,
                          testimonialsItems: [
                            ...deptFormData.testimonialsItems,
                            { quoteEn: "", quoteHi: "", authorEn: "", authorHi: "", image: "/fallback-image.webp" },
                          ],
                        })
                      }
                      className="h-7 text-xs gap-1"
                    >
                      <Plus className="size-3" /> Add Patient Story
                    </Button>
                  </div>

                  <div className="space-y-3">
                    {deptFormData.testimonialsItems.map((story, idx) => (
                      <div key={idx} className="p-3.5 rounded-xl border border-border bg-card/60 space-y-2.5">
                        <div className="flex items-center justify-between">
                          <Badge variant="outline" className="text-[10px] font-mono">
                            Story #{idx + 1}
                          </Badge>
                          <Button
                            type="button"
                            size="sm"
                            variant="ghost"
                            onClick={() =>
                              handleDeptFormChange({
                                ...deptFormData,
                                testimonialsItems: deptFormData.testimonialsItems.filter((_, i) => i !== idx),
                              })
                            }
                            className="size-6 p-0 text-destructive hover:bg-destructive/10"
                          >
                            <Trash2 className="size-3" />
                          </Button>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          <Input
                            placeholder="Patient / Family Name (English)"
                            value={story.authorEn}
                            onChange={(e) => {
                              const updated = [...deptFormData.testimonialsItems];
                              updated[idx] = { ...updated[idx], authorEn: e.target.value };
                              handleDeptFormChange({ ...deptFormData, testimonialsItems: updated });
                            }}
                            className="h-8 text-xs"
                          />
                          <Input
                            placeholder="मरीज का नाम (हिंदी)"
                            value={story.authorHi}
                            onChange={(e) => {
                              const updated = [...deptFormData.testimonialsItems];
                              updated[idx] = { ...updated[idx], authorHi: e.target.value };
                              handleDeptFormChange({ ...deptFormData, testimonialsItems: updated });
                            }}
                            className="h-8 text-xs"
                          />
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          <Textarea
                            placeholder="Patient Quote / Experience (English)..."
                            value={story.quoteEn}
                            onChange={(e) => {
                              const updated = [...deptFormData.testimonialsItems];
                              updated[idx] = { ...updated[idx], quoteEn: e.target.value };
                              handleDeptFormChange({ ...deptFormData, testimonialsItems: updated });
                            }}
                            className="text-xs min-h-[50px]"
                          />
                          <Textarea
                            placeholder="मरीज का अनुभव (हिंदी)..."
                            value={story.quoteHi}
                            onChange={(e) => {
                              const updated = [...deptFormData.testimonialsItems];
                              updated[idx] = { ...updated[idx], quoteHi: e.target.value };
                              handleDeptFormChange({ ...deptFormData, testimonialsItems: updated });
                            }}
                            className="text-xs min-h-[50px]"
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* TAB 7: Media & SEO */}
            {deptActiveTab === "media" && (
              <div className="space-y-6">
                {/* ImageKit Media Uploads */}
                <div className="space-y-4">
                  <div className="p-3.5 rounded-xl border border-border bg-muted/20">
                    <div className="flex items-center gap-2 mb-1">
                      <Sparkles className="size-4 text-primary" />
                      <h4 className="text-xs font-bold text-foreground">ImageKit Cloud Media Integration</h4>
                    </div>
                    <p className="text-[11px] text-muted-foreground">
                      Upload high-resolution department heroes and widescreen banners served directly via ImageKit CDN.
                    </p>
                  </div>

                  <ImageKitUploader
                    value={deptFormData.heroImage}
                    onChange={(val) => {
                      const url = typeof val === "string" ? val : val?.url || "";
                      handleDeptFormChange({ ...deptFormData, heroImage: url });
                    }}
                    folder="/hospital-cms/departments"
                    label="Department Hero Illustration / Graphic"
                    helperText="Transparent PNG or WebP recommended (600x600px)."
                  />

                  <ImageKitUploader
                    value={deptFormData.bannerImage}
                    onChange={(val) => {
                      const url = typeof val === "string" ? val : val?.url || "";
                      handleDeptFormChange({ ...deptFormData, bannerImage: url });
                    }}
                    folder="/hospital-cms/departments"
                    label="Desktop Widescreen Banner"
                    helperText="Landscape format (1920x600px)."
                  />

                  <ImageKitUploader
                    value={deptFormData.bannerImageMobile}
                    onChange={(val) => {
                      const url = typeof val === "string" ? val : val?.url || "";
                      handleDeptFormChange({ ...deptFormData, bannerImageMobile: url });
                    }}
                    folder="/hospital-cms/departments"
                    label="Mobile Banner (Optional)"
                    helperText="Mobile display banner (800x600px)."
                  />
                </div>

                {/* Bottom Call to Action (CTA) */}
                <div className="pt-4 border-t border-border space-y-4">
                  <div>
                    <Label className="text-xs font-bold text-foreground">Bottom Call To Action (CTA)</Label>
                    <p className="text-[11px] text-muted-foreground">Banner CTA encouraging patients to book consultation or emergency helpline.</p>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <Label className="text-[11px] font-medium">CTA Title (English)</Label>
                      <Input
                        placeholder="e.g. Schedule a Consultation"
                        value={deptFormData.ctaTitleEn}
                        onChange={(e) => handleDeptFormChange({ ...deptFormData, ctaTitleEn: e.target.value })}
                        className="h-8 text-xs"
                      />
                    </div>
                    <div className="space-y-1">
                      <Label className="text-[11px] font-medium">CTA Title (Hindi)</Label>
                      <Input
                        placeholder="उदा. परामर्श का समय निर्धारित करें"
                        value={deptFormData.ctaTitleHi}
                        onChange={(e) => handleDeptFormChange({ ...deptFormData, ctaTitleHi: e.target.value })}
                        className="h-8 text-xs"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <Label className="text-[11px] font-medium">CTA Subtitle (English)</Label>
                      <Input
                        placeholder="e.g. Our team of super-specialists is ready to assist you."
                        value={deptFormData.ctaSubtitleEn}
                        onChange={(e) => handleDeptFormChange({ ...deptFormData, ctaSubtitleEn: e.target.value })}
                        className="h-8 text-xs"
                      />
                    </div>
                    <div className="space-y-1">
                      <Label className="text-[11px] font-medium">CTA Subtitle (Hindi)</Label>
                      <Input
                        placeholder="उदा. हमारे सुपर-विशेषज्ञों की टीम आपकी सहायता के लिए तैयार है।"
                        value={deptFormData.ctaSubtitleHi}
                        onChange={(e) => handleDeptFormChange({ ...deptFormData, ctaSubtitleHi: e.target.value })}
                        className="h-8 text-xs"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <Label className="text-[11px] font-medium">Button Text (English)</Label>
                      <Input
                        placeholder="e.g. Book Appointment"
                        value={deptFormData.ctaButtonTextEn}
                        onChange={(e) => handleDeptFormChange({ ...deptFormData, ctaButtonTextEn: e.target.value })}
                        className="h-8 text-xs"
                      />
                    </div>
                    <div className="space-y-1">
                      <Label className="text-[11px] font-medium">Button Text (Hindi)</Label>
                      <Input
                        placeholder="उदा. अपॉइंटमेंट बुक करें"
                        value={deptFormData.ctaButtonTextHi}
                        onChange={(e) => handleDeptFormChange({ ...deptFormData, ctaButtonTextHi: e.target.value })}
                        className="h-8 text-xs"
                      />
                    </div>
                  </div>
                </div>
              </div>
            )}
              </>
            ) : null}
          </div>
          )}

          {/* Sheet Footer with Draft Options */}
          <SheetFooter className="p-4 border-t border-border bg-muted/20 flex flex-row items-center justify-between sm:justify-between">
            <div className="flex items-center gap-2">
              {deptDirty && (
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-orange-500/10 border border-orange-500/30 text-[11px] text-orange-600 dark:text-orange-400 whitespace-nowrap">
                  <span className="size-1.5 rounded-full bg-orange-500 animate-pulse" />
                  Unsaved changes
                </span>
              )}
              {hasDeptDraft && (
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={clearDeptDraft}
                  className="h-8 text-xs text-muted-foreground hover:text-destructive"
                >
                  Clear Draft
                </Button>
              )}
            </div>

            <div className="flex items-center gap-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => {
                  if (deptDirty && !window.confirm("You have unsaved changes. Discard them and close?")) return;
                  setDeptSheetOpen(false);
                }}
                className="h-8 text-xs"
              >
                Cancel
              </Button>

              <Button
                type="button"
                variant="secondary"
                size="sm"
                onClick={() => handleSaveDepartment(true)}
                disabled={savingDept}
                className="h-8 text-xs gap-1.5"
              >
                <Save className="size-3.5" /> Save as Draft
              </Button>

              <Button
                type="button"
                size="sm"
                onClick={() => handleSaveDepartment(false)}
                disabled={savingDept}
                className="h-8 text-xs gap-1.5 font-semibold bg-primary text-primary-foreground hover:bg-primary/90"
              >
                {savingDept ? (
                  <Loader2 className="size-3.5 animate-spin" />
                ) : (
                  <Send className="size-3.5" />
                )}
                Publish Department
              </Button>
            </div>
          </SheetFooter>
        </SheetContent>
      </Sheet>

      {/* ======================================================== */}
      {/* DIALOG: PICK DOCTOR FROM REGISTERED DOCTORS REGISTRY      */}
      {/* ======================================================== */}
      <Dialog open={doctorPickerOpen} onOpenChange={setDoctorPickerOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="text-sm font-bold flex items-center gap-2">
              <Users className="size-4 text-primary" />
              Choose Registered Doctor
            </DialogTitle>
            <DialogDescription className="text-xs text-muted-foreground">
              Select any doctor from the Hospital Faculty database to add to this department team.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-2 max-h-80 overflow-y-auto pr-1">
            {doctorsList.length === 0 ? (
              <p className="text-xs text-muted-foreground py-4 text-center">No doctors registered yet.</p>
            ) : (
              doctorsList.map((doc) => (
                <div
                  key={doc._id}
                  onClick={() => importDoctorToTeam(doc)}
                  className="flex items-center justify-between p-2.5 rounded-lg border border-border hover:border-primary/50 hover:bg-primary/5 transition-all cursor-pointer"
                >
                  <div className="flex items-center gap-2.5">
                    <div className="size-9 rounded-full bg-primary/10 overflow-hidden shrink-0 flex items-center justify-center">
                      {doc.image ? (
                        <img src={doc.image} alt={doc.nameEn} className="w-full h-full object-cover" />
                      ) : (
                        <Stethoscope className="size-4 text-primary" />
                      )}
                    </div>
                    <div>
                      <div className="text-xs font-semibold text-foreground">{doc.nameEn}</div>
                      <div className="text-[10px] text-muted-foreground">{doc.qualificationEn || doc.departmentEn}</div>
                    </div>
                  </div>

                  <Button size="sm" variant="ghost" className="h-7 text-xs text-primary font-semibold">
                    Select
                  </Button>
                </div>
              ))
            )}
          </div>
        </DialogContent>
      </Dialog>

      {/* ======================================================== */}
      {/* 60% WIDTH SHEET: EDIT HOSPITAL CENTRE                    */}
      {/* ======================================================== */}
      <Sheet open={centreSheetOpen} onOpenChange={setCentreSheetOpen}>
        <SheetContent
          side="right"
          className="w-full sm:w-[60vw] sm:max-w-[60vw] max-w-[60vw] p-0 flex flex-col h-full overflow-hidden bg-background border-l border-border shadow-2xl"
        >
          <SheetHeader className="p-5 pb-3 border-b border-border shrink-0 bg-muted/20">
            <SheetTitle className="text-base font-bold text-foreground flex items-center gap-2">
              <Compass className="size-4 text-primary" />
              Edit Hospital Centre: {centreFormData.nameEn}
            </SheetTitle>
            <SheetDescription className="text-xs text-muted-foreground mt-0.5">
              Update address, Google Maps embed coordinate, specialization tag, and description.
            </SheetDescription>
          </SheetHeader>

          <div className="flex-1 overflow-y-auto px-6 py-5 space-y-5">
            {/* CARD 1: Identity & Names */}
            <div className="p-4 rounded-xl border border-border bg-card/60 space-y-4">
              <div className="flex items-center justify-between border-b border-border/70 pb-2">
                <span className="text-xs font-semibold text-foreground flex items-center gap-2">
                  <Building2 className="size-3.5 text-primary" /> Identification &amp; Centre Names
                </span>
                <span className="text-[10px] text-muted-foreground">Centre Number &amp; Bilingual Names</span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <Label className="text-xs font-semibold">Centre Number / Badge</Label>
                  <Input
                    placeholder="e.g. 01"
                    value={centreFormData.number || ""}
                    onChange={(e) => setCentreFormData({ ...centreFormData, number: e.target.value })}
                    className="text-xs h-8 font-mono"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label className="text-xs font-semibold">Gradient Accent / Style</Label>
                  <Input
                    placeholder="e.g. from-blue-600 to-cyan-500"
                    value={centreFormData.accent || ""}
                    onChange={(e) => setCentreFormData({ ...centreFormData, accent: e.target.value })}
                    className="text-xs h-8 font-mono"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <Label className="text-xs font-semibold">Centre Official Name (English) *</Label>
                  <Input
                    value={centreFormData.nameEn || ""}
                    onChange={(e) => setCentreFormData({ ...centreFormData, nameEn: e.target.value })}
                    className="text-xs h-8"
                  />
                </div>
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <Label className="text-xs font-semibold">Centre Official Name (Hindi) *</Label>
                    <span className="text-[10px] text-primary/80 font-hindi">हिंदी</span>
                  </div>
                  <Input
                    value={centreFormData.nameHi || ""}
                    onChange={(e) => setCentreFormData({ ...centreFormData, nameHi: e.target.value })}
                    className="text-xs h-8 font-hindi"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <Label className="text-xs font-semibold">Short Name (English)</Label>
                  <Input
                    value={centreFormData.shortNameEn || ""}
                    onChange={(e) => setCentreFormData({ ...centreFormData, shortNameEn: e.target.value })}
                    className="text-xs h-8"
                  />
                </div>
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <Label className="text-xs font-semibold">Short Name (Hindi)</Label>
                    <span className="text-[10px] text-primary/80 font-hindi">हिंदी</span>
                  </div>
                  <Input
                    value={centreFormData.shortNameHi || ""}
                    onChange={(e) => setCentreFormData({ ...centreFormData, shortNameHi: e.target.value })}
                    className="text-xs h-8 font-hindi"
                  />
                </div>
              </div>
            </div>

            {/* CARD 2: Specialization & Narrative */}
            <div className="p-4 rounded-xl border border-border bg-card/60 space-y-4">
              <div className="flex items-center justify-between border-b border-border/70 pb-2">
                <span className="text-xs font-semibold text-foreground flex items-center gap-2">
                  <Sparkles className="size-3.5 text-primary" /> Specialization Tag &amp; Narrative
                </span>
                <span className="text-[10px] text-muted-foreground">Short description and banner tags</span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <Label className="text-xs font-semibold">Specialization Tag (English)</Label>
                  <Input
                    placeholder="e.g. Tertiary Cancer Care & Multi-Speciality"
                    value={centreFormData.tagEn || ""}
                    onChange={(e) => setCentreFormData({ ...centreFormData, tagEn: e.target.value })}
                    className="text-xs h-8"
                  />
                </div>
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <Label className="text-xs font-semibold">Specialization Tag (Hindi)</Label>
                    <span className="text-[10px] text-primary/80 font-hindi">हिंदी</span>
                  </div>
                  <Input
                    placeholder="उदा. तृतीयक कैंसर केयर एवं मल्टी-स्पेशियलिटी"
                    value={centreFormData.tagHi || ""}
                    onChange={(e) => setCentreFormData({ ...centreFormData, tagHi: e.target.value })}
                    className="text-xs h-8 font-hindi"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <Label className="text-xs font-semibold">Description (English)</Label>
                  <Textarea
                    value={centreFormData.descriptionEn || ""}
                    onChange={(e) => setCentreFormData({ ...centreFormData, descriptionEn: e.target.value })}
                    className="text-xs min-h-[85px] leading-relaxed"
                  />
                </div>
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <Label className="text-xs font-semibold">Description (Hindi)</Label>
                    <span className="text-[10px] text-primary/80 font-hindi">हिंदी</span>
                  </div>
                  <Textarea
                    value={centreFormData.descriptionHi || ""}
                    onChange={(e) => setCentreFormData({ ...centreFormData, descriptionHi: e.target.value })}
                    className="text-xs min-h-[85px] leading-relaxed font-hindi"
                  />
                </div>
              </div>
            </div>

            {/* CARD 3: Address & Live Google Maps Embed */}
            <div className="p-4 rounded-xl border border-border bg-card/60 space-y-4">
              <div className="flex items-center justify-between border-b border-border/70 pb-2">
                <span className="text-xs font-semibold text-foreground flex items-center gap-2">
                  <MapPin className="size-3.5 text-primary" /> Physical Address &amp; Google Maps
                </span>
                <span className="text-[10px] text-muted-foreground">Coordinates and interactive preview</span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <Label className="text-xs font-semibold">Full Address (English)</Label>
                  <Textarea
                    value={centreFormData.addressEn || ""}
                    onChange={(e) => setCentreFormData({ ...centreFormData, addressEn: e.target.value })}
                    className="text-xs min-h-[70px] leading-relaxed"
                  />
                </div>
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <Label className="text-xs font-semibold">Full Address (Hindi)</Label>
                    <span className="text-[10px] text-primary/80 font-hindi">हिंदी</span>
                  </div>
                  <Textarea
                    value={centreFormData.addressHi || ""}
                    onChange={(e) => setCentreFormData({ ...centreFormData, addressHi: e.target.value })}
                    className="text-xs min-h-[70px] leading-relaxed font-hindi"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <Label className="text-xs font-semibold flex items-center gap-1.5">
                    <Compass className="size-3.5 text-primary" /> Google Maps Embed URL
                  </Label>
                  <span className="text-[10px] text-muted-foreground">Embed iframe src URL</span>
                </div>
                <Input
                  value={centreFormData.mapUrl || ""}
                  onChange={(e) => setCentreFormData({ ...centreFormData, mapUrl: e.target.value })}
                  placeholder="https://www.google.com/maps/embed?pb=..."
                  className="text-xs h-8 font-mono"
                />
              </div>

              {/* Live Interactive Map Embed Preview */}
              {centreFormData.mapUrl && (
                <div className="rounded-xl overflow-hidden border border-border shadow-xs bg-muted/40">
                  <div className="bg-muted/70 px-3.5 py-2 text-xs font-semibold text-foreground flex items-center justify-between border-b border-border">
                    <span className="flex items-center gap-1.5">
                      <Compass className="size-3.5 text-primary" /> Live Google Maps Embed Preview
                    </span>
                    <span className="text-[10px] text-emerald-600 dark:text-emerald-400 font-mono flex items-center gap-1">
                      <span className="size-1.5 rounded-full bg-emerald-500 animate-pulse" /> Active Coordinates
                    </span>
                  </div>
                  <iframe
                    src={centreFormData.mapUrl}
                    className="w-full h-56 border-0"
                    loading="lazy"
                    title="Google Maps Location Preview"
                    allowFullScreen
                  />
                </div>
              )}
            </div>

            {/* CARD 4: Centre Banner Photo with ImageKit */}
            <div className="p-4 rounded-xl border border-border bg-card/60 space-y-3">
              <div className="flex items-center justify-between border-b border-border/70 pb-2">
                <span className="text-xs font-semibold text-foreground flex items-center gap-2">
                  <ImageIcon className="size-3.5 text-primary" /> Centre Banner Photography
                </span>
                <span className="text-[10px] text-muted-foreground">Recommended: 1200x500 WebP/PNG</span>
              </div>
              <ImageKitUploader
                value={centreFormData.bannerImage}
                onChange={(val) => {
                  const url = typeof val === "string" ? val : val?.url || "";
                  setCentreFormData({ ...centreFormData, bannerImage: url });
                }}
                folder="/hospital-cms/centres"
                label=""
                helperText="Exterior or interior wide angle photo of the centre shown on location cards."
              />
            </div>
          </div>

          <SheetFooter className="p-4 border-t border-border bg-muted/20 flex flex-row items-center justify-end gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setCentreSheetOpen(false)}
              className="h-8 text-xs"
            >
              Cancel
            </Button>
            <Button
              type="button"
              size="sm"
              onClick={handleSaveCentre}
              disabled={savingCentre}
              className="h-8 text-xs font-semibold bg-primary text-primary-foreground hover:bg-primary/90"
            >
              {savingCentre ? <Loader2 className="size-3.5 animate-spin" /> : <Save className="size-3.5" />}
              Save Centre Details
            </Button>
          </SheetFooter>
        </SheetContent>
      </Sheet>

      {/* Delete Department Confirm Dialog */}
      <ConfirmDialog
        isOpen={Boolean(deleteTargetDept)}
        onClose={() => setDeleteTargetDept(null)}
        onConfirm={() => {
          if (deleteTargetDept) {
            handleDeleteDept(deleteTargetDept.id, deleteTargetDept.name);
          }
        }}
        title="Delete Medical Department?"
        description={
          deleteTargetDept ? (
            <span>
              Are you sure you want to delete <strong className="text-foreground">{deleteTargetDept.name}</strong>?
              This action cannot be undone. Its live public page (<code>/services/...</code>), specialist associations, procedure details, and SEO indexing will be permanently removed.
            </span>
          ) : (
            "Delete this department?"
          )
        }
        confirmLabel="Delete Department"
        cancelLabel="Keep Department"
        variant="destructive"
      />
    </div>
  );
}
