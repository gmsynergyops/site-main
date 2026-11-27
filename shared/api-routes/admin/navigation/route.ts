import { NextRequest, NextResponse } from "next/server";
import { withAuth } from "@features/users/lib/api-guard";
import { PERMISSIONS } from "@features/users/lib/rbac";
import { connectDB } from "@shared/lib/mongodb";
import { SiteNavigation } from "@features/navigation/models/SiteNavigation";
import { revalidatePath } from "next/cache";

export const FULL_SITE_MENU_SECTIONS = [
  {
    labelEn: "Discover Synergy",
    labelHi: "डिस्कवर सिनर्जी",
    pages: [
      {
        nameEn: "Synergy Story",
        nameHi: "सिनर्जी की कहानी",
        links: [
          { labelEn: "Overview", labelHi: "अवलोकन", href: "/the-synergy-story#Overview" },
          { labelEn: "Our Vision", labelHi: "हमारी दृष्टि", href: "/the-synergy-story#Our-Vision" },
          { labelEn: "Our Mission", labelHi: "हमारा मिशन", href: "/the-synergy-story#Our-Mission" },
          { labelEn: "Leadership", labelHi: "लीडर्स", href: "/the-synergy-story#Leadership" },
          { labelEn: "See What Synergy Achieved", labelHi: "सिनर्जी की उपलब्धियां देखें", href: "/the-synergy-story#Awards-and-Accolades" },
          { labelEn: "Milestones", labelHi: "मील के पत्थर", href: "/the-synergy-story#Achievements-and-Milestones" },
          { labelEn: "Awards", labelHi: "पुरस्कार", href: "/the-synergy-story#Awards-and-Accolades" },
          { labelEn: "Life at Synergy", labelHi: "सिनर्जी में जीवन", href: "/the-synergy-story#A-Day-at-Synergy" },
        ],
      },
      {
        nameEn: "Our Doctors",
        nameHi: "हमारे डॉक्टर",
        links: [
          { labelEn: "Dr. Alok Tiwari", labelHi: "डॉ. आलोक तिवारी", href: "/leadership/Dr-Alok-Tiwari" },
          { labelEn: "Dr. Saurabh Mishra", labelHi: "डॉ. सौरभ मिश्रा", href: "/leadership/Dr-Saurabh-Mishra" },
          { labelEn: "Dr. Anjali Jain", labelHi: "डॉ. अंजलि जैन", href: "/leadership/Dr-Anjali-Jain" },
          { labelEn: "See All Our Doctors", labelHi: "सभी डॉक्टर देखें", href: "/doctors/all" },
        ],
      },
      {
        nameEn: "Centers & Outstation Network",
        nameHi: "केंद्र और आउटस्टेशन नेटवर्क",
        links: [
          { labelEn: "Centers & Network", labelHi: "केंद्र और नेटवर्क", href: "/centers/network" },
          { labelEn: "Outstation Support", labelHi: "आउटस्टेशन समर्थन", href: "/centers/outstation-support" },
          { labelEn: "Find a Center", labelHi: "एक केंद्र खोजें", href: "/centers/find-center" },
        ],
      },
      {
        nameEn: "Media Center",
        nameHi: "मीडिया केंद्र",
        links: [
          { labelEn: "In the News", labelHi: "समाचारों में", href: "/media-center#synergy-in-the-news" },
          { labelEn: "Press Releases", labelHi: "प्रेस विज्ञप्तियां", href: "/media-center#press-releases" },
          { labelEn: "Media Gallery", labelHi: "मीडिया गैलरी", href: "/media-center#media-gallery" },
        ],
      },
      {
        nameEn: "Terms & Privacy",
        nameHi: "नियम और गोपनीयता",
        links: [
          { labelEn: "Your Privacy is Our Policy", labelHi: "आपकी गोपनीयता हमारी नीति है", href: "/privacy-policy" },
          { labelEn: "Our Terms and Conditions", labelHi: "हमारे नियम और शर्तें", href: "/terms-and-conditions" },
        ],
      },
      {
        nameEn: "Contact Us",
        nameHi: "संपर्क करें",
        links: [
          { labelEn: "Synergy Contacts", labelHi: "सिनर्जी संपर्क", href: "/contact" },
        ],
      },
    ],
  },
  {
    labelEn: "Medical Services",
    labelHi: "चिकित्सा सेवाएं",
    pages: [
      {
        nameEn: "Our Specialties",
        nameHi: "हमारी विशेषताएं",
        links: [
          { labelEn: "Surgical Oncology", labelHi: "सर्जिकल ऑन्कोलॉजी", href: "/services/surgical-oncology" },
          { labelEn: "Medical Oncology & Hemato-Oncology", labelHi: "मेडिकल ऑन्कोलॉजी और हेमेटो-ऑन्कोलॉजी", href: "/services/medical-oncology-and-hemato-oncology" },
          { labelEn: "Radiation Oncology", labelHi: "रेडिएशन ऑन्कोलॉजी", href: "/services/radiation-oncology" },
          { labelEn: "Gynae Oncology", labelHi: "स्त्री रोग और प्रसूति", href: "/services/gynecology" },
          { labelEn: "Pediatrics Oncology", labelHi: "बाल रोग", href: "/services/pediatrics" },
          { labelEn: "Cardiology", labelHi: "हृदय रोग विज्ञान", href: "/services/cardiology" },
          { labelEn: "Uro-Oncology", labelHi: "यूरोलॉजी", href: "/services/urology" },
          { labelEn: "Neurology", labelHi: "न्यूरोलॉजी", href: "/services/neurology" },
          { labelEn: "Neurosurgery", labelHi: "न्यूरोसर्जरी", href: "/services/neurosurgery" },
          { labelEn: "Gastroenterology", labelHi: "गैस्ट्रोएंटरोलॉजी", href: "/services/gastroenterology" },
          { labelEn: "Nephrology", labelHi: "नेफ्रोलॉजी", href: "/services/nephrology" },
          { labelEn: "Orthopedics", labelHi: "ऑर्थोपेडिक्स", href: "/services/orthopedics" },
          { labelEn: "Anesthesia", labelHi: "एनेस्थेसिया", href: "/services/anesthesia" },
          { labelEn: "General Surgery", labelHi: "सामान्य सर्जरी", href: "/services/general-surgery" },
          { labelEn: "Head & Neck Surgery", labelHi: "सिर और गर्दन सर्जरी", href: "/services/head-and-neck" },
          { labelEn: "Emergency & Critical Care", labelHi: "आपातकालीन और गंभीर देखभाल", href: "/services/emergency-and-critical-care" },
          { labelEn: "Pain & Palliative Care", labelHi: "दर्द और पैलिएटिव केयर", href: "/services/pain-and-palliative-care" },
          { labelEn: "View All Specialties", labelHi: "सभी विशेषताएं देखें", href: "/services/all" },
        ],
      },
      {
        nameEn: "Support Services",
        nameHi: "सहायक सेवाएं",
        links: [
          { labelEn: "Pharmacy", labelHi: "फार्मेसी", href: "/services/pharmacy" },
          { labelEn: "Blood Bank", labelHi: "रक्त बैंक", href: "/services/blood-bank" },
          { labelEn: "Dietary", labelHi: "आहार", href: "/services/dietary" },
          { labelEn: "Security", labelHi: "सुरक्षा", href: "/services/security" },
          { labelEn: "Ambulance Services", labelHi: "एम्बुलेंस सेवाएं", href: "/services/ambulance" },
          { labelEn: "View All Support Services", labelHi: "सभी सहायक सेवाएं देखें", href: "/services/support-services" },
        ],
      },
      {
        nameEn: "Diagnostic Services",
        nameHi: "डायग्नोस्टिक सेवाएं",
        links: [
          { labelEn: "Diagnostic Imaging", labelHi: "डायग्नोस्टिक इमेजिंग", href: "/services/diagnostic-imaging" },
          { labelEn: "Dialysis Unit", labelHi: "डायलिसिस यूनिट", href: "/services/dialysis" },
          { labelEn: "Radiology", labelHi: "रेडियोलॉजी", href: "/services/radiology" },
          { labelEn: "Pathology", labelHi: "पैथोलॉजी", href: "/services/pathology" },
          { labelEn: "Microbiology", labelHi: "माइक्रोबायोलॉजी", href: "/services/microbiology" },
          { labelEn: "Biochemistry", labelHi: "बायोकेमिस्ट्री", href: "/services/biochemistry" },
          { labelEn: "View All Diagnostic Services", labelHi: "सभी डायग्नोस्टिक सेवाएं देखें", href: "/services/diagnostic-services" },
        ],
      },
      {
        nameEn: "Specialized Services",
        nameHi: "विशेष सेवाएं",
        links: [
          { labelEn: "ICU (Intensive Care Unit)", labelHi: "आईसीयू (इंटेंसिव केयर यूनिट)", href: "/services/specialized-services?tab=icu" },
          { labelEn: "OT (Operation Theater)", labelHi: "ओटी (ऑपरेशन थिएटर)", href: "/services/specialized-services?tab=ot" },
          { labelEn: "Physiotherapy", labelHi: "फिजियोथेरेपी", href: "/services/specialized-services?tab=physiotherapy" },
          { labelEn: "View All Specialized Services", labelHi: "सभी विशेष सेवाएं देखें", href: "/services/specialized-services" },
        ],
      },
      {
        nameEn: "Administrative Services",
        nameHi: "प्रशासनिक सेवाएं",
        links: [
          { labelEn: "Admission & Discharge", labelHi: "भर्ती और छुट्टी", href: "/services/admission-and-discharge" },
          { labelEn: "Medical Records", labelHi: "चिकित्सा रिकॉर्ड", href: "/services/medical-records" },
        ],
      },
      {
        nameEn: "Patient Care",
        nameHi: "रोगी देखभाल",
        links: [
          { labelEn: "Second Opinion", labelHi: "दूसरी राय", href: "/patient-care/second-opinion" },
          { labelEn: "24x7 Emergency", labelHi: "24x7 आपातकालीन", href: "/patient-care/emergency" },
          { labelEn: "In-Patient Facilities", labelHi: "इन-पेशेंट सुविधाएं", href: "/patient-care/in-patient" },
          { labelEn: "Outpatient Clinics", labelHi: "आउट-पेशेंट क्लीनिक", href: "/patient-care/out-patient" },
          { labelEn: "Health Check Packages", labelHi: "स्वास्थ्य जांच पैकेज", href: "/patient-care/health-checks" },
        ],
      },
      {
        nameEn: "Insurance & TPA",
        nameHi: "बीमा और टीपीए",
        links: [
          { labelEn: "Insurance & TPA Services", labelHi: "बीमा और टीपीए सेवाएं", href: "/patient-care/insurance" },
        ],
      },
    ],
  },
  {
    labelEn: "Health Library",
    labelHi: "हेल्थ लाइब्रेरी",
    pages: [
      {
        nameEn: "Cancer Types & Care Guides",
        nameHi: "कैंसर के प्रकार",
        links: [
          { labelEn: "Adrenal Cancer", labelHi: "एड्रेनल कैंसर", href: "/health-library/adrenal-cancer" },
          { labelEn: "Anal Cancer", labelHi: "एनल कैंसर", href: "/health-library/anal-cancer" },
          { labelEn: "Bile Duct Cancer", labelHi: "बाइल डक्ट कैंसर", href: "/health-library/bile-duct-cancer" },
          { labelEn: "Bladder Cancer", labelHi: "ब्लैडर कैंसर", href: "/health-library/bladder-cancer" },
          { labelEn: "Blood Cancer", labelHi: "ब्लड कैंसर", href: "/health-library/blood-cancer" },
          { labelEn: "Bone Cancer", labelHi: "बोन कैंसर", href: "/health-library/bone-cancer" },
          { labelEn: "Brain Cancer", labelHi: "ब्रेन कैंसर", href: "/health-library/brain-cancer" },
          { labelEn: "Breast Cancer", labelHi: "ब्रेस्ट कैंसर", href: "/health-library/breast-cancer" },
          { labelEn: "Breast Cancer in Men", labelHi: "पुरुषों में ब्रेस्ट कैंसर", href: "/health-library/breast-cancer-in-men" },
          { labelEn: "Cervical Cancer", labelHi: "सर्वाइकल कैंसर", href: "/health-library/cervical-cancer" },
          { labelEn: "Colon Rectal Cancer", labelHi: "कोलोरेक्टल कैंसर", href: "/health-library/colon-rectal-cancer" },
          { labelEn: "Endometrial Cancer", labelHi: "एंडोमेट्रियल कैंसर", href: "/health-library/endometrial-cancer" },
          { labelEn: "Esophageal Cancer", labelHi: "एसोफैगल कैंसर", href: "/health-library/esophageal-cancer" },
          { labelEn: "Eye Cancer", labelHi: "आई कैंसर", href: "/health-library/eye-cancer" },
          { labelEn: "Gallbladder Cancer", labelHi: "गॉलब्लैडर कैंसर", href: "/health-library/gallbladder-cancer" },
          { labelEn: "Gastric Cancer", labelHi: "गैस्ट्रिक कैंसर", href: "/health-library/gastric-cancer" },
          { labelEn: "Head & Neck Cancer", labelHi: "हेड एंड नेक कैंसर", href: "/health-library/head-and-neck-cancer" },
          { labelEn: "Kidney Cancer", labelHi: "किडनी कैंसर", href: "/health-library/kidney-cancer" },
          { labelEn: "Laryngeal Cancer", labelHi: "लैरिंजियल कैंसर", href: "/health-library/laryngeal-cancer" },
          { labelEn: "Liver Cancer", labelHi: "लिवर कैंसर", href: "/health-library/liver-cancer" },
          { labelEn: "Lung Cancer", labelHi: "लंग कैंसर", href: "/health-library/lung-cancer" },
          { labelEn: "Multiple Myeloma", labelHi: "मल्टीपल मायलोमा", href: "/health-library/multiple-myeloma" },
          { labelEn: "Neuroendocrine Tumors", labelHi: "न्यूरोएंडोक्राइन ट्यूमर", href: "/health-library/neuroendocrine-tumors" },
          { labelEn: "Non-Hodgkin Lymphoma", labelHi: "नॉन-हॉजकिन लिंफोमा", href: "/health-library/non-hodgkin-lymphoma" },
          { labelEn: "Oral Cancer", labelHi: "ओरल कैंसर", href: "/health-library/oral-cancer" },
          { labelEn: "Ovarian Cancer", labelHi: "ओवेरियन कैंसर", href: "/health-library/ovarian-cancer" },
          { labelEn: "Pancreatic Cancer", labelHi: "पैंक्रियाटिक कैंसर", href: "/health-library/pancreatic-cancer" },
          { labelEn: "Penile Cancer", labelHi: "पेनाइल कैंसर", href: "/health-library/penile-cancer" },
          { labelEn: "Pituitary Tumors", labelHi: "पिट्यूटरी ट्यूमर", href: "/health-library/pituitary-tumors" },
          { labelEn: "Prostate Cancer", labelHi: "प्रोस्टेट कैंसर", href: "/health-library/prostate-cancer" },
          { labelEn: "Salivary Gland Cancer", labelHi: "सलाइवरी ग्लैंड कैंसर", href: "/health-library/salivary-gland-cancer" },
          { labelEn: "Skin Cancer", labelHi: "स्किन कैंसर", href: "/health-library/skin-cancer" },
          { labelEn: "Stomach Cancer", labelHi: "स्टमक कैंसर", href: "/health-library/stomach-cancer" },
          { labelEn: "Uterine Cancer", labelHi: "यूटरिन कैंसर", href: "/health-library/uterine-cancer" },
        ],
      },
      {
        nameEn: "Patient Education",
        nameHi: "रोगी शिक्षा",
        links: [
          { labelEn: "Cancer Prevention", labelHi: "कैंसर की रोकथाम", href: "/health-library/prevention" },
          { labelEn: "Diagnosis & Staging", labelHi: "निदान और स्टेजिंग", href: "/health-library/diagnosis" },
          { labelEn: "Treatment Options", labelHi: "उपचार विकल्प", href: "/health-library/treatments" },
          { labelEn: "Nutrition & Wellness", labelHi: "पोषण और कल्याण", href: "/health-library/nutrition" },
        ],
      },
      {
        nameEn: "Patient FAQs",
        nameHi: "अक्सर पूछे जाने वाले प्रश्न",
        links: [
          { labelEn: "General FAQs", labelHi: "सामान्य प्रश्न", href: "/health-library/faqs#general" },
          { labelEn: "Before Your Visit", labelHi: "अपनी यात्रा से पहले", href: "/health-library/faqs#before-visit" },
          { labelEn: "During Treatment", labelHi: "उपचार के दौरान", href: "/health-library/faqs#during-treatment" },
          { labelEn: "After Treatment", labelHi: "उपचार के बाद", href: "/health-library/faqs#after-treatment" },
        ],
      },
    ],
  },
  {
    labelEn: "Cancer Care",
    labelHi: "कैंसर केयर",
    pages: [
      {
        nameEn: "Comprehensive Care",
        nameHi: "संपूर्ण उपचार",
        links: [
          { labelEn: "Preventive Oncology", labelHi: "प्रिवेंटिव ऑन्कोलॉजी", href: "/cancer-care/preventive-oncology" },
          { labelEn: "Surgical Oncology", labelHi: "सर्जिकल ऑन्कोलॉजी", href: "/cancer-care/surgical-oncology" },
          { labelEn: "Medical Oncology", labelHi: "मेडिकल ऑन्कोलॉजी", href: "/cancer-care/medical-oncology-and-hemato-oncology" },
          { labelEn: "Radiation Oncology", labelHi: "रेडिएशन ऑन्कोलॉजी", href: "/cancer-care/radiation-oncology" },
        ],
      },
      {
        nameEn: "Pillars of Excellence",
        nameHi: "हमारे मुख्य स्तंभ",
        links: [
          { labelEn: "Multidisciplinary Tumour Board", labelHi: "मल्टीडिसिप्लिनरी ट्यूमर बोर्ड", href: "/cancer-care/multidisciplinary-tumour-board" },
          { labelEn: "Advanced Technology", labelHi: "उन्नत तकनीक और बुनियादी ढांचा", href: "/cancer-care/advanced-technology" },
          { labelEn: "Patient-Centric Care", labelHi: "रोगी-केंद्रित देखभाल", href: "/cancer-care/patient-centric-care" },
        ],
      },
    ],
  },
  {
    labelEn: "Cancer Survivors",
    labelHi: "कैंसर सर्वाइवर्स",
    pages: [
      {
        nameEn: "Stories of Hope",
        nameHi: "आशा की कहानियां",
        links: [
          { labelEn: "What It Means to Be a Survivor", labelHi: "कैंसर सर्वाइवर का मतलब", href: "/survivors/cancer-survivor-mean" },
          { labelEn: "Support for Families", labelHi: "परिवारों के लिए समर्थन", href: "/survivors/support-for-families" },
          { labelEn: "Patient Testimonials", labelHi: "रोगी प्रशंसापत्र", href: "/survivors/testimonials" },
          { labelEn: "Victory Stories", labelHi: "विजय की कहानियां", href: "/survivors/victory-stories" },
        ],
      },
      {
        nameEn: "Support Programs",
        nameHi: "सहायता कार्यक्रम",
        links: [
          { labelEn: "Counseling & Mental Health", labelHi: "परामर्श और मानसिक स्वास्थ्य", href: "/survivors/counseling" },
          { labelEn: "Rehabilitation Programs", labelHi: "पुनर्वास कार्यक्रम", href: "/survivors/rehab" },
        ],
      },
    ],
  },
  {
    labelEn: "Institute",
    labelHi: "संस्थान",
    pages: [
      {
        nameEn: "Academics & Research",
        nameHi: "सिनर्जी शिक्षा",
        links: [
          { labelEn: "Overview", labelHi: "अवलोकन", href: "/institute/overview" },
          { labelEn: "Vision & Goals", labelHi: "विजन और लक्ष्य", href: "/institute/vision" },
        ],
      },
    ],
  },
  {
    labelEn: "Careers",
    labelHi: "करियर",
    pages: [
      {
        nameEn: "Careers at Synergy",
        nameHi: "करियर",
        links: [
          { labelEn: "Join Synergy", labelHi: "सिनर्जी से जुड़ें", href: "/careers" },
        ],
      },
    ],
  },
];

