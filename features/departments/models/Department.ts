import mongoose, { Schema } from "mongoose";

export interface IDepartmentTreatment {
  titleEn: string;
  titleHi: string;
  descriptionEn: string;
  descriptionHi: string;
}

export interface IDepartmentStat {
  value: string;
  labelEn: string;
  labelHi: string;
}

export interface IDepartmentAdditionalSection {
  titleEn: string;
  titleHi: string;
  itemsEn: string[];
  itemsHi: string[];
}

export interface IDepartmentOverview {
  titleEn?: string;
  titleHi?: string;
  descriptionEn?: string[];
  descriptionHi?: string[];
  additionalSections?: IDepartmentAdditionalSection[];
}

export interface IDepartmentTeamMember {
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

export interface IDepartmentTeam {
  titleEn?: string;
  titleHi?: string;
  members: IDepartmentTeamMember[];
}

export interface IDepartmentResearchItem {
  titleEn: string;
  titleHi: string;
  contentEn: string;
  contentHi: string;
  icon: string;
}

export interface IDepartmentResearch {
  titleEn?: string;
  titleHi?: string;
  items: IDepartmentResearchItem[];
}

export interface IDepartmentTestimonialItem {
  quoteEn: string;
  quoteHi: string;
  authorEn: string;
  authorHi: string;
  image: string;
}

export interface IDepartmentTestimonials {
  titleEn?: string;
  titleHi?: string;
  items: IDepartmentTestimonialItem[];
}

export interface IDepartmentFacilities {
  titleEn?: string;
  titleHi?: string;
  descriptionEn?: string;
  descriptionHi?: string;
  featuresEn?: string[];
  featuresHi?: string[];
  image?: string;
}

export interface IDepartmentCTA {
  titleEn?: string;
  titleHi?: string;
  subtitleEn?: string;
  subtitleHi?: string;
  buttonTextEn?: string;
  buttonTextHi?: string;
}

export interface IDepartmentSEO {
  metaTitleEn?: string;
  metaTitleHi?: string;
  metaDescriptionEn?: string;
  metaDescriptionHi?: string;
  keywordsEn?: string[];
  keywordsHi?: string[];
}

/**
 * Content editor type of the department page.
 *
 * "clinical" | "diagnostic" | "support" map to the classic department forms
 * (SingleServicePage / SupportServiceEditor). The remaining types have their
 * own dedicated public page components and dedicated admin form structures
 * inside the Department module (per Medical Services menu links, excluding
 * the "View All" links):
 *   - administrative  -> /services/admission-and-discharge, /services/medical-records
 *   - patient-care    -> /patient-care/{second-opinion,emergency,in-patient,out-patient,health-checks}
 *   - tpa-insurance   -> /patient-care/insurance
 *   - specialized     -> /services/specialized-services (ICU / OT / Physiotherapy tabs)
 */
export type DepartmentPageType =
  | "clinical"
  | "diagnostic"
  | "support"
  | "administrative"
  | "patient-care"
  | "tpa-insurance"
  | "specialized";

/**
 * Bilingual free-form content blob for the pageTypes above. Shapes differ per
 * pageType and mirror the section JSON consumed by the public components.
 */
export interface IDepartmentPageContent {
  en?: any;
  hi?: any;
}

export interface IDepartment {
  _id?: string;
  slug: string;
  nameEn: string;
  nameHi: string;
  category: "clinical" | "diagnostic" | "support";
  pageType: DepartmentPageType;
  pageContent?: IDepartmentPageContent | null;
  icon?: string;
  heroImage?: string;
  bannerImage?: string;
  bannerImageMobile?: string;
  heroTitleEn?: string;
  heroTitleHi?: string;
  heroSubtitleEn?: string;
  heroSubtitleHi?: string;
  shortDescriptionEn?: string;
  shortDescriptionHi?: string;
  themeBgClass?: string;
  overview?: IDepartmentOverview;
  treatments?: {
    titleEn?: string;
    titleHi?: string;
    items?: IDepartmentTreatment[];
  };
  stats?: {
    titleEn?: string;
    titleHi?: string;
    items?: IDepartmentStat[];
  };
  team?: IDepartmentTeam;
  facilities?: IDepartmentFacilities;
  research?: IDepartmentResearch;
  testimonials?: IDepartmentTestimonials;
  cta?: IDepartmentCTA;
  seo?: IDepartmentSEO;
  keyTreatmentsEn?: string[];
  keyTreatmentsHi?: string[];
  supportService?: any;
  order: number;
  isActive: boolean;
  isFeatured?: boolean;
  isDraft?: boolean;
  updatedBy?: string;
  createdAt?: Date;
  updatedAt?: Date;
}

const TreatmentSchema = new Schema(
  {
    titleEn: { type: String, default: "" },
    titleHi: { type: String, default: "" },
    descriptionEn: { type: String, default: "" },
    descriptionHi: { type: String, default: "" },
  },
  { _id: false }
);

const StatSchema = new Schema(
  {
    value: { type: String, default: "" },
    labelEn: { type: String, default: "" },
    labelHi: { type: String, default: "" },
  },
  { _id: false }
);

const AdditionalSectionSchema = new Schema(
  {
    titleEn: { type: String, default: "" },
    titleHi: { type: String, default: "" },
    itemsEn: { type: [String], default: [] },
    itemsHi: { type: [String], default: [] },
  },
  { _id: false }
);

const TeamMemberSchema = new Schema(
  {
    nameEn: { type: String, default: "" },
    nameHi: { type: String, default: "" },
    roleEn: { type: String, default: "" },
    roleHi: { type: String, default: "" },
    credentialsEn: { type: String, default: "" },
    credentialsHi: { type: String, default: "" },
    specialtyEn: { type: String, default: "" },
    specialtyHi: { type: String, default: "" },
    image: { type: String, default: "" },
  },
  { _id: false }
);

const ResearchItemSchema = new Schema(
  {
    titleEn: { type: String, default: "" },
    titleHi: { type: String, default: "" },
    contentEn: { type: String, default: "" },
    contentHi: { type: String, default: "" },
    icon: { type: String, default: "flask" },
  },
  { _id: false }
);

const TestimonialItemSchema = new Schema(
  {
    quoteEn: { type: String, default: "" },
    quoteHi: { type: String, default: "" },
    authorEn: { type: String, default: "" },
    authorHi: { type: String, default: "" },
    image: { type: String, default: "" },
  },
  { _id: false }
);

const DepartmentSchema = new Schema(
  {
    slug: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      lowercase: true,
      index: true,
    },
    nameEn: {
      type: String,
      required: true,
      trim: true,
    },
    nameHi: {
      type: String,
      required: true,
      trim: true,
    },
    category: {
      type: String,
      enum: ["clinical", "diagnostic", "support"],
      default: "clinical",
      index: true,
    },
    pageType: {
      type: String,
      enum: [
        "clinical",
        "diagnostic",
        "support",
        "administrative",
        "patient-care",
        "tpa-insurance",
        "specialized",
      ],
      default: "",
      index: true,
    },
    pageContent: {
      type: Schema.Types.Mixed,
      default: null,
    },
    icon: {
      type: String,
      default: "Stethoscope",
    },
    heroImage: {
      type: String,
      default: "",
    },
    bannerImage: {
      type: String,
      default: "",
    },
    bannerImageMobile: {
      type: String,
      default: "",
    },
    heroTitleEn: {
      type: String,
      default: "",
    },
    heroTitleHi: {
      type: String,
      default: "",
    },
    heroSubtitleEn: {
      type: String,
      default: "",
    },
    heroSubtitleHi: {
      type: String,
      default: "",
    },
    shortDescriptionEn: {
      type: String,
      default: "",
    },
    shortDescriptionHi: {
      type: String,
      default: "",
    },
    themeBgClass: {
      type: String,
      default: "",
    },
    overview: {
      titleEn: { type: String, default: "" },
      titleHi: { type: String, default: "" },
      descriptionEn: { type: [String], default: [] },
      descriptionHi: { type: [String], default: [] },
      additionalSections: { type: [AdditionalSectionSchema], default: [] },
    },
    treatments: {
      titleEn: { type: String, default: "" },
      titleHi: { type: String, default: "" },
      items: { type: [TreatmentSchema], default: [] },
    },
    stats: {
      titleEn: { type: String, default: "" },
      titleHi: { type: String, default: "" },
      items: { type: [StatSchema], default: [] },
    },
    team: {
      titleEn: { type: String, default: "Specialist Team" },
      titleHi: { type: String, default: "विशेषज्ञ टीम" },
      members: { type: [TeamMemberSchema], default: [] },
    },
    facilities: {
      titleEn: { type: String, default: "" },
      titleHi: { type: String, default: "" },
      descriptionEn: { type: String, default: "" },
      descriptionHi: { type: String, default: "" },
      featuresEn: { type: [String], default: [] },
      featuresHi: { type: [String], default: [] },
      image: { type: String, default: "" },
    },
    research: {
      titleEn: { type: String, default: "Research & Clinical Innovations" },
      titleHi: { type: String, default: "अनुसंधान एवं नवाचार" },
      items: { type: [ResearchItemSchema], default: [] },
    },
    testimonials: {
      titleEn: { type: String, default: "Patient Experiences" },
      titleHi: { type: String, default: "मरीज के अनुभव" },
      items: { type: [TestimonialItemSchema], default: [] },
    },
    cta: {
      titleEn: { type: String, default: "" },
      titleHi: { type: String, default: "" },
      subtitleEn: { type: String, default: "" },
      subtitleHi: { type: String, default: "" },
      buttonTextEn: { type: String, default: "Book Appointment" },
      buttonTextHi: { type: String, default: "अपॉइंटमेंट बुक करें" },
    },
    seo: {
      metaTitleEn: { type: String, default: "" },
      metaTitleHi: { type: String, default: "" },
      metaDescriptionEn: { type: String, default: "" },
      metaDescriptionHi: { type: String, default: "" },
      keywordsEn: { type: [String], default: [] },
      keywordsHi: { type: [String], default: [] },
    },
    keyTreatmentsEn: {
      type: [String],
      default: [],
    },
    keyTreatmentsHi: {
      type: [String],
      default: [],
    },
    order: {
      type: Number,
      default: 0,
    },
    isActive: {
      type: Boolean,
      default: true,
      index: true,
    },
    isFeatured: {
      type: Boolean,
      default: false,
    },
    isDraft: {
      type: Boolean,
      default: false,
      index: true,
    },
    updatedBy: {
      type: String,
      default: "",
    },
    supportService: {
      type: Schema.Types.Mixed,
      default: null,
    },
  },
  { timestamps: true }
);

export const Department =
  mongoose.models.Department ||
  mongoose.model("Department", DepartmentSchema);
