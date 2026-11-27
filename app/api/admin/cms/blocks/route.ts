import { NextRequest, NextResponse } from "next/server";
import { withAuth } from "@features/users/lib/api-guard";
import { PERMISSIONS } from "@features/users/lib/rbac";
import { connectDB } from "@shared/lib/mongodb";
import { PageBlock } from "@features/cms/models/PageBlock";
import { revalidatePath } from "next/cache";
import { syncPageBlockToNormJson, removePageBlockFromNormJson } from "@features/cms/lib/cms-page-sync";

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
        title: "Comprehensive Cancer Care With Compassion & Clinical Excellence",
        subtitle: "Equipped with advanced robotic surgery, precision linear accelerator, and North India's premier oncologists.",
        videoUrl: "/videos/homepage-main/m1v.mp4",
        mobileVideoUrl: "/videos/homepage-main/m2v.mp4",
        ctaText: "Explore More",
        ctaHref: "#specialties",
      },
      contentHi: {
        title: "संवेदना और चिकित्सा उत्कृष्टता के साथ समग्र कैंसर उपचार",
        subtitle: "उन्नत रोबोटिक सर्जरी, सटीक लीनियर एक्सेलरेटर और उत्तर भारत के शीर्ष ऑन्कोलॉजिस्ट्स से सुसज्जित।",
        videoUrl: "/videos/homepage-main/m1v.mp4",
        mobileVideoUrl: "/videos/homepage-main/m2v.mp4",
        ctaText: "और जानें",
        ctaHref: "#specialties",
      },
    },
    {
      pageSlug: "home",
      sectionKey: "floatingBar",
      title: "Floating Quick Actions Bar",
      order: 2,
      status: "published",
      contentEn: {
        bookAppointment: {
          label: "Book Appoint",
          tooltip: "Book Appointment",
          href: "/book-appointment"
        },
        hospitals: {
          label: "Hospitals",
          tooltip: "Hospitals & Network",
          href: "/centers/network"
        },
        callUs: {
          label: "Call Us",
          tooltip: "Call Us (+91 7234006595)",
          phone: "+917234006595"
        },
        whatsapp: {
          label: "WhatsApp",
          tooltip: "Chat on WhatsApp",
          number: "7234006595"
        }
      },
      contentHi: {
        bookAppointment: {
          label: "अपॉइंटमेंट",
          tooltip: "अपॉइंटमेंट बुक करें",
          href: "/book-appointment"
        },
        hospitals: {
          label: "अस्पताल",
          tooltip: "अस्पताल व केंद्र",
          href: "/centers/network"
        },
        callUs: {
          label: "कॉल करें",
          tooltip: "हेल्पलाइन कॉल करें (+91 7234006595)",
          phone: "+917234006595"
        },
        whatsapp: {
          label: "व्हाट्सएप",
          tooltip: "व्हाट्सएप पर चैट करें",
          number: "7234006595"
        }
      }
    },
    {
      pageSlug: "home",
      sectionKey: "specialties",
      title: "Medical Specialties & Centres",
      order: 3,
      status: "published",
      contentEn: {
        title: "Discover Our Centres of Clinical Excellence",
        description: "At Synergy Superspecialty Hospital and Cancer Institute, we are committed to delivering world-class healthcare with state-of-the-art medical technology and multidisciplinary care.",
        viewAllLabel: "View all Specialties",
        viewAllHref: "/services/all",
      },
      contentHi: {
        title: "हमारे क्लीनिकल उत्कृष्टता केंद्रों की खोज करें",
        description: "सिनर्जी सुपरस्पेशलिटी हॉस्पिटल और कैंसर इंस्टिट्यूट में, हम विश्व-स्तरीय स्वास्थ्य सेवा, अत्याधुनिक चिकित्सा तकनीक और बहु-विषयक देखभाल प्रदान करने के लिए प्रतिबद्ध हैं।",
        viewAllLabel: "सभी विशेषताएं देखें",
        viewAllHref: "/services/all",
      },
    },
    {
      pageSlug: "home",
      sectionKey: "ayushmanBharat",
      title: "Ayushman Bharat & Cashless Scheme",
      order: 4,
      status: "published",
      contentEn: {
        title: "Cashless Treatment Under PM-JAY Ayushman Bharat",
        description: "The Ayushmaan Bharat Card, launched under the Pradhan Mantri Jan Arogya Yojana (PM-JAY), is a revolutionary step toward providing universal health coverage in India. It offers cashless healthcare services up to ₹5 lakh per family per year for secondary and tertiary hospitalization across public and private empanelled hospitals.",
        images: {
          pmjay: "https://ik.imagekit.io/synergycancer/hospital-cms/ayushman/PMJAY_TXi1OQJrb.png",
          modi: "https://ik.imagekit.io/synergycancer/hospital-cms/ayushman/MODI_trsZJgLDV.png",
          yogi: "https://ik.imagekit.io/synergycancer/hospital-cms/ayushman/Oggy_zx_mMnX0l.jpg",
          cardImage: "https://ik.imagekit.io/synergycancer/hospital-cms/ayushman/Ayushman-Card_Yd-b4WbNS.jpg",
        },
        benefits: {
          title: "Ayushmaan Bharat Card Benefits",
          whatIs: {
            title: "What is Ayushmaan Bharat?",
            description: "A national health protection scheme providing coverage of ₹5 lakh per family annually for secondary and tertiary care hospitalization.",
          },
          availing: {
            title: "Availing Benefits",
            description: "Present your valid Ayushmaan Bharat Card and ID proof at our insurance desk. We handle all authorization processes directly with the scheme administrators.",
          },
        },
        getCovered: {
          title: "Get Covered Today",
          description: "Visit our Insurance Desk for easy enrollment and cashless treatment assistance.",
        },
      },
      contentHi: {
        title: "पीएम-जय आयुष्मान भारत के तहत कैशलेस इलाज",
        description: "आयुष्मान भारत कार्ड, जिसे प्रधानमंत्री जन आरोग्य योजना (PM-JAY) के तहत शुरू किया गया है, भारत में सार्वभौमिक स्वास्थ्य कवरेज प्रदान करने की दिशा में एक क्रांतिकारी कदम है।",
        images: {
          pmjay: "https://ik.imagekit.io/synergycancer/hospital-cms/ayushman/PMJAY_TXi1OQJrb.png",
          modi: "https://ik.imagekit.io/synergycancer/hospital-cms/ayushman/MODI_trsZJgLDV.png",
          yogi: "https://ik.imagekit.io/synergycancer/hospital-cms/ayushman/Oggy_zx_mMnX0l.jpg",
          cardImage: "https://ik.imagekit.io/synergycancer/hospital-cms/ayushman/Ayushman-Card_Yd-b4WbNS.jpg",
        },
        benefits: {
          title: "आयुष्मान भारत कार्ड के लाभ",
          whatIs: {
            title: "आयुष्मान भारत क्या है?",
            description: "एक राष्ट्रीय स्वास्थ्य सुरक्षा योजना जो माध्यमिक और तृतीयक देखभाल अस्पताल में भर्ती के लिए प्रति परिवार ₹5 लाख का कवरेज प्रदान करती है।",
          },
          availing: {
            title: "लाभ प्राप्त करना",
            description: "हमारे बीमा डेस्क पर अपना वैध आयुष्मान भारत कार्ड और पहचान प्रमाण प्रस्तुत करें।",
          },
        },
        getCovered: {
          title: "आज ही कवर प्राप्त करें",
          description: "आसान नामांकन और नकद रहित उपचार सहायता के लिए हमारे बीमा डेस्क पर जाएं।",
        },
      },
    },
    {
      pageSlug: "home",
      sectionKey: "hospitalHighlights",
      title: "Hospital Highlights & Impact Metrics",
      order: 5,
      status: "published",
      contentEn: {
        title: "Transforming Lives Through Healthcare Excellence",
        description: "Synergy Super-specialty Hospital and Cancer Institute, established in 2021, is committed to delivering exceptional healthcare across Eastern UP and Western Bihar.",
        items: [
          { id: "stat-1", icon: "🏥", number: "1,50,000+", title: "Patients Treated", description: "Trusted by thousands across North India" },
          { id: "stat-2", icon: "⚡", number: "15,000+", title: "Surgeries Performed", description: "Precision laparoscopic and robotic operations" },
          { id: "stat-3", icon: "❤️", number: "99.2%", title: "Patient Satisfaction", description: "Compassionate clinical nursing standards" },
          { id: "stat-4", icon: "🌟", number: "24x7", title: "Emergency & Trauma", description: "Round-the-clock emergency and critical care" }
        ]
      },
      contentHi: {
        title: "स्वास्थ्य सेवा में उत्कृष्टता के माध्यम से जीवन परिवर्तन",
        description: "2021 में स्थापित सिनर्जी सुपर-स्पेशलिटी अस्पताल और कैंसर संस्थान, पूर्वी यूपी और पश्चिमी बिहार में असाधारण स्वास्थ्य सेवा प्रदान करने के लिए प्रतिबद्ध है।",
        items: [
          { id: "stat-1", icon: "🏥", number: "1,50,000+", title: "उपचारित रोगी", description: "उत्तर भारत के हजारों परिवारों द्वारा विश्वसनीय" },
          { id: "stat-2", icon: "⚡", number: "15,000+", title: "सफल सर्जरी", description: "सटीक लेप्रोस्कोपिक और रोबोटिक ऑपरेशन्स" },
          { id: "stat-3", icon: "❤️", number: "99.2%", title: "रोगी संतुष्टि", description: "संवेदनशील नैदानिक और नर्सिंग मानक" },
          { id: "stat-4", icon: "🌟", number: "24x7", title: "आपातकालीन देखभाल", description: "चौबीसों घंटे आपातकालीन और गहन देखभाल" }
        ]
      }
    },
    {
      pageSlug: "home",
      sectionKey: "galleryMarquee",
      title: "Media Gallery & Hospital Infrastructure",
      order: 6,
      status: "published",
      contentEn: {
        title: "MEDIA GALLERY",
        subtitle: "Explore our collection of photos and videos showcasing hospital facilities, medical advancements, community events, and patient stories.",
      },
      contentHi: {
        title: "मीडिया गैलरी",
        subtitle: "अस्पताल की सुविधाओं, चिकित्सा प्रगति, सामुदायिक कार्यक्रमों और रोगी कहानियों को प्रदर्शित करने वाले हमारे फोटो और वीडियो संग्रह का अन्वेषण करें।",
      },
    },
    {
      pageSlug: "home",
      sectionKey: "leaders",
      title: "Leadership Team Showcase",
      order: 7,
      status: "published",
      contentEn: {
        title: "Meet Our Leaders",
      },
      contentHi: {
        title: "हमारे नेतृत्व से मिलें",
      },
    },
    {
      pageSlug: "home",
      sectionKey: "news",
      title: "Hospital News & Media Slider",
      order: 8,
      status: "published",
      contentEn: {
        heading: "What's New At Synergy",
        title: "What's New At Synergy",
      },
      contentHi: {
        heading: "सिनर्जी में नया क्या है",
        title: "सिनर्जी में नया क्या है",
      },
    },
    {
      pageSlug: "home",
      sectionKey: "patientTestimonials",
      title: "Patient Recovery Journeys & Testimonials",
      order: 9,
      status: "published",
      contentEn: {
        title: "See What Our Patients Say",
      },
      contentHi: {
        title: "जानिए हमारे मरीज क्या कहते हैं",
      },
    },
    {
      pageSlug: "home",
      sectionKey: "faqs",
      title: "Frequently Asked Questions",
      order: 10,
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
      sectionKey: "ourMission",
      title: "Our Mission",
      order: 1,
      status: "published",
      contentEn: {
        title: "Our Mission",
        paragraphs: [
          "At Synergy Super Speciality Hospital & Cancer Institute, our mission is to transform healthcare by delivering world-class, evidence-based, and compassionate medical care through clinical excellence, advanced technology, and a patient-first approach.",
          "We are committed to providing accessible, affordable, and ethical healthcare across a wide range of super-speciality services, with a strong focus on comprehensive cancer care. Every patient is treated with dignity, empathy, respect, and personalized attention, ensuring the highest standards of safety and quality throughout their healthcare journey.",
          "Our mission is to continuously advance medical excellence by investing in cutting-edge technology, highly skilled healthcare professionals, continuous research, innovation, and education. We strive to create an environment where healing is driven by compassion, trust, and excellence.",
          "As a leading healthcare institution serving Eastern Uttar Pradesh, Western Bihar, and Southern Nepal, we aspire to become the region's most trusted destination for advanced medical care by improving patient outcomes, enhancing quality of life, and making healthcare accessible to every individual who needs it.",
          "Healing with Compassion. Caring with Excellence. Inspiring Hope."
        ],
        image: "/mission-hor977izontal.webp",
        imageAlt: "Doctors treating cancer patients at Synergy Super Specialty Hospital"
      },
      contentHi: {
        title: "हमारा मिशन",
        paragraphs: [
          "सिनर्जी सुपर स्पेशलिटी अस्पताल और कैंसर संस्थान में, हमारा मिशन क्लिनिकल उत्कृष्टता, उन्नत तकनीक और रोगी-प्रथम दृष्टिकोण के माध्यम से विश्वस्तरीय, साक्ष्य-आधारित और करुणामय चिकित्सा देखभाल प्रदान करके स्वास्थ्य सेवा को बदलना है।",
          "हम व्यापक कैंसर देखभाल पर विशेष ध्यान देने के साथ, सुपर-स्पेशियलिटी सेवाओं की एक विस्तृत श्रृंखला में सुलभ, सस्ती और नैतिक स्वास्थ्य सेवा प्रदान करने के लिए प्रतिबद्ध हैं। प्रत्येक मरीज के साथ गरिमा, सहानुभूति, सम्मान और व्यक्तिगत ध्यान के साथ व्यवहार किया जाता है, जिससे उनकी स्वास्थ्य सेवा यात्रा के दौरान सुरक्षा और गुणवत्ता के उच्चतम मानक सुनिश्चित होते हैं।",
          "हमारा मिशन अत्याधुनिक तकनीक, अत्यधिक कुशल स्वास्थ्य देखभाल पेशेवरों, निरंतर अनुसंधान, नवाचार और शिक्षा में निवेश करके चिकित्सा उत्कृष्टता को लगातार आगे बढ़ाना है। हम एक ऐसा वातावरण बनाने का प्रयास करते हैं जहां उपचार करुणा, विश्वास और उत्कृष्टता से प्रेरित हो।",
          "पूर्वी उत्तर प्रदेश, पश्चिमी बिहार और दक्षिणी नेपाल की सेवा करने वाले एक प्रमुख स्वास्थ्य संस्थान के रूप में, हम रोगी के परिणामों में सुधार करके, जीवन की गुणवत्ता बढ़ाकर और इसे जरूरतमंद हर व्यक्ति के लिए सुलभ बनाकर उन्नत चिकित्सा देखभाल के लिए क्षेत्र का सबसे भरोसेमंद गंतव्य बनने की आकांक्षा रखते हैं।",
          "करुणा के साथ उपचार। उत्कृष्टता के साथ देखभाल। आशा की प्रेरणा।"
        ],
        image: "/mission-hor977izontal.webp",
        imageAlt: "सिनर्जी सुपर स्पेशलिटी अस्पताल में कैंसर रोगियों का इलाज करते डॉक्टर"
      },
    },
    {
      pageSlug: "the-synergy-story",
      sectionKey: "ourVision",
      title: "Our Vision & Core Values",
      order: 2,
      status: "published",
      contentEn: {
        title: "Synergy Super Specialty Hospital & Cancer Institute: A Beacon of Hope in the Fight Against Cancer",
        paragraphs: [
          "At Synergy Super Speciality Hospital & Cancer Institute, our vision is to build a future where cancer is no longer feared, no life is lost due to lack of timely treatment, and no patient's journey to healing is interrupted because of financial constraints.",
          "We envision becoming one of India's most trusted and respected centers of excellence in comprehensive cancer care and super speciality healthcare, delivering world-class, evidence-based, compassionate, and affordable medical services to every individual who needs them.",
          "Our vision is to ensure that every patient receives timely access to advanced diagnostics, cutting-edge treatment, multidisciplinary expertise, and personalized care with dignity, empathy, and hope. We are committed to breaking barriers to quality healthcare by making advanced treatment accessible, ethical, and affordable for all.",
          "Through continuous innovation, clinical excellence, research, education, advanced technology, and an unwavering commitment to patient safety, we aspire to redefine healthcare standards and improve lives across Eastern Uttar Pradesh, Western Bihar, Southern Nepal, and beyond.",
          "We believe that every life is precious, every patient deserves hope, and every family deserves the chance to see their loved ones healed.",
          "Our Vision is simple yet profound:"
        ],
        visionPoints: [
          "No life should be lost to cancer because treatment was delayed.",
          "No patient's treatment should stop because of financial hardship.",
          "No family should lose hope when quality healthcare can make a difference."
        ],
        conclusion1: "Together, we envision a healthier tomorrow—where healing is driven by compassion, excellence, innovation, and the unwavering belief that every life matters.",
        conclusion2: "Saving Lives. Restoring Hope. Caring Beyond Boundaries.",
        imageAlt: "Our Vision at Synergy Hospital",
        image: "/vision-horizon86tal.webp",
        coreValues: {
          title: "Our core values:",
          values: [
            "Saviour",
            "Youthfully",
            "Nirvana",
            "Excellence",
            "Respect",
            "Gutsy",
            "Yours"
          ]
        }
      },
      contentHi: {
        title: "सिनर्जी सुपर स्पेशलिटी अस्पताल और कैंसर संस्थान: कैंसर के खिलाफ लड़ाई में आशा की एक किरण",
        paragraphs: [
          "सिनर्जी सुपर स्पेशलिटी अस्पताल और कैंसर संस्थान में, हमारा दृष्टिकोण एक ऐसा भविष्य बनाना है जहां कैंसर का कोई डर न हो, समय पर इलाज न मिलने के कारण कोई जान न जाए, और वित्तीय बाधाओं के कारण किसी भी मरीज की ठीक होने की यात्रा बाधित न हो।",
          "हम व्यापक कैंसर देखभाल और सुपर स्पेशियलिटी स्वास्थ्य सेवा में भारत के सबसे भरोसेमंद और सम्मानित उत्कृष्टता केंद्रों में से एक बनने की कल्पना करते हैं, जो जरूरतमंद हर व्यक्ति को विश्वस्तरीय, साक्ष्य-आधारित, करुणामय और सस्ती चिकित्सा सेवाएं प्रदान करता है।",
          "हमारा विजन यह सुनिश्चित करना है कि प्रत्येक मरीज को गरिमा, सहानुभूति और आशा के साथ उन्नत निदान, अत्याधुनिक उपचार, बहु-विषयक विशेषज्ञता और व्यक्तिगत देखभाल तक समय पर पहुंच प्राप्त हो। हम सभी के लिए उन्नत उपचार को सुलभ, नैतिक और किफायती बनाकर गुणवत्तापूर्ण स्वास्थ्य सेवा की बाधाओं को तोड़ने के लिए प्रतिबद्ध हैं।",
          "निरंतर नवाचार, नैदानिक ​​उत्कृष्टता, अनुसंधान, शिक्षा, उन्नत तकनीक और रोगी सुरक्षा के प्रति अटूट प्रतिबद्धता के माध्यम से, हम स्वास्थ्य सेवा के मानकों को फिर से परिभाषित करने और पूर्वी उत्तर प्रदेश, पश्चिमी बिहार, दक्षिणी नेपाल और उससे आगे के जीवन को बेहतर बनाने की आकांक्षा रखते हैं।",
          "हमारा मानना ​​है कि हर जीवन अनमोल है, हर मरीज आशा का हकदार है, और हर परिवार अपने प्रियजनों को स्वस्थ देखने का अवसर पाने का हकदार है।",
          "हमारा दृष्टिकोण सरल लेकिन गहन है:"
        ],
        visionPoints: [
          "कैंसर से किसी की जान इसलिए नहीं जानी चाहिए क्योंकि इलाज में देरी हुई।",
          "वित्तीय कठिनाई के कारण किसी भी मरीज का इलाज नहीं रुकना चाहिए।",
          "जब गुणवत्तापूर्ण स्वास्थ्य सेवा बदलाव ला सकती है तो किसी भी परिवार को आशा नहीं खोनी चाहिए।"
        ],
        conclusion1: "साथ मिलकर, हम एक स्वस्थ कल की कल्पना करते हैं - जहां उपचार करुणा, उत्कृष्टता, नवाचार और इस अटूट विश्वास से प्रेरित होता है कि हर जीवन मायने रखता है।",
        conclusion2: "जीवन बचाना। आशा को पुनर्स्थापित करना। सीमाओं से परे देखभाल।",
        imageAlt: "सिनर्जी अस्पताल में हमारा विजन",
        image: "/vision-horizon86tal.webp",
        coreValues: {
          title: "हमारे मूल मूल्य:",
          values: [
            "रक्षक (Saviour)",
            "युवा उत्साह (Youthfully)",
            "परम शांति (Nirvana)",
            "उत्कृष्टता (Excellence)",
            "सम्मान (Respect)",
            "साहसी (Gutsy)",
            "आपका अपना (Yours)"
          ]
        }
      },
    },
    {
      pageSlug: "the-synergy-story",
      sectionKey: "ourExcellence",
      title: "Synergy Excellence & Clinical Quality",
      order: 3,
      status: "published",
      contentEn: {
        title: "Synergy Excellence",
        subtitle: "A Journey of Compassion, Quality, and Comprehensive Cancer Care",
        description: "Synergy Super Speciality Hospital and Cancer Institute (SSSHCI) is committed to offering world-class, affordable, and comprehensive cancer care. With a team of passionate oncology specialists and a focus on innovation and empathy, we provide cutting-edge treatments tailored to each patient's needs.",
        items: [
          {
            question: "How does Synergy ensure the highest clinical quality and patient safety?",
            answer: "Synergy is NABH Accredited and QCI Empanelled. We adhere strictly to international patient safety protocols, standard infection control procedures, and rigorous clinical governance to provide dependable healthcare outcomes."
          },
          {
            question: "What is the Multidisciplinary Tumor Board (MTB) approach?",
            answer: "Every complex oncology case is reviewed collaboratively by our panel of surgical oncologists, medical oncologists, radiation oncologists, radiologists, and pathologists to devise the most effective, personalized treatment path."
          },
          {
            question: "How does Synergy make advanced healthcare affordable?",
            answer: "We are fully empanelled with Ayushman Bharat (PM-JAY) and major private insurance providers. We provide cashless treatment options and transparent treatment estimates with zero hidden fees."
          },
          {
            question: "What holistic and compassionate support is provided to families?",
            answer: "From dedicated patient navigators and clinical psychologists to nutritional oncologists and rehabilitation therapists, we support the mental, physical, and emotional health of both patients and their families."
          },
          {
            question: "What advanced technologies and facilities are available at Synergy?",
            answer: "Our facilities include high-precision Linear Accelerators for radiation therapy, advanced modular operation theatres, dedicated intensive critical care units (ICU), and on-site specialized cancer diagnostics."
          }
        ]
      },
      contentHi: {
        title: "सिनर्जी उत्कृष्टता",
        subtitle: "दया, गुणवत्ता, और व्यापक कैंसर देखभाल की एक यात्रा",
        description: "सिनर्जी सुपर स्पेशलिटी हॉस्पिटल और कैंसर संस्थान (एसएसएएसआई) का संकल्प है कि विश्व-स्तरीय, सस्ती, और व्यापक कैंसर देखभाल प्रदान करें। हमारे एक प्रेमानुरागी ऑन्कोलॉजी विशेषज्ञों की टीम और नवाचार और सहानुभूति पर ध्यान केंद्रित करते हुए, हम प्रत्येक रोगी की आवश्यकताओं के अनुसार तेजी से बदलते उपचार प्रदान करते हैं।",
        items: [
          {
            question: "सिनर्जी उच्चतम क्लिनिकल गुणवत्ता और रोगी सुरक्षा कैसे सुनिश्चित करता है?",
            answer: "सिनर्जी NABH मान्यता प्राप्त और QCI सूचीबद्ध है। हम विश्वसनीय स्वास्थ्य सेवा परिणाम प्रदान करने के लिए अंतरराष्ट्रीय रोगी सुरक्षा प्रोटोकॉल, मानक संक्रमण नियंत्रण प्रक्रियाओं और कठोर नैदानिक प्रशासन का कड़ाई से पालन करते हैं।"
          },
          {
            question: "मल्टीडिसिप्लिनरी ट्यूमर बोर्ड (MTB) दृष्टिकोण क्या है?",
            answer: "सबसे प्रभावी, व्यक्तिगत उपचार पथ तैयार करने के लिए सर्जिकल ऑन्कोलॉजिस्ट, मेडिकल ऑन्कोलॉजिस्ट, विकिरण ऑन्कोलॉजिस्ट, रेडियोलॉजिस्ट और रोगविज्ञानी के हमारे पैनल द्वारा प्रत्येक जटिल ऑन्कोलॉजी मामले की सहयोगात्मक समीक्षा की जाती है।"
          },
          {
            question: "सिनर्जी उन्नत स्वास्थ्य सेवा को किफायती कैसे बनाता है?",
            answer: "हम आयुष्मान भारत (PM-JAY) और प्रमुख निजी बीमा प्रदाताओं के साथ पूरी तरह से पैनल में शामिल हैं। हम बिना किसी छिपे शुल्क के कैशलेस उपचार विकल्प और पारदर्शी उपचार अनुमान प्रदान करते हैं।"
          },
          {
            question: "परिवारों को क्या समग्र और दयालु समर्थन प्रदान किया जाता है?",
            answer: "समर्पित रोगी नेविगेटर और नैदानिक मनोवैज्ञानिकों से लेकर पोषण ऑन्कोलॉजिस्ट और पुनर्वास चिकित्सकों तक, हम रोगियों और उनके परिवारों दोनों के मानसिक, शारीरिक और भावनात्मक स्वास्थ्य का समर्थन करते हैं।"
          },
          {
            question: "सिनर्जी में कौन सी उन्नत तकनीकें और सुविधाएं उपलब्ध हैं?",
            answer: "हमारी सुविधाओं में विकिरण चिकित्सा के लिए उच्च-सटीक लीनियर एक्सेलेरेटर, उन्नत मॉड्यूलर ऑपरेशन थिएटर, समर्पित गहन क्रिटिकल केयर यूनिट (आईसीयू) और साइट पर विशेष कैंसर निदान शामिल हैं।"
          }
        ]
      }
    },
    {
      pageSlug: "the-synergy-story",
      sectionKey: "ourLeaders",
      title: "Leadership Team Overview",
      order: 4,
      status: "published",
      contentEn: {
        title: "Meet Our Leadership",
        subtitle: "Guided by a team of experienced professionals dedicated to driving innovation, compassion, and excellence in healthcare.",
        description: "Synergy Super Speciality Hospital provides world-class, affordable cancer care with a team of passionate oncology specialists.",
      },
      contentHi: {
        title: "हमारे लीडर्स से मिलें",
        subtitle: "स्वास्थ्य सेवा में नवाचार, करुणा और उत्कृष्टता को बढ़ावा देने के लिए समर्पित अनुभवी पेशेवरों की एक टीम द्वारा मार्गदर्शित।",
        description: "सिनर्जी सुपर स्पेशलिटी अस्पताल समर्पित ऑन्कोलॉजी विशेषज्ञों की टीम के साथ विश्व-स्तरीय, सस्ती और व्यापक कैंसर देखभाल प्रदान करता है।",
      },
    },
    {
      pageSlug: "the-synergy-story",
      sectionKey: "accolades",
      title: "Quality Accolades & Accreditations",
      order: 5,
      status: "published",
      contentEn: {
        badge: "Recognition & Quality",
        title: "Quality & Accolades",
        description: "Milestones that reflect Synergy's commitment to standardized, quality-driven, and patient-centric healthcare.",
        items: [
          {
            date: "September 2025",
            title: "QCI Empanelment",
            description: "Successfully achieved Quality Council of India (QCI) Empanelment, reflecting the hospital's commitment to standardized, quality-driven, and patient-centric healthcare services.",
          },
          {
            date: "May 2026",
            title: "NABH Accreditation",
            description: "Successfully received NABH (National Accreditation Board for Hospitals & Healthcare Providers) Accreditation, one of India's highest quality certifications for healthcare institutions.",
          },
        ],
      },
      contentHi: {
        badge: "मान्यता एवं गुणवत्ता",
        title: "गुणवत्ता और सम्मान",
        description: "वे उपलब्धियां जो मानकीकृत, गुणवत्ता-संचालित और रोगी-केंद्रित स्वास्थ्य सेवा के प्रति सिनर्जी की प्रतिबद्धता को दर्शाती हैं।",
        items: [
          {
            date: "सितंबर 2025",
            title: "क्यूसीआई (QCI) पैनलबद्धता",
            description: "भारतीय गुणवत्ता परिषद (QCI) की पैनलबद्धता सफलतापूर्वक प्राप्त की, जो मानकीकृत, गुणवत्ता-संचालित और रोगी-केंद्रित स्वास्थ्य सेवाओं के प्रति अस्पताल की प्रतिबद्धता को दर्शाती है।",
          },
          {
            date: "मई 2026",
            title: "एनएबीएच (NABH) मान्यता",
            description: "एनएबीएच (नेशनल एक्रिडिटेशन बोर्ड फॉर हॉस्पिटल्स एंड हेल्थकेयर प्रोवाइडर्स) मान्यता सफलतापूर्वक प्राप्त की, जो स्वास्थ्य संस्थानों के लिए भारत के सर्वोच्च गुणवत्ता प्रमाणपत्रों में से एक है।",
          },
        ],
      },
    },
    {
      pageSlug: "the-synergy-story",
      sectionKey: "timeline",
      title: "Hospital Timeline & History",
      order: 6,
      status: "published",
      contentEn: {
        badge: "2023 — 2026",
        title: "Our Journey of Excellence",
        description: "From the foundation of a tertiary care hospital to a growing regional healthcare network, every milestone reflects Synergy's commitment to accessible, advanced and comprehensive healthcare.",
        items: [
          {
            date: "July 2023",
            title: "Foundation of Excellence",
            description: "Synergy Super Speciality Hospital & Cancer Institute was established as a 100-bedded tertiary care hospital in Gorakhpur with the vision of providing comprehensive, affordable, and advanced healthcare services under one roof.",
            points: [
              "Commenced operations with multidisciplinary specialties, critical care services, advanced operation theatres, diagnostics, and emergency care."
            ]
          },
          {
            date: "October 2023",
            title: "Expansion of Super Speciality Services",
            description: "To strengthen comprehensive patient care, three new super speciality departments were introduced.",
            points: [
              "Urology & Andrology",
              "Orthopaedics & Joint Replacement",
              "Plastic & Reconstructive Surgery"
            ]
          },
          {
            date: "February 2024",
            title: "Launch of First Peripheral OPD",
            description: "Established the first Peripheral OPD Centre in Ayodhya, extending specialist consultation and cancer care closer to patients residing outside Gorakhpur.",
            points: [
              "Marked the beginning of Synergy's regional healthcare outreach program."
            ]
          },
          {
            date: "September 2025",
            title: "QCI Empanelment",
            description: "Successfully achieved Quality Council of India (QCI) Empanelment, reflecting the hospital's commitment to standardized, quality-driven, and patient-centric healthcare services."
          },
          {
            date: "February 2026",
            title: "Commissioning of Advanced Radiation Oncology Centre",
            description: "Started the State-of-the-Art Radiation Therapy Centre, offering advanced radiation treatment for cancer patients.",
            points: [
              "Enabled complete cancer care — from diagnosis to surgery, chemotherapy, and radiation — under one roof."
            ]
          },
          {
            date: "May 2026",
            title: "NABH Accreditation",
            description: "Successfully received NABH (National Accreditation Board for Hospitals & Healthcare Providers) Accreditation, one of India's highest quality certifications for healthcare institutions.",
            points: [
              "Reaffirmed Synergy's commitment to patient safety, clinical excellence, infection control, and international quality standards."
            ]
          },
          {
            date: "May 2026",
            title: "Dedicated Pediatric Oncology Unit",
            description: "Inaugurated a Specialized Pediatric Oncology Unit, providing comprehensive diagnosis, chemotherapy, supportive care, and holistic treatment for children battling cancer in a child-friendly environment."
          },
          {
            date: "June 2026",
            title: "Advanced Trauma & Emergency Centre",
            description: "Launched a 24×7 Advanced Trauma Centre equipped with dedicated trauma specialists, modular operation theatres, emergency critical care, and rapid response services for accident and emergency patients."
          },
          {
            date: "2026 — Present",
            title: "Regional Healthcare Network Expansion",
            description: "Expanded from 1 Peripheral OPD Centre to 6 Peripheral OPDs across six districts, bringing specialist consultation, cancer screening, follow-up care, and diagnostic services closer to underserved communities."
          }
        ]
      },
      contentHi: {
        badge: "2023 — 2026",
        title: "उत्कृष्टता की हमारी यात्रा",
        description: "एक तृतीयक देखभाल अस्पताल की नींव से लेकर एक बढ़ते क्षेत्रीय स्वास्थ्य सेवा नेटवर्क तक, हर मील का पत्थर सुलभ, उन्नत और व्यापक स्वास्थ्य सेवा के प्रति सिनर्जी की प्रतिबद्धता को दर्शाता है।",
        items: [
          {
            date: "जुलाई 2023",
            title: "उत्कृष्टता की नींव",
            description: "सिनर्जी सुपर स्पेशलिटी अस्पताल और कैंसर संस्थान की स्थापना गोरखपुर में 100 बिस्तरों वाले तृतीयक देखभाल अस्पताल के रूप में एक ही छत के नीचे व्यापक, सस्ती और उन्नत स्वास्थ्य सेवाएं प्रदान करने के दृष्टिकोण से की गई थी।",
            points: [
              "बहु-विषयक विशिष्टताओं, गहन देखभाल सेवाओं, उन्नत ऑपरेशन थिएटर, डायग्नोस्टिक्स और आपातकालीन देखभाल के साथ संचालन शुरू किया।"
            ]
          },
          {
            date: "अक्टूबर 2023",
            title: "सुपर स्पेशियलिटी सेवाओं का विस्तार",
            description: "व्यापक रोगी देखभाल को मजबूत करने के लिए, तीन नए सुपर स्पेशियलिटी विभाग शुरू किए गए।",
            points: [
              "यूरोलॉजी और एंड्रोलॉजी",
              "ऑर्थोपेडिक्स और जोड़ प्रत्यारोपण",
              "प्लास्टिक और पुनर्निर्माण सर्जरी"
            ]
          },
          {
            date: "फरवरी 2024",
            title: "पहली पेरिफेरल ओपीडी का शुभारंभ",
            description: "अयोध्या में पहले पेरिफेरल ओपीडी केंद्र की स्थापना की, जिससे गोरखपुर के बाहर रहने वाले मरीजों तक विशेषज्ञ परामर्श और कैंसर देखभाल पहुंची।",
            points: [
              "सिनर्जी के क्षेत्रीय स्वास्थ्य सेवा आउटरीच कार्यक्रम की शुरुआत हुई।"
            ]
          },
          {
            date: "सितंबर 2025",
            title: "क्यूसीआई (QCI) पैनलबद्धता",
            description: "भारतीय गुणवत्ता परिषद (QCI) की पैनलबद्धता सफलतापूर्वक प्राप्त की, जो मानकीकृत, गुणवत्ता-संचालित और रोगी-केंद्रित स्वास्थ्य सेवाओं के प्रति अस्पताल की प्रतिबद्धता को दर्शाती है।"
          },
          {
            date: "फरवरी 2026",
            title: "उन्नत रेडिएशन ऑन्कोलॉजी केंद्र की शुरुआत",
            description: "अत्याधुनिक रेडिएशन थेरेपी केंद्र शुरू किया, जो कैंसर रोगियों के लिए उन्नत रेडिएशन उपचार प्रदान करता है।",
            points: [
              "निदान से लेकर सर्जरी, कीमोथेरेपी और रेडिएशन तक - एक ही छत के नीचे पूर्ण कैंसर देखभाल को सक्षम बनाया।"
            ]
          },
          {
            date: "मई 2026",
            title: "एनएबीएच (NABH) मान्यता",
            description: "एनएबीएच (नेशनल एक्रिडिटेशन बोर्ड फॉर हॉस्पिटल्स एंड हेल्थकेयर प्रोवाइडर्स) मान्यता सफलतापूर्वक प्राप्त की, जो स्वास्थ्य संस्थानों के लिए भारत के सर्वोच्च गुणवत्ता प्रमाणपत्रों में से एक है।",
            points: [
              "रोगी सुरक्षा, क्लिनिकल उत्कृष्टता, संक्रमण नियंत्रण और अंतर्राष्ट्रीय गुणवत्ता मानकों के प्रति सिनर्जी की प्रतिबद्धता की पुष्टि की।"
            ]
          },
          {
            date: "मई 2026",
            title: "समर्पित बाल कैंसर इकाई (पीडियाट्रिक ऑन्कोलॉजी)",
            description: "एक विशेष बाल ऑन्कोलॉजी इकाई का उद्घाटन किया गया, जो बच्चों के अनुकूल वातावरण में कैंसर से जूझ रहे बच्चों के लिए व्यापक निदान, कीमोथेरेपी, सहायक देखभाल और समग्र उपचार प्रदान करती है।"
          },
          {
            date: "जून 2026",
            title: "उन्नत ट्रॉमा एवं आपातकालीन केंद्र",
            description: "समर्पित ट्रॉमा विशेषज्ञों, मॉड्यूलर ऑपरेशन थिएटर, आपातकालीन क्रिटिकल केयर और दुर्घटना व आपातकालीन रोगियों के लिए त्वरित प्रतिक्रिया सेवाओं से सुसज्जित 24×7 उन्नत ट्रॉमा केंद्र शुरू किया।"
          },
          {
            date: "2026 — वर्तमान",
            title: "क्षेत्रीय स्वास्थ्य नेटवर्क का विस्तार",
            description: "1 पेरिफेरल ओपीडी केंद्र से छह जिलों में 6 पेरिफेरल ओपीडी तक विस्तार किया गया, जिससे विशेषज्ञ परामर्श, कैंसर जांच, फॉलो-अप देखभाल और नैदानिक ​​सेवाएं जरूरतमंद समुदायों के करीब पहुंचीं।"
          }
        ]
      }
    },
    {
      pageSlug: "the-synergy-story",
      sectionKey: "centreOfExcellence",
      title: "Centre of Clinical Excellence & Future Vision",
      order: 7,
      status: "published",
      contentEn: {
        badge: "A Centre of Excellence",
        title: "Growing with purpose.\nCaring with excellence.",
        description: "Synergy Super Speciality Hospital & Cancer Institute has evolved into one of Eastern Uttar Pradesh's leading tertiary care institutions.",
        items: [
          "100+ Bedded Super Speciality Hospital",
          "Comprehensive Cancer Care",
          "Advanced Radiation Oncology",
          "Medical, Surgical & Pediatric Oncology",
          "24x7 Trauma & Emergency Centre",
          "13-Bedded ICU & Critical Care Services",
          "Advanced Modular Operation Theatres",
          "Peripheral OPD Network Across Six Districts",
          "NABH Accredited Hospital",
          "QCI Empanelled Healthcare Institution",
          "Highly Experienced Consultants & Multidisciplinary Care",
          "Patient-Centric, Ethical & Evidence-Based Healthcare"
        ],
        futureVision: {
          badge: "Vision for the Future",
          description: "Continuing to expand advanced healthcare infrastructure, academic programs, and innovative treatment technologies, Synergy aims to become India's most trusted destination for comprehensive super speciality and cancer care, ensuring that quality healthcare is accessible, affordable, and available to every patient regardless of geography or financial status."
        }
      },
      contentHi: {
        badge: "एक उत्कृष्टता केंद्र",
        title: "उद्देश्य के साथ प्रगति।\nउत्कृष्टता के साथ देखभाल।",
        description: "सिनर्जी सुपर स्पेशलिटी अस्पताल और कैंसर संस्थान पूर्वी उत्तर प्रदेश के अग्रणी तृतीयक देखभाल संस्थानों में से एक बन गया है।",
        items: [
          "100+ बिस्तरों वाला सुपर स्पेशियलिटी अस्पताल",
          "व्यापक कैंसर देखभाल",
          "उन्नत रेडिएशन ऑन्कोलॉजी",
          "मेडिकल, सर्जिकल और बाल ऑन्कोलॉजी",
          "24x7 ट्रॉमा और आपातकालीन केंद्र",
          "13-बिस्तरों वाला आईसीयू और क्रिटिकल केयर सेवाएं",
          "उन्नत मॉड्यूलर ऑपरेशन थिएटर",
          "छह जिलों में पेरिफेरल ओपीडी नेटवर्क",
          "एनएबीएच (NABH) मान्यता प्राप्त अस्पताल",
          "क्यूसीआई (QCI) पैनलबद्ध स्वास्थ्य संस्थान",
          "अत्यधिक अनुभवी विशेषज्ञ और बहु-विषयक देखभाल",
          "रोगी-केंद्रित, नैतिक और साक्ष्य-आधारित स्वास्थ्य सेवा"
        ],
        futureVision: {
          badge: "भविष्य का विजन",
          description: "उन्नत स्वास्थ्य सेवा के बुनियादी ढांचे, शैक्षणिक कार्यक्रमों और नवीन उपचार प्रौद्योगिकियों का लगातार विस्तार करते हुए, सिनर्जी का लक्ष्य व्यापक सुपर स्पेशियलिटी और कैंसर देखभाल के लिए भारत का सबसे भरोसेमंद गंतव्य बनना है, यह सुनिश्चित करते हुए कि गुणवत्तापूर्ण स्वास्थ्य सेवा भूगोल या वित्तीय स्थिति की परवाह किए बिना प्रत्येक मरीज के लिए सुलभ, सस्ती और उपलब्ध हो।"
        }
      }
    },
    {
      pageSlug: "the-synergy-story",
      sectionKey: "dayAtSynergy",
      title: "A Day at Synergy: Hospital Rhythm & Schedule",
      order: 8,
      status: "published",
      contentEn: {
        title: "A Day at Synergy",
        subtitle: "Daily Rhythm",
        description: "Our hospital operates like a well-coordinated symphony where expertise meets empathy.",
        summary: "Every day at Synergy brings new challenges, new breakthroughs, and most importantly — new hope.",
        cards: [
          {
            icon: "👨‍⚕️",
            color: "blue",
            title: "Clinical Excellence",
            description: "200+ specialists conducting 150+ procedures daily"
          },
          {
            icon: "❤️",
            color: "green",
            title: "Patient Interactions",
            description: "500+ outpatients receive personalized care"
          },
          {
            icon: "🔬",
            color: "purple",
            title: "Innovation",
            description: "15+ ongoing clinical trials"
          }
        ],
        schedule: [
          {
            time: "9:00 AM – 9:30 AM",
            activity: "Theater Sessions Begin",
            description: "Robotic, laparoscopic and open surgeries conducted simultaneously"
          },
          {
            time: "9:30 AM – 10:30 AM",
            activity: "Morning Rounds",
            description: "Doctors review overnight patient progress with nursing teams"
          },
          {
            time: "11:00 AM – 12:00 PM",
            activity: "Patient Education Sessions",
            description: "Interactive workshops on treatment plans and recovery"
          },
          {
            time: "4:00 PM – 5:00 PM",
            activity: "Multidisciplinary Tumor Board",
            description: "Oncology experts collaborate on complex cancer cases"
          },
          {
            time: "5:00 PM – 5:30 PM",
            activity: "Research Meetings",
            description: "Clinical trial teams review progress on innovative therapies"
          },
          {
            time: "6:00 PM – 7:00 PM",
            activity: "Evening Visits",
            description: "Consultants check on post-op patients with personalized attention"
          }
        ]
      },
      contentHi: {
        title: "सिनर्जी में एक दिन",
        subtitle: "दैनिक लय",
        description: "हमारा अस्पताल एक अच्छी तरह से समन्वित सिम्फनी की तरह काम करता है जहां विशेषज्ञता संवेदना से मिलती है।",
        summary: "सिनर्जी में हर दिन नई चुनौतियां, नई सफल प्राप्तियां, और सबसे महत्वपूर्ण — नई उम्मीदें लाता है।",
        cards: [
          {
            icon: "👨‍⚕️",
            color: "blue",
            title: "क्लिनिकल उत्कृष्टता",
            description: "150+ प्रक्रियाएं दैनिक 200+ विशेषज्ञ कार्य करते हैं।"
          },
          {
            icon: "❤️",
            color: "green",
            title: "मरीज इंटरैक्शन",
            description: "500+ आउटपेशेंट्स व्यक्तिगत देखभाल प्राप्त करते हैं।"
          },
          {
            icon: "🔬",
            color: "purple",
            title: "नवाचार",
            description: "15+ जारी क्लिनिकल ट्रायल"
          }
        ],
        schedule: [
          {
            time: "9:00 AM – 9:30 AM",
            activity: "ऑपरेशन थिएटर सत्र शुरू होते हैं",
            description: "रोबोटिक, लैप्रोस्कोपिक और ओपन सर्जरी एक साथ की जाती हैं।"
          },
          {
            time: "9:30 AM – 10:30 AM",
            activity: "सुबह के दौरे",
            description: "डॉक्टर रात भर के मरीजों की प्रगति की समीक्षा नर्सिंग टीमों के साथ करते हैं"
          },
          {
            time: "11:00 AM – 12:00 PM",
            activity: "मरीज शिक्षा सत्र",
            description: "उपचार योजनाओं और पुनर्प्राप्ति पर इंटरएक्टिव कार्यशालाएं"
          },
          {
            time: "4:00 PM – 5:00 PM",
            activity: "बहुविशेषज्ञ ट्यूमर बोर्ड",
            description: "ऑन्कोलॉजी विशेषज्ञ जटिल कैंसर मामलों पर सहयोग करते हैं।"
          },
          {
            time: "5:00 PM – 5:30 PM",
            activity: "अनुसंधान बैठकें",
            description: "क्लिनिकल ट्रायल टीमें नवीन चिकित्साओं पर प्रगति की समीक्षा करती हैं।"
          },
          {
            time: "6:00 PM – 7:00 PM",
            activity: "संध्या के दौरे",
            description: "सहायक डॉक्टर्स पोस्ट-ऑप मरीजों की व्यक्तिगत देखभाल करते हैं।"
          }
        ]
      }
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
import { resolveCmsJsonPath } from "@features/cms/lib/cms-json-paths";

function extractBlocksFromNorms(pageSlug: string, sourceDoc?: any) {
  const getDoc = (relPath: string) => {
    if (sourceDoc) return sourceDoc;
    const file = resolveCmsJsonPath(relPath);
    if (!fs.existsSync(file)) return null;
    try {
      return JSON.parse(fs.readFileSync(file, "utf8"));
    } catch {
      return null;
    }
  };

  // 1. HOME
  if (pageSlug === "home") {
    const j = getDoc("home.json");
    if (!j) return [];
    return [
      {
        pageSlug: "home",
        sectionKey: "hero",
        title: "Hero Banner & Video",
        order: 1,
        status: "published",
        contentEn: {
          title: j.en?.hero?.title || "Comprehensive Cancer Care With Compassion & Clinical Excellence",
          subtitle: j.en?.hero?.subtitle || "Equipped with advanced robotic surgery, precision linear accelerator, and North India's premier oncologists.",
          videoUrl: j.en?.hero?.videos?.desktop || "/videos/homepage-main/m1v.mp4",
          mobileVideoUrl: j.en?.hero?.videos?.mobile || "/videos/homepage-main/m2v.mp4",
          poster: j.en?.hero?.videos?.poster || "/videos/homepage-main/poster-desktop.webp",
          ctaText: j.en?.hero?.cta?.label || "Explore More",
          ctaHref: j.en?.hero?.cta?.href || "#specialties",
        },
        contentHi: {
          title: j.hi?.hero?.title || "संवेदना और चिकित्सा उत्कृष्टता के साथ समग्र कैंसर उपचार",
          subtitle: j.hi?.hero?.subtitle || "उन्नत रोबोटिक सर्जरी, सटीक लीनियर एक्सेलरेटर और उत्तर भारत के शीर्ष ऑन्कोलॉजिस्ट्स से सुसज्जित।",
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
        sectionKey: "leaders",
        title: "Leadership Team Showcase",
        order: 7,
        status: "published",
        contentEn: j.en?.leaders || {},
        contentHi: j.hi?.leaders || {},
      },
      {
        pageSlug: "home",
        sectionKey: "news",
        title: "Hospital News & Media Slider",
        order: 8,
        status: "published",
        contentEn: j.en?.news || {},
        contentHi: j.hi?.news || {},
      },
      {
        pageSlug: "home",
        sectionKey: "patientTestimonials",
        title: "Patient Recovery Journeys & Testimonials",
        order: 9,
        status: "published",
        contentEn: j.en?.patientTestimonials || {},
        contentHi: j.hi?.patientTestimonials || {},
      },
      {
        pageSlug: "home",
        sectionKey: "faqs",
        title: "Frequently Asked Questions",
        order: 10,
        status: "published",
        contentEn: j.en?.faqs || {},
        contentHi: j.hi?.faqs || {},
      },
    ];
  }

  // 2. THE SYNERGY STORY
  if (pageSlug === "the-synergy-story") {
    const j = getDoc("the-synergy-story.json");
    if (!j) return [];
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
      {
        pageSlug: "the-synergy-story",
        sectionKey: "centreOfExcellence",
        title: "Centre of Clinical Excellence & Future Vision",
        order: 7,
        status: "published",
        contentEn: {
          ...(j.en?.restSections?.centreOfExcellence || {}),
          futureVision: j.en?.restSections?.futureVision || {},
        },
        contentHi: {
          ...(j.hi?.restSections?.centreOfExcellence || {}),
          futureVision: j.hi?.restSections?.futureVision || {},
        },
      },
      {
        pageSlug: "the-synergy-story",
        sectionKey: "dayAtSynergy",
        title: "A Day at Synergy: Hospital Rhythm & Schedule",
        order: 8,
        status: "published",
        contentEn: j.en?.restSections?.dayAtSynergy || {},
        contentHi: j.hi?.restSections?.dayAtSynergy || {},
      },
    ];
  }

  // 3. CENTERS & NETWORK
  if (pageSlug === "centers") {
    const j = getDoc("centers.json");
    if (!j) return [];
    const blocks: any[] = [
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
    if (Array.isArray(j.en?.pages)) {
      j.en.pages.forEach((p: any, idx: number) => {
        const matchHi = (Array.isArray(j.hi?.pages) ? j.hi.pages : []).find((hp: any) => hp.slug === p.slug) || {};
        blocks.push({
          pageSlug: "centers",
          sectionKey: p.slug || `page-${idx + 1}`,
          title: p.name || p.heroTitle || p.slug,
          order: idx + 2,
          status: "published",
          contentEn: p,
          contentHi: matchHi,
        });
      });
    }
    return blocks;
  }

  // 4. CANCER SURVIVORS
  if (pageSlug === "cancer-survivors") {
    const j = getDoc("cancer-survivors/survivors.json");
    if (!j) return [];
    const blocks: any[] = [
      {
        pageSlug: "cancer-survivors",
        sectionKey: "storiesOfHope",
        title: "Stories of Hope Hero & Overview",
        order: 1,
        status: "published",
        contentEn: j.en?.storiesOfHope || {},
        contentHi: j.hi?.storiesOfHope || {},
      },
    ];

    let orderCount = 2;
    if (Array.isArray(j.en?.megaArray)) {
      j.en.megaArray.forEach((s: any) => {
        const matchHi = (Array.isArray(j.hi?.megaArray) ? j.hi.megaArray : []).find((hs: any) => hs.slug === s.slug) || {};
        blocks.push({
          pageSlug: "cancer-survivors",
          sectionKey: `story_${s.slug}`,
          title: `Survivor Journey: ${s.name || s.slug}`,
          order: orderCount++,
          status: "published",
          contentEn: s,
          contentHi: matchHi,
        });
      });
    }

    blocks.push(
      {
        pageSlug: "cancer-survivors",
        sectionKey: "supportPrograms",
        title: "Survivor Support & Rehabilitation Programs",
        order: orderCount++,
        status: "published",
        contentEn: j.en?.supportPrograms || {},
        contentHi: j.hi?.supportPrograms || {},
      },
      {
        pageSlug: "cancer-survivors",
        sectionKey: "getInvolved",
        title: "Get Involved & Community Outreach",
        order: orderCount++,
        status: "published",
        contentEn: j.en?.getInvolved || {},
        contentHi: j.hi?.getInvolved || {},
      }
    );
    return blocks;
  }

  // 5. CONTACT & SITE CONFIG
  if (pageSlug === "contact") {
    const j = getDoc("site-config.json");
    if (!j) return [];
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

  // 6. HEALTH FAQS (Object of 4 categories)
  if (pageSlug === "health-faqs") {
    const j = getDoc("health-library/faqs.json");
    if (!j) return [];
    const categories = [
      { key: "general", title: "General Questions & Policies" },
      { key: "beforeVisit", title: "Before Your Visit Preparation" },
      { key: "duringTreatment", title: "During Treatment & Hospital Stay" },
      { key: "afterTreatment", title: "Post-Treatment Care & Follow-up" },
    ];
    return categories.map((cat, idx) => ({
      pageSlug: "health-faqs",
      sectionKey: cat.key,
      title: cat.title,
      order: idx + 1,
      status: "published",
      contentEn: j.en?.[cat.key] || {},
      contentHi: j.hi?.[cat.key] || {},
    }));
  }

  // 7. PATIENT EDUCATION (Object of 4 guide modules)
  if (pageSlug === "patient-education") {
    const j = getDoc("health-library/patient-education.json");
    if (!j) return [];
    const modules = [
      { key: "cancerPrevention", title: "Cancer Prevention & Lifestyle Guide" },
      { key: "diagnosisAndStaging", title: "Cancer Diagnosis & Staging Guide" },
      { key: "nutritionAndWellness", title: "Nutrition, Diet & Wellness" },
      { key: "treatmentOptions", title: "Cancer Treatment Options & Therapies" },
    ];
    return modules.map((m, idx) => ({
      pageSlug: "patient-education",
      sectionKey: m.key,
      title: m.title,
      order: idx + 1,
      status: "published",
      contentEn: j.en?.[m.key] || {},
      contentHi: j.hi?.[m.key] || {},
    }));
  }

  // 8. ADMINISTRATIVE SERVICES (admissionDischarge, medicalRecords)
  if (pageSlug === "administrative-services") {
    const j = getDoc("services/administrative-services.json");
    if (!j) return [];
    const sections = [
      { key: "admissionDischarge", title: "Admission & Discharge Procedures" },
      { key: "medicalRecords", title: "Medical Records Department (MRD)" },
    ];
    return sections.map((s, idx) => ({
      pageSlug: "administrative-services",
      sectionKey: s.key,
      title: s.title,
      order: idx + 1,
      status: "published",
      contentEn: j.en?.[s.key] || {},
      contentHi: j.hi?.[s.key] || {},
    }));
  }

  // 9. PATIENT CARE (secondOpinion, emergencyCare, inPatient, outPatient, healthChecks)
  if (pageSlug === "patient-care") {
    const j = getDoc("services/patient-care.json");
    if (!j) return [];
    const modules = [
      { key: "secondOpinion", title: "Online / In-Person Second Opinion" },
      { key: "emergencyCare", title: "24x7 Emergency & Trauma Care" },
      { key: "inPatient", title: "In-Patient (IPD) Facilities" },
      { key: "outPatient", title: "Out-Patient (OPD) Clinics" },
      { key: "healthChecks", title: "Preventive Health Check Packages" },
    ];
    return modules.map((m, idx) => ({
      pageSlug: "patient-care",
      sectionKey: m.key,
      title: m.title,
      order: idx + 1,
      status: "published",
      contentEn: j.en?.[m.key] || {},
      contentHi: j.hi?.[m.key] || {},
    }));
  }

  // 10. SPECIALIZED SERVICES (header + service units)
  if (pageSlug === "specialized-services") {
    const j = getDoc("services/specialized-services.json");
    if (!j) return [];
    const blocks: any[] = [
      {
        pageSlug: "specialized-services",
        sectionKey: "header",
        title: "Specialized Services Header & Emergency Banner",
        order: 1,
        status: "published",
        contentEn: {
          header: j.en?.header || {},
          buttons: j.en?.buttons || {},
          sections: j.en?.sections || {},
          emergencyBanner: j.en?.emergencyBanner || {},
        },
        contentHi: {
          header: j.hi?.header || {},
          buttons: j.hi?.buttons || {},
          sections: j.hi?.sections || {},
          emergencyBanner: j.hi?.emergencyBanner || {},
        },
      },
    ];

    let orderCount = 2;
    for (const key in (j.en?.services || {})) {
      const unit = j.en.services[key];
      const matchHi = j.hi?.services?.[key] || {};
      blocks.push({
        pageSlug: "specialized-services",
        sectionKey: `service_${key}`,
        title: `${unit.label || unit.shortLabel || key} Specialized Unit`,
        order: orderCount++,
        status: "published",
        contentEn: unit,
        contentHi: matchHi,
      });
    }
    return blocks;
  }

  // 11. CAREERS PAGE (hero, values, departments, formSection)
  if (pageSlug === "careers-page") {
    const j = getDoc("careers/careers-page.json");
    if (!j) return [];
    return [
      {
        pageSlug: "careers-page",
        sectionKey: "hero",
        title: "Careers Culture & Hero Banner",
        order: 1,
        status: "published",
        contentEn: j.en?.hero || {},
        contentHi: j.hi?.hero || {},
      },
      {
        pageSlug: "careers-page",
        sectionKey: "values",
        title: "Workplace Values & Growth",
        order: 2,
        status: "published",
        contentEn: j.en?.values || {},
        contentHi: j.hi?.values || {},
      },
      {
        pageSlug: "careers-page",
        sectionKey: "departments",
        title: "Clinical & Support Hiring Departments",
        order: 3,
        status: "published",
        contentEn: j.en?.departments || {},
        contentHi: j.hi?.departments || {},
      },
      {
        pageSlug: "careers-page",
        sectionKey: "formSection",
        title: "Job Application Form Header",
        order: 4,
        status: "published",
        contentEn: j.en?.formSection || {},
        contentHi: j.hi?.formSection || {},
      },
    ];
  }

  // 12. TPA INSURANCE
  if (pageSlug === "tpa-insurance") {
    const j = getDoc("services/tpa-insurance.json");
    if (!j) return [];
    return [
      {
        pageSlug: "tpa-insurance",
        sectionKey: "hero",
        title: "TPA & Insurance Hero",
        order: 1,
        status: "published",
        contentEn: j.en?.hero || {},
        contentHi: j.hi?.hero || {},
      },
      {
        pageSlug: "tpa-insurance",
        sectionKey: "overview",
        title: "Insurance Process Overview",
        order: 2,
        status: "published",
        contentEn: j.en?.overview || {},
        contentHi: j.hi?.overview || {},
      },
      {
        pageSlug: "tpa-insurance",
        sectionKey: "steps",
        title: "Step-by-Step Claim Process",
        order: 3,
        status: "published",
        contentEn: j.en?.steps || {},
        contentHi: j.hi?.steps || {},
      },
      {
        pageSlug: "tpa-insurance",
        sectionKey: "ayushmanBharat",
        title: "PM-JAY Ayushman Card Helpdesk",
        order: 4,
        status: "published",
        contentEn: j.en?.ayushmanBharat || {},
        contentHi: j.hi?.ayushmanBharat || {},
      },
      {
        pageSlug: "tpa-insurance",
        sectionKey: "support",
        title: "TPA Helpdesk Support Contact",
        order: 5,
        status: "published",
        contentEn: j.en?.support || {},
        contentHi: j.hi?.support || {},
      },
      {
        pageSlug: "tpa-insurance",
        sectionKey: "partnersSection",
        title: "Empanelled TPA & Insurance Partners",
        order: 6,
        status: "published",
        contentEn: j.en?.partnersSection || {},
        contentHi: j.hi?.partnersSection || {},
      },
    ];
  }

  // Array-based files helper
  const tryArrayFile = (relPath: string, keyProp = "slug", titleProp = "name") => {
    const j = getDoc(relPath);
    if (!j) return null;
    const enArr = Array.isArray(j.en) ? j.en : Array.isArray(j.en?.services) ? j.en.services : [];
    const hiArr = Array.isArray(j.hi) ? j.hi : Array.isArray(j.hi?.services) ? j.hi.services : [];
    if (enArr.length > 0) {
      return enArr.map((it: any, idx: number) => {
        const secKey = it[keyProp] || it.id || it.key || `section-${idx + 1}`;
        const matchHi = hiArr.find((h: any) => (h[keyProp] || h.id || h.key) === secKey) || {};
        return {
          pageSlug,
          sectionKey: secKey,
          title: it[titleProp] || it.title || secKey,
          order: idx + 1,
          status: "published",
          contentEn: it,
          contentHi: matchHi,
        };
      });
    }
    return null;
  };

  if (pageSlug === "cancer-care") {
    const b = tryArrayFile("cancer-care/cancer-care.json", "slug", "name");
    if (b) return b;
  }
  if (pageSlug === "institute") {
    const b = tryArrayFile("institute/institute.json", "slug", "name");
    if (b) return b;
  }
  if (pageSlug === "cancer-types") {
    const b = tryArrayFile("health-library/cancer-types.json", "slug", "typeName");
    if (b) return b;
  }
  if (pageSlug === "careers-vacancies") {
    const b = tryArrayFile("careers/vacancies.json", "id", "title");
    if (b) return b;
  }
  if (pageSlug === "support-services") {
    const b = tryArrayFile("services/support-services.json", "slug", "title");
    if (b) {
      const j = getDoc("services/support-services.json");
      if (j && j.en?.overview) {
        b.push({
          pageSlug: "support-services",
          sectionKey: "overview",
          title: "Support Services Department Overview",
          order: b.length + 1,
          status: "published",
          contentEn: j.en.overview,
          contentHi: j.hi?.overview || {},
        });
      }
      return b;
    }
  }

  return [];
}

// GET /api/admin/cms/blocks?pageSlug=home&resync=true
export const GET = withAuth(
  async (req: NextRequest) => {
    try {
      const conn = await connectDB();
      const { searchParams } = new URL(req.url);
      const pageSlug = searchParams.get("pageSlug") || "home";
      const shouldResync = searchParams.get("resync") === "true";
      const mongoSlug = pageSlug === "peripheral-opd" ? "centers" : pageSlug;

      let blocks = await PageBlock.find({ pageSlug }).sort({ order: 1 }).lean();

      // Auto-seed or resync from MongoDB dedicated collection (fallback to norm JSON if empty)
      if (shouldResync || blocks.length === 0) {
        let dbDoc: any = null;
        if (conn && conn.connection && conn.connection.db) {
          try {
            dbDoc = await conn.connection.db
              .collection(`${mongoSlug}-cms`)
              .findOne({ _id: `${mongoSlug}-doc` as any });
          } catch (e: any) {
            console.warn(`[CMS-Admin] Could not read ${mongoSlug}-cms from DB:`, e?.message);
          }
        }

        const normBlocks = extractBlocksFromNorms(pageSlug, dbDoc);
        if (normBlocks.length > 0) {
          for (const b of normBlocks) {
            await PageBlock.findOneAndUpdate(
              { pageSlug: b.pageSlug, sectionKey: b.sectionKey },
              { $set: b },
              { upsert: true, returnDocument: "after", setDefaultsOnInsert: true }
            );
          }
          blocks = await PageBlock.find({ pageSlug }).sort({ order: 1 }).lean();
        } else if (blocks.length === 0 && DEFAULT_PAGE_BLOCKS[pageSlug]) {
          await PageBlock.insertMany(DEFAULT_PAGE_BLOCKS[pageSlug]);
          blocks = await PageBlock.find({ pageSlug }).sort({ order: 1 }).lean();
        }
      }

      // Ensure missing standard blocks are auto-seeded if blocks exist but standard blocks are missing
      if (blocks.length > 0) {
        const standardBlocks = extractBlocksFromNorms(pageSlug);
        if (standardBlocks.length > 0) {
          const existingKeys = new Set(blocks.map((b: any) => b.sectionKey));
          const missing = standardBlocks.filter((b: any) => !existingKeys.has(b.sectionKey));
          if (missing.length > 0) {
            for (const m of missing) {
              await PageBlock.findOneAndUpdate(
                { pageSlug: m.pageSlug, sectionKey: m.sectionKey },
                { $setOnInsert: m },
                { upsert: true, returnDocument: "after" }
              );
            }
            blocks = await PageBlock.find({ pageSlug }).sort({ order: 1 }).lean();
          }
        }
      }

      // Clean up obsolete duplicate 'ayushman' block if present for page 'home'
      if (pageSlug === "home") {
        try {
          await PageBlock.deleteMany({ pageSlug: "home", sectionKey: "ayushman" });
        } catch (e: any) {
          console.warn("[CMS-Blocks] Cleanup duplicate ayushman block error:", e?.message);
        }
        blocks = blocks.filter((b: any) => b.sectionKey !== "ayushman");
      }

      // Clean up obsolete duplicate/phantom blocks ('mission', 'hero', 'vision', 'excellence', 'futureVision') if present for page 'the-synergy-story'
      if (pageSlug === "the-synergy-story") {
        try {
          await PageBlock.deleteMany({
            pageSlug: "the-synergy-story",
            sectionKey: { $in: ["mission", "hero", "vision", "excellence", "futureVision"] },
          });
        } catch (e: any) {
          console.warn("[CMS-Blocks] Cleanup duplicate mission/hero/vision/excellence/futureVision block error:", e?.message);
        }
        blocks = blocks.filter(
          (b: any) =>
            b.sectionKey !== "mission" &&
            b.sectionKey !== "hero" &&
            b.sectionKey !== "vision" &&
            b.sectionKey !== "excellence" &&
            b.sectionKey !== "futureVision"
        );
      }

      // Clean up obsolete legacy blocks ('hero', 'locations') if present for page 'contact'
      if (pageSlug === "contact") {
        try {
          await PageBlock.deleteMany({
            pageSlug: "contact",
            sectionKey: { $in: ["hero", "locations"] },
          });
        } catch (e: any) {
          console.warn("[CMS-Blocks] Cleanup obsolete contact hero/locations block error:", e?.message);
        }
        blocks = blocks.filter(
          (b: any) => b.sectionKey !== "hero" && b.sectionKey !== "locations"
        );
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
        { upsert: true, returnDocument: "after", setDefaultsOnInsert: true }
      );

      // Bidirectional sync to cms-json files on disk & MongoDB <pageSlug>-cms
      await syncPageBlockToNormJson(pageSlug, sectionKey, contentEn, contentHi, user.name || user.email);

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

      // Synchronize to norm JSON on disk & MongoDB <pageSlug>-cms
      await syncPageBlockToNormJson(pageSlug, sectionKey, contentEn, contentHi, user.name || user.email);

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

// DELETE /api/admin/cms/blocks?pageSlug=xxx&sectionKey=yyy
export const DELETE = withAuth(
  async (req: NextRequest, { user }) => {
    try {
      await connectDB();
      const { searchParams } = new URL(req.url);
      const pageSlug = searchParams.get("pageSlug");
      const sectionKey = searchParams.get("sectionKey");

      if (!pageSlug || !sectionKey) {
        return NextResponse.json(
          { error: "pageSlug and sectionKey are required." },
          { status: 400 }
        );
      }

      await PageBlock.findOneAndDelete({ pageSlug, sectionKey });

      // Synchronize removal to disk JSON file & MongoDB <pageSlug>-cms
      await removePageBlockFromNormJson(pageSlug, sectionKey, user.name || user.email);

      return NextResponse.json({
        success: true,
        message: "Section block removed successfully.",
      });
    } catch (err: any) {
      return NextResponse.json(
        { error: "Failed to delete block: " + err.message },
        { status: 500 }
      );
    }
  },
  { requiredPermission: PERMISSIONS.CONTENT_EDIT }
);
