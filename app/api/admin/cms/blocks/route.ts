import { NextRequest, NextResponse } from "next/server";
import { withAuth } from "@/lib/api-guard";
import { PERMISSIONS } from "@/lib/rbac";
import { connectDB } from "@/lib/mongodb";
import { PageBlock } from "@/models/PageBlock";
import { revalidatePath } from "next/cache";
import { syncPageBlockToNormJson } from "@/lib/cms-page-sync";

// Initial default blocks for key pages
const DEFAULT_PAGE_BLOCKS: Record<string, any[]> = {
  home: [
    {
      pageSlug: "home",
      sectionKey: "hero",
      title: "Hero Banner & Video",
      order: 1,
      status: "published",
      contentEn: {
        badge: "Gorakhpur's Leading Cancer Institute",
        title: "Comprehensive Cancer Care With Compassion & Clinical Excellence",
        subtitle: "Equipped with advanced robotic surgery, precision linear accelerator, and North India's premier oncologists.",
        videoUrl: "/videos/homepage-main/m1v.mp4",
        mobileVideoUrl: "/videos/homepage-main/m2v.mp4",
        ctaText: "Explore Medical Specialties",
        ctaHref: "#specialties",
        stats: [
          { label: "Cancer Surgeries", value: "15,000+" },
          { label: "Clinical Success", value: "99.2%" },
          { label: "Emergency Care", value: "24x7" },
        ],
      },
      contentHi: {
        badge: "गोरखपुर का अग्रणी कैंसर संस्थान",
        title: "संवेदना और चिकित्सा उत्कृष्टता के साथ समग्र कैंसर उपचार",
        subtitle: "उन्नत रोबोटिक सर्जरी, सटीक लीनियर एक्सेलरेटर और उत्तर भारत के शीर्ष ऑन्कोलॉजिस्ट्स से सुसज्जित।",
        videoUrl: "/videos/homepage-main/m1v.mp4",
        mobileVideoUrl: "/videos/homepage-main/m2v.mp4",
        ctaText: "चिकित्सा विशेषताएं देखें",
        ctaHref: "#specialties",
        stats: [
          { label: "सफल सर्जरी", value: "15,000+" },
          { label: "सफलता दर", value: "99.2%" },
          { label: "इमरजेंसी सेवा", value: "24x7" },
        ],
      },
    },
    {
      pageSlug: "home",
      sectionKey: "specialties",
      title: "Medical Specialties & Centres",
      order: 2,
      status: "published",
      contentEn: {
        tag: "Super-Speciality Excellence",
        title: "Advanced Centres of Medical Excellence",
        subtitle: "From precision surgical oncology to comprehensive cardiology, urology, and neurosciences under one roof.",
      },
      contentHi: {
        tag: "सुपर-स्पेशियलिटी उत्कृष्टता",
        title: "चिकित्सा उत्कृष्टता के उन्नत केंद्र",
        subtitle: "सटीक सर्जिकल ऑन्कोलॉजी से लेकर व्यापक कार्डियोलॉजी, यूरोलॉजी और न्यूरोसाइंसेज एक ही छत के नीचे।",
      },
    },
    {
      pageSlug: "home",
      sectionKey: "ayushman",
      title: "Ayushman Bharat & TPA Panel",
      order: 3,
      status: "published",
      contentEn: {
        tag: "Government Healthcare Scheme",
        title: "Cashless Treatment Under PM-JAY Ayushman Bharat",
        description: "Eligible cardholders receive completely cashless oncology, chemotherapy, surgery, and critical care at Synergy Hospital.",
        buttonText: "Check Ayushman Coverage",
        buttonHref: "/patient-care/tpa",
        bannerImage: "/ayushman-bharat-banner.webp",
      },
      contentHi: {
        tag: "सरकारी स्वास्थ्य योजना",
        title: "पीएम-जय आयुष्मान भारत के तहत कैशलेस इलाज",
        description: "पात्र कार्डधारकों को सिनर्जी अस्पताल में पूरी तरह से कैशलेस ऑन्कोलॉजी, कीमोथेरेपी, सर्जरी और क्रिटिकल केयर मिलती है।",
        buttonText: "आयुष्मान कवरेज देखें",
        buttonHref: "/patient-care/tpa",
        bannerImage: "/ayushman-bharat-banner.webp",
      },
    },
    {
      pageSlug: "home",
      sectionKey: "leaders",
      title: "Leadership & Clinical Mentors",
      order: 4,
      status: "published",
      contentEn: {
        title: "Guided by Renowned Medical Leaders",
        subtitle: "Our founders and senior clinician-directors lead with decades of surgical and clinical mastery.",
      },
      contentHi: {
        title: "प्रसिद्ध चिकित्सा नेतृत्व द्वारा निर्देशित",
        subtitle: "हमारे संस्थापक और वरिष्ठ चिकित्सक-निदेशक दशकों के सर्जिकल और क्लिनिकल अनुभव के साथ नेतृत्व करते हैं।",
      },
    },
    {
      pageSlug: "home",
      sectionKey: "gallery",
      title: "Hospital Infrastructure & Life",
      order: 5,
      status: "published",
      contentEn: {
        title: "State-of-the-Art Hospital Facilities",
        subtitle: "Modern modular operation theatres, private chemotherapy suites, and 24x7 emergency response.",
      },
      contentHi: {
        title: "अत्याधुनिक अस्पताल सुविधाएं",
        subtitle: "आधुनिक मॉड्यूलर ऑपरेशन थिएटर, निजी कीमोथेरेपी सुइट्स और 24x7 आपातकालीन सेवा।",
      },
    },
    {
      pageSlug: "home",
      sectionKey: "faqs",
      title: "Patient FAQs Section",
      order: 6,
      status: "published",
      contentEn: {
        title: "Frequently Asked Questions",
        subtitle: "Clear answers to help you navigate consultations, admission, cancer care, and insurance coverage.",
        items: [
          {
            q: "How can I book an OPD consultation with a specialist?",
            a: "You can book directly through our website using the Book Appointment button, or dial our 24x7 helpline +91 7234006595.",
          },
          {
            q: "Does Synergy Hospital accept Ayushman Bharat Golden Cards?",
            a: "Yes, Synergy is an empanelled hospital under Ayushman Bharat (PM-JAY). Eligible cancer and surgery treatments are provided cashless.",
          },
          {
            q: "Are emergency and trauma facilities available round-the-clock?",
            a: "Yes, our Emergency Department, ICU, blood storage unit, and diagnostic wings operate 24 hours a day, 365 days a year.",
          },
        ],
      },
      contentHi: {
        title: "अक्सर पूछे जाने वाले प्रश्न (FAQ)",
        subtitle: "परामर्श, भर्ती, कैंसर उपचार और बीमा कवरेज को समझने के लिए स्पष्ट उत्तर।",
        items: [
          {
            q: "मैं विशेषज्ञ चिकित्सक से ओपीडी परामर्श कैसे बुक कर सकता हूँ?",
            a: "आप हमारी वेबसाइट के माध्यम से सीधे अपॉइंटमेंट बुक कर सकते हैं या हमारी 24x7 हेल्पलाइन +91 7234006595 पर कॉल कर सकते हैं।",
          },
          {
            q: "क्या सिनर्जी अस्पताल आयुष्मान भारत गोल्डन कार्ड स्वीकार करता है?",
            a: "हाँ, सिनर्जी अस्पताल आयुष्मान भारत (PM-JAY) के तहत सूचीबद्ध है। पात्र कैंसर एवं सर्जरी उपचार कैशलेस प्रदान किए जाते हैं।",
          },
          {
            q: "क्या आपातकालीन सेवाएं 24 घंटे उपलब्ध हैं?",
            a: "हाँ, हमारा इमरजेंसी विभाग, आईसीयू, ब्लड बैंक और डायग्नोस्टिक सुविधाएं वर्ष के 365 दिन 24 घंटे कार्यरत रहती हैं।",
          },
        ],
      },
    },
  ],

  "the-synergy-story": [
    {
      pageSlug: "the-synergy-story",
      sectionKey: "hero",
      title: "About Us Hero Header",
      order: 1,
      status: "published",
      contentEn: {
        title: "The Synergy Story: Redefining Cancer Care in Eastern UP",
        subtitle: "Founded with the conviction that no patient should have to travel hundreds of kilometers for world-class cancer treatment.",
        bannerImage: "/about-us-hero.webp",
      },
      contentHi: {
        title: "सिनर्जी की कहानी: पूर्वी यूपी में कैंसर देखभाल की नई परिभाषा",
        subtitle: "इस विश्वास के साथ स्थापित कि किसी भी मरीज को विश्वस्तरीय कैंसर इलाज के लिए सैकड़ों किलोमीटर दूर न जाना पड़े।",
        bannerImage: "/about-us-hero.webp",
      },
    },
    {
      pageSlug: "the-synergy-story",
      sectionKey: "mission",
      title: "Our Mission",
      order: 2,
      status: "published",
      contentEn: {
        title: "Our Mission",
        description: "To deliver evidence-based, affordable, and compassionate healthcare through clinical excellence, cutting-edge technology, and patient-first ethics.",
      },
      contentHi: {
        title: "हमारा मिशन",
        description: "चिकित्सीय उत्कृष्टता, अत्याधुनिक तकनीक और मरीज-प्रथम नैतिकता के माध्यम से साक्ष्य-आधारित, किफायती और संवेदनशील स्वास्थ्य सेवा प्रदान करना।",
      },
    },
    {
      pageSlug: "the-synergy-story",
      sectionKey: "vision",
      title: "Our Vision",
      order: 3,
      status: "published",
      contentEn: {
        title: "Our Vision",
        description: "To be recognized as Northern India's foremost cancer and super-speciality healthcare institution, setting the gold standard for clinical outcomes and patient trust.",
      },
      contentHi: {
        title: "हमारा विजन",
        description: "उत्तरी भारत के अग्रणी कैंसर और सुपर-स्पेशियलिटी संस्थान के रूप में पहचान बनाना, जो नैदानिक परिणामों और मरीज विश्वास के उच्चतम मानक स्थापित करे।",
      },
    },
    {
      pageSlug: "the-synergy-story",
      sectionKey: "excellence",
      title: "Clinical Excellence & Accreditations",
      order: 4,
      status: "published",
      contentEn: {
        title: "Uncompromising Medical Excellence",
        description: "Our dedicated tumor board, robotic surgery suite, and precision oncology protocols adhere strictly to international NCCN guidelines.",
      },
      contentHi: {
        title: "समझौताहीन चिकित्सीय उत्कृष्टता",
        description: "हमारा समर्पित ट्यूमर बोर्ड, रोबोटिक सर्जरी सुइट और सटीक ऑन्कोलॉजी प्रोटोकॉल अंतरराष्ट्रीय NCCN दिशानिर्देशों का कड़ाई से पालन करते हैं।",
      },
    },
  ],

  contact: [
    {
      pageSlug: "contact",
      sectionKey: "hero",
      title: "Contact Hero & Emergency Numbers",
      order: 1,
      status: "published",
      contentEn: {
        tag: "24x7 Helplines",
        title: "We are Here Whenever You Need Us",
        subtitle: "Reach out for consultations, admission assistance, emergency care, or directions to our hospital.",
        emergencyPhone: "+91 7234006595",
        generalPhone: "+91 7234006596",
        email: "info@synergyhospital.com",
      },
      contentHi: {
        tag: "24x7 हेल्पलाइन",
        title: "जब भी आपको जरूरत हो, हम आपके साथ हैं",
        subtitle: "परामर्श, भर्ती सहायता, आपातकालीन देखभाल या अस्पताल के पते के लिए संपर्क करें।",
        emergencyPhone: "+91 7234006595",
        generalPhone: "+91 7234006596",
        email: "info@synergyhospital.com",
      },
    },
    {
      pageSlug: "contact",
      sectionKey: "locations",
      title: "Hospital Address & OPD Hours",
      order: 2,
      status: "published",
      contentEn: {
        title: "Main Hospital Location",
        address: "Synergy Super Speciality Hospital, Deoria Road, Near AIIMS, Gorakhpur, Uttar Pradesh - 273008",
        opdHours: "Monday - Saturday: 09:00 AM - 07:00 PM (Emergency 24x7)",
        mapUrl: "https://maps.google.com/?q=Synergy+Hospital+Gorakhpur",
      },
      contentHi: {
        title: "मुख्य अस्पताल का पता",
        address: "सिनर्जी सुपर स्पेशियलिटी अस्पताल, देवरिया रोड, एम्स के पास, गोरखपुर, उत्तर प्रदेश - 273008",
        opdHours: "सोमवार - शनिवार: सुबह 09:00 - शाम 07:00 (आपातकालीन 24x7)",
        mapUrl: "https://maps.google.com/?q=Synergy+Hospital+Gorakhpur",
      },
    },
  ],

  careers: [
    {
      pageSlug: "careers",
      sectionKey: "hero",
      title: "Careers Hero Header",
      order: 1,
      status: "published",
      contentEn: {
        tag: "Careers at Synergy",
        title: "Build a Career That Shows Up in Someone's Recovery",
        subtitle: "Join our expanding team of oncologists, surgeons, nursing professionals, and hospital administrators in Gorakhpur.",
        bannerImage: "/careers-hero.webp",
      },
      contentHi: {
        tag: "सिनर्जी में करियर",
        title: "ऐसा करियर बनाएं जो किसी के स्वास्थ्य लाभ में दिखाई दे",
        subtitle: "गोरखपुर में ऑन्कोलॉजिस्ट्स, सर्जनों, नर्सिंग पेशेवरों और अस्पताल प्रशासकों की हमारी बढ़ती टीम से जुड़ें।",
        bannerImage: "/careers-hero.webp",
      },
    },
    {
      pageSlug: "careers",
      sectionKey: "values",
      title: "Why Work With Us",
      order: 2,
      status: "published",
      contentEn: {
        title: "Why Clinicians & Professionals Choose Synergy",
        description: "We foster an environment of continuous learning, advanced medical research, competitive compensation, and deep clinical autonomy.",
      },
      contentHi: {
        title: "चिकित्सक और पेशेवर सिनर्जी को क्यों चुनते हैं",
        description: "हम निरंतर सीखने, उन्नत चिकित्सा अनुसंधान, प्रतिस्पर्धी वेतन और मजबूत नैदानिक स्वायत्तता का वातावरण प्रदान करते हैं।",
      },
    },
  ],

  "peripheral-opd": [
    {
      pageSlug: "peripheral-opd",
      sectionKey: "intro",
      title: "Peripheral OPD Outreach",
      order: 1,
      status: "published",
      contentEn: {
        title: "Synergy Peripheral OPD Network",
        subtitle: "Bringing premier super-speciality cancer consultations to Deoria, Basti, Maharajganj, Kushinagar, and surrounding regions.",
        helpline: "+91 7234006595",
      },
      contentHi: {
        title: "सिनर्जी पेरिफेरल ओपीडी नेटवर्क",
        subtitle: "देवरिया, बस्ती, महराजगंज, कुशीनगर और आसपास के क्षेत्रों में प्रमुख कैंसर परामर्श पहुंचाना।",
        helpline: "+91 7234006595",
      },
    },
  ],

  "patient-care": [
    {
      pageSlug: "patient-care",
      sectionKey: "tpa",
      title: "Insurance & TPA Helpdesk",
      order: 1,
      status: "published",
      contentEn: {
        title: "Cashless Hospitalization & Insurance Partners",
        description: "Our dedicated TPA desk facilitates quick pre-authorizations and seamless claims with all major health insurance providers and government schemes.",
        contact: "TPA Desk: +91 7234006597 (Ext. 104)",
      },
      contentHi: {
        title: "कैशलेस हॉस्पिटलाइजेशन एवं बीमा सहयोगी",
        description: "हमारा समर्पित टीपीए डेस्क सभी प्रमुख स्वास्थ्य बीमा प्रदाताओं और सरकारी योजनाओं के साथ त्वरित पूर्व-स्वीकृति और सुगम दावों की सुविधा प्रदान करता है।",
        contact: "टीपीए डेस्क: +91 7234006597 (Ext. 104)",
      },
    },
  ],
};