const DEFAULT_NAVIGATION = {
  key: "main",
  navbar: {
    topBar: {
      emergencyPhone: "1800-570-6595",
      appointmentPhone: "+91 7234006595",
      email: "synergycancer1@gmail.com",
      opdHoursEn: "24x7 Emergency · OPD: 10:00 AM - 5:00 PM",
      opdHoursHi: "24x7 आपातकालीन · ओपीडी: सुबह 10:00 - शाम 5:00",
    },
    menuSections: FULL_SITE_MENU_SECTIONS,
    ctaButton: {
      labelEn: "Book Appointment",
      labelHi: "अपॉइंटमेंट बुक करें",
      href: "/book-appointment",
    },
  },
  footer: {
    aboutEn:
      "Synergy Super Speciality Hospital is Gorakhpur's leading comprehensive cancer and multi-speciality institute committed to ethical, compassionate, and affordable clinical excellence.",
    aboutHi:
      "सिनर्जी सुपर स्पेशलिटी अस्पताल गोरखपुर का अग्रणी कैंसर और मल्टी-स्पेशियलिटी संस्थान है जो नैतिक, संवेदनशील और किफायती चिकित्सा उत्कृष्टता के लिए प्रतिबद्ध है।",
    locations: [
      {
        titleEn: "Main Hospital Campus",
        titleHi: "मुख्य अस्पताल परिसर",
        addressEn: "Chhatrasangh Chauraha, Gorakhpur, UP 273001",
        addressHi: "छात्रसंघ चौराहा, गोरखपुर, उत्तर प्रदेश 273001",
        phone: "+91 7234006595",
        email: "synergycancer1@gmail.com",
        mapURL:
          "https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d4606.804128672125!2d83.37676587624873!3d26.745450367257032!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x399145b0d013cef1%3A0xc7d8e7bab401f8fe!2sSynergy%20Superspeciality%20Hospital%20and%20Cancer%20Institute!5e1!3m2!1sen!2sin!4v1785839951905!5m2!1sen!2sin",
      },
      {
        titleEn: "OPD & Diagnostic Wing",
        titleHi: "ओपीडी और डायग्नोस्टिक विंग",
        addressEn: "Near Medical College Road, Gorakhpur, UP",
        addressHi: "मेडिकल कॉलेज रोड के पास, गोरखपुर, उत्तर प्रदेश",
        phone: "+91 7234006597",
        email: "info@synergyhospital.co.in",
        mapURL:
          "https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3561.4397750860014!2d83.38508497607736!3d26.794155165181773!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x399145b23d9b4b9b%3A0x6b772ad37894a4c5!2sSynergy%20Diagnostics!5e1!3m2!1sen!2sin!4v1785840000000!5m2!1sen!2sin",
      },
    ],
    socialLinks: {
      facebook: "https://www.facebook.com/synergysuperspecialityhospital",
      instagram: "https://www.instagram.com/synergycancergkp/",
      youtube: "https://www.youtube.com/@Synergycancer1",
      linkedin: "https://www.linkedin.com/company/synergy-super-speciality-hospital",
      twitter: "",
    },
    copyrightEn: "© 2026 Synergy Super Speciality Hospital & Cancer Institute. All rights reserved.",
    copyrightHi: "© 2026 सिनर्जी सुपर स्पेशलिटी अस्पताल और कैंसर संस्थान। सर्वाधिकार सुरक्षित।",
  },
};

