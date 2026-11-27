import mongoose, { Schema } from "mongoose";

export interface INavLink {
  labelEn: string;
  labelHi: string;
  href: string;
}

export interface INavCategory {
  nameEn: string;
  nameHi: string;
  links: INavLink[];
}

export interface INavMenuSection {
  labelEn: string;
  labelHi: string;
  pages: INavCategory[];
}

export interface ILocationItem {
  titleEn: string;
  titleHi: string;
  addressEn: string;
  addressHi: string;
  phone: string;
  email: string;
  mapURL: string;
}

export interface ISiteNavigation {
  _id?: string;
  key: string; // e.g. "main"
  navbar: {
    topBar: {
      emergencyPhone: string;
      appointmentPhone: string;
      email: string;
      opdHoursEn: string;
      opdHoursHi: string;
    };
    menuSections: INavMenuSection[];
    ctaButton: {
      labelEn: string;
      labelHi: string;
      href: string;
    };
  };
  footer: {
    aboutEn: string;
    aboutHi: string;
    locations: ILocationItem[];
    socialLinks: {
      facebook: string;
      instagram: string;
      youtube: string;
      linkedin: string;
      twitter: string;
    };
    copyrightEn: string;
    copyrightHi: string;
  };
  updatedBy?: string;
  createdAt?: Date;
  updatedAt?: Date;
}

const SiteNavigationSchema = new Schema(
  {
    key: {
      type: String,
      required: true,
      unique: true,
      default: "main",
    },
    navbar: {
      topBar: {
        emergencyPhone: { type: String, default: "+91 95133 93356" },
        appointmentPhone: { type: String, default: "+91 95133 93356" },
        email: { type: String, default: "info@synergyhospital.co.in" },
        opdHoursEn: { type: String, default: "Mon - Sat: 9:00 AM - 8:00 PM" },
        opdHoursHi: { type: String, default: "सोम - शनि: सुबह 9:00 - शाम 8:00" },
      },
      menuSections: {
        type: Schema.Types.Mixed,
        default: [],
      },
      ctaButton: {
        labelEn: { type: String, default: "Book Appointment" },
        labelHi: { type: String, default: "अपॉइंटमेंट बुक करें" },
        href: { type: String, default: "/book-appointment" },
      },
    },
    footer: {
      aboutEn: {
        type: String,
        default:
          "Synergy Super Speciality Hospital is Gorakhpur's leading comprehensive cancer and multi-speciality institute committed to ethical, compassionate, and affordable clinical excellence.",
      },
      aboutHi: {
        type: String,
        default:
          "सिनर्जी सुपर स्पेशलिटी अस्पताल गोरखपुर का अग्रणी कैंसर और मल्टी-स्पेशियलिटी संस्थान है जो नैतिक, संवेदनशील और किफायती चिकित्सा उत्कृष्टता के लिए प्रतिबद्ध है।",
      },
      locations: {
        type: Schema.Types.Mixed,
        default: [],
      },
      socialLinks: {
        facebook: { type: String, default: "https://facebook.com" },
        instagram: { type: String, default: "https://instagram.com" },
        youtube: { type: String, default: "https://youtube.com" },
        linkedin: { type: String, default: "https://linkedin.com" },
        twitter: { type: String, default: "" },
      },
      copyrightEn: {
        type: String,
        default: "© 2026 Synergy Super Speciality Hospital. All rights reserved.",
      },
      copyrightHi: {
        type: String,
        default: "© 2026 सिनर्जी सुपर स्पेशलिटी अस्पताल। सर्वाधिकार सुरक्षित।",
      },
    },
    updatedBy: { type: String, default: "" },
  },
  { timestamps: true }
);

export const SiteNavigation =
  mongoose.models.SiteNavigation ||
  mongoose.model("SiteNavigation", SiteNavigationSchema);