import fs from "fs";
import path from "path";

function extractBlocksFromNorms(pageSlug: string) {
  const CMS_JSON_DIR = path.join(process.cwd(), "data", "norm", "cms-json");
  if (pageSlug === "home") {
    const file = path.join(CMS_JSON_DIR, "home.json");
    if (!fs.existsSync(file)) return [];
    const j = JSON.parse(fs.readFileSync(file, "utf8"));
    return [
      {
        pageSlug: "home",
        sectionKey: "hero",
        title: "Hero Banner & Video",
        order: 1,
        status: "published",
        contentEn: {
          badge: "Gorakhpur's Leading Cancer Institute",
          title: "Comprehensive Cancer Care With Compassion & Clinical Excellence",
          subtitle: "Equipped with advanced robotic surgery, precision linear accelerator, and North India's premier oncologists.",
          videoUrl: j.en?.hero?.videos?.desktop || "/videos/homepage-main/m1v.mp4",
          mobileVideoUrl: j.en?.hero?.videos?.mobile || "/videos/homepage-main/m2v.mp4",
          poster: j.en?.hero?.videos?.poster || "/videos/homepage-main/poster-desktop.webp",
          ctaText: j.en?.hero?.cta?.label || "Explore More",
          ctaHref: j.en?.hero?.cta?.href || "#specialties",
        },
        contentHi: {
          badge: "गोरखपुर का अग्रणी कैंसर संस्थान",
          title: "संवेदना और चिकित्सा उत्कृष्टता के साथ समग्र कैंसर उपचार",
          subtitle: "उन्नत रोबोटिक सर्जरी, सटीक लीनियर एक्सेलरेटर और उत्तर भारत के शीर्ष ऑन्कोलॉजिस्ट्स से सुसज्जित।",
          videoUrl: j.hi?.hero?.videos?.desktop || "/videos/homepage-main/m1v.mp4",
          mobileVideoUrl: j.hi?.hero?.videos?.mobile || "/videos/homepage-main/m2v.mp4",
          poster: j.hi?.hero?.videos?.poster || "/videos/homepage-main/poster-desktop.webp",
          ctaText: j.hi?.hero?.cta?.label || "और जानें",
          ctaHref: j.hi?.hero?.cta?.href || "#specialties",
        },
      },
      {
        pageSlug: "home",
        sectionKey: "floatingBar",
        title: "Floating Quick Actions Bar",
        order: 2,
        status: "published",
        contentEn: j.en?.floatingBar || {},
        contentHi: j.hi?.floatingBar || {},
      },
      {
        pageSlug: "home",
        sectionKey: "specialties",
        title: "Medical Specialties & Centres",
        order: 3,
        status: "published",
        contentEn: j.en?.specialties || {},
        contentHi: j.hi?.specialties || {},
      },
      {
        pageSlug: "home",
        sectionKey: "ayushmanBharat",
        title: "Ayushman Bharat & Cashless Scheme",
        order: 4,
        status: "published",
        contentEn: j.en?.ayushmanBharat || {},
        contentHi: j.hi?.ayushmanBharat || {},
      },
      {
        pageSlug: "home",
        sectionKey: "hospitalHighlights",
        title: "Hospital Highlights & Impact Metrics",
        order: 5,
        status: "published",
        contentEn: j.en?.hospitalHighlights || {},
        contentHi: j.hi?.hospitalHighlights || {},
      },
      {
        pageSlug: "home",
        sectionKey: "galleryMarquee",
        title: "Media Gallery & Hospital Infrastructure",
        order: 6,
        status: "published",
        contentEn: j.en?.galleryMarquee || {},
        contentHi: j.hi?.galleryMarquee || {},
      },
      {
        pageSlug: "home",
        sectionKey: "faqs",
        title: "Frequently Asked Questions",
        order: 7,
        status: "published",
        contentEn: j.en?.faqs || {},
        contentHi: j.hi?.faqs || {},
      },
    ];
  }

  if (pageSlug === "the-synergy-story") {
    const file = path.join(CMS_JSON_DIR, "the-synergy-story.json");
    if (!fs.existsSync(file)) return [];
    const j = JSON.parse(fs.readFileSync(file, "utf8"));
    return [
      {
        pageSlug: "the-synergy-story",
        sectionKey: "ourMission",
        title: "Our Mission",
        order: 1,
        status: "published",
        contentEn: j.en?.ourMission || {},
        contentHi: j.hi?.ourMission || {},
      },
      {
        pageSlug: "the-synergy-story",
        sectionKey: "ourVision",
        title: "Our Vision & Core Values",
        order: 2,
        status: "published",
        contentEn: j.en?.ourVision || {},
        contentHi: j.hi?.ourVision || {},
      },
      {
        pageSlug: "the-synergy-story",
        sectionKey: "ourExcellence",
        title: "Synergy Excellence & Clinical Quality",
        order: 3,
        status: "published",
        contentEn: j.en?.ourExcellence || {},
        contentHi: j.hi?.ourExcellence || {},
      },
      {
        pageSlug: "the-synergy-story",
        sectionKey: "ourLeaders",
        title: "Leadership Team Overview",
        order: 4,
        status: "published",
        contentEn: j.en?.ourLeaders || {},
        contentHi: j.hi?.ourLeaders || {},
      },
      {
        pageSlug: "the-synergy-story",
        sectionKey: "accolades",
        title: "Quality Accolades & Accreditations",
        order: 5,
        status: "published",
        contentEn: j.en?.restSections?.accolades || {},
        contentHi: j.hi?.restSections?.accolades || {},
      },
      {
        pageSlug: "the-synergy-story",
        sectionKey: "timeline",
        title: "Hospital Timeline & History",
        order: 6,
        status: "published",
        contentEn: j.en?.restSections?.timeline || {},
        contentHi: j.hi?.restSections?.timeline || {},
      },
    ];
  }

  if (pageSlug === "centers") {
    const file = path.join(CMS_JSON_DIR, "centers.json");
    if (!fs.existsSync(file)) return [];
    const j = JSON.parse(fs.readFileSync(file, "utf8"));
    return [
      {
        pageSlug: "centers",
        sectionKey: "ui",
        title: "Centres & Network UI Headings",
        order: 1,
        status: "published",
        contentEn: j.en?.ui || {},
        contentHi: j.hi?.ui || {},
      },
    ];
  }

  if (pageSlug === "contact") {
    const file = path.join(CMS_JSON_DIR, "site-config.json");
    if (!fs.existsSync(file)) return [];
    const j = JSON.parse(fs.readFileSync(file, "utf8"));
    return [
      {
        pageSlug: "contact",
        sectionKey: "contactInfo",
        title: "Contact Info & Hospital Helplines",
        order: 1,
        status: "published",
        contentEn: j.en?.contact || {
          emergencyPhone: "+91-9555-66-88-99",
          email: "info@synergyhospital.com",
        },
        contentHi: j.hi?.contact || {
          emergencyPhone: "+91-9555-66-88-99",
          email: "info@synergyhospital.com",
        },
      },
    ];
  }

  return [];
}