// GET /api/admin/navigation
export const GET = withAuth(
  async () => {
    try {
      await connectDB();
      let nav = await SiteNavigation.findOne({ key: "main" });

      // If document is missing or has old incomplete 3-section structure, update to the full 7-section structure
      if (!nav || !nav.navbar?.menuSections || nav.navbar.menuSections.length < 5) {
        nav = await SiteNavigation.findOneAndUpdate(
          { key: "main" },
          DEFAULT_NAVIGATION,
          { upsert: true, returnDocument: "after", setDefaultsOnInsert: true }
        );
      }

      return NextResponse.json({ success: true, navigation: nav });
    } catch (err: any) {
      console.error("GET /api/admin/navigation error:", err);
      return NextResponse.json(
        { error: "Failed to fetch site navigation: " + err.message },
        { status: 500 }
      );
    }
  },
  { requiredPermission: PERMISSIONS.CONTENT_VIEW }
);

// PUT /api/admin/navigation - Update navbar and footer
export const PUT = withAuth(
  async (req: NextRequest, { user }) => {
    try {
      await connectDB();
      const body = await req.json();
      const { navbar, footer } = body;

      if (!navbar || !footer) {
        return NextResponse.json(
          { error: "Both navbar and footer configurations are required." },
          { status: 400 }
        );
      }

      const updated = await SiteNavigation.findOneAndUpdate(
        { key: "main" },
        {
          key: "main",
          navbar,
          footer,
          updatedBy: user.name || user.email,
        },
        { upsert: true, returnDocument: "after", setDefaultsOnInsert: true }
      );

      // Revalidate layout across locales
      try {
        revalidatePath("/", "layout");
        revalidatePath("/en", "layout");
        revalidatePath("/hi", "layout");
      } catch (e) {
        // Ignored
      }

      return NextResponse.json({
        success: true,
        message: "Site navigation and footer updated successfully!",
        navigation: updated,
      });
    } catch (err: any) {
      console.error("PUT /api/admin/navigation error:", err);
      return NextResponse.json(
        { error: "Failed to update navigation: " + err.message },
        { status: 500 }
      );
    }
  },
  { requiredPermission: PERMISSIONS.CONTENT_EDIT }
);