// GET /api/admin/cms/blocks?pageSlug=home&resync=true
export const GET = withAuth(
  async (req: NextRequest) => {
    try {
      await connectDB();
      const { searchParams } = new URL(req.url);
      const pageSlug = searchParams.get("pageSlug") || "home";
      const shouldResync = searchParams.get("resync") === "true";

      let blocks = await PageBlock.find({ pageSlug }).sort({ order: 1 }).lean();

      // Auto-seed or resync from norm JSON files if requested or if empty
      if (shouldResync || blocks.length === 0) {
        const normBlocks = extractBlocksFromNorms(pageSlug);
        if (normBlocks.length > 0) {
          for (const b of normBlocks) {
            await PageBlock.findOneAndUpdate(
              { pageSlug: b.pageSlug, sectionKey: b.sectionKey },
              { $set: b },
              { upsert: true, new: true, setDefaultsOnInsert: true }
            );
          }
          blocks = await PageBlock.find({ pageSlug }).sort({ order: 1 }).lean();
        } else if (blocks.length === 0 && DEFAULT_PAGE_BLOCKS[pageSlug]) {
          await PageBlock.insertMany(DEFAULT_PAGE_BLOCKS[pageSlug]);
          blocks = await PageBlock.find({ pageSlug }).sort({ order: 1 }).lean();
        }
      }

      return NextResponse.json({ success: true, pageSlug, blocks });
    } catch (err: any) {
      return NextResponse.json(
        { error: "Failed to fetch page blocks: " + err.message },
        { status: 500 }
      );
    }
  },
  { requiredPermission: PERMISSIONS.CONTENT_VIEW }
);

// PUT /api/admin/cms/blocks - Upsert page section block directly
export const PUT = withAuth(
  async (req: NextRequest, { user }) => {
    try {
      await connectDB();
      const body = await req.json();
      const {
        pageSlug,
        sectionKey,
        title,
        order = 0,
        contentEn = {},
        contentHi = {},
      } = body;

      if (!pageSlug || !sectionKey) {
        return NextResponse.json(
          { error: "pageSlug and sectionKey are required." },
          { status: 400 }
        );
      }

      const updated = await PageBlock.findOneAndUpdate(
        { pageSlug, sectionKey },
        {
          pageSlug,
          sectionKey,
          title: title || sectionKey,
          order,
          contentEn,
          contentHi,
          status: "published",
          publishedAt: new Date(),
          updatedBy: user.name || user.email,
        },
        { upsert: true, new: true, setDefaultsOnInsert: true }
      );

      // Bidirectional sync to cms-json files on disk
      await syncPageBlockToNormJson(pageSlug, sectionKey, contentEn, contentHi);

      // Revalidate cache
      try {
        const path = pageSlug === "home" ? "/" : `/${pageSlug}`;
        revalidatePath(path);
        revalidatePath(`/en${path}`);
        revalidatePath(`/hi${path}`);
      } catch (e) {
        // Ignored in dev
      }

      return NextResponse.json({
        success: true,
        block: updated,
        message: "Section updated and synchronized to live page successfully!",
      });
    } catch (err: any) {
      return NextResponse.json(
        { error: "Failed to save block: " + err.message },
        { status: 500 }
      );
    }
  },
  { requiredPermission: PERMISSIONS.CONTENT_EDIT }
);

// POST /api/admin/cms/blocks - Add a new custom section block to a page
export const POST = withAuth(
  async (req: NextRequest, { user }) => {
    try {
      await connectDB();
      const body = await req.json();
      const { pageSlug, sectionKey, title, order = 0, contentEn = {}, contentHi = {} } = body;

      if (!pageSlug || !sectionKey) {
        return NextResponse.json(
          { error: "pageSlug and sectionKey are required." },
          { status: 400 }
        );
      }

      const existing = await PageBlock.findOne({ pageSlug, sectionKey });
      if (existing) {
        return NextResponse.json(
          { error: `Section key "${sectionKey}" already exists on page "${pageSlug}".` },
          { status: 400 }
        );
      }

      const created = await PageBlock.create({
        pageSlug,
        sectionKey,
        title: title || sectionKey,
        order,
        contentEn,
        contentHi,
        status: "published",
        updatedBy: user.name || user.email,
      });

      return NextResponse.json({ success: true, block: created });
    } catch (err: any) {
      return NextResponse.json(
        { error: "Failed to create block: " + err.message },
        { status: 500 }
      );
    }
  },
  { requiredPermission: PERMISSIONS.CONTENT_EDIT }
);
