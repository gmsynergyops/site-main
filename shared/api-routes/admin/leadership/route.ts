import { NextRequest, NextResponse } from "next/server";
import { withAuth } from "@features/users/lib/api-guard";
import { PERMISSIONS } from "@features/users/lib/rbac";
import { connectDB } from "@shared/lib/mongodb";
import { Leader } from "@features/leadership/models/Leader";
import { revalidatePath } from "next/cache";
import fs from "fs";
import path from "path";

import { resolveCmsJsonPath } from "@features/cms/lib/cms-json-paths";

const MESSAGES_DIR = path.join(process.cwd(), "shared", "data", "messages");

function readJsonFile(filename: string): Record<string, any> {
  const filePath = path.join(MESSAGES_DIR, filename);
  if (!fs.existsSync(filePath)) return {};
  try {
    return JSON.parse(fs.readFileSync(filePath, "utf-8"));
  } catch {
    return {};
  }
}

function writeJsonFile(filename: string, data: Record<string, any>): void {
  const filePath = path.join(MESSAGES_DIR, filename);
  fs.writeFileSync(filePath, JSON.stringify(data, null, 4), "utf-8");
}

function readCmsJson(filename: string): Record<string, any> {
  const filePath = resolveCmsJsonPath(filename);
  if (!fs.existsSync(filePath)) return {};
  try {
    return JSON.parse(fs.readFileSync(filePath, "utf-8"));
  } catch {
    return {};
  }
}

function writeCmsJson(filename: string, data: Record<string, any>): void {
  const filePath = resolveCmsJsonPath(filename);
  fs.writeFileSync(filePath, JSON.stringify(data, null, 2), "utf-8");
}

const DEFAULT_LEADERS = [
  {
    slug: "Dr-Alok-Tiwari",
    nameEn: "Dr. Alok Tiwari",
    nameHi: "डॉ. आलोक तिवारी",
    roleEn: "Managing Director & Senior Surgical Oncologist",
    roleHi: "प्रबंध निदेशक एवं वरिष्ठ सर्जिकल ऑन्कोलॉजिस्ट",
    qualificationEn: "Chief Surgical Oncologist, MBBS (Gold Medalist), MS (Gen Surgery) KGMU Lucknow, DNB, Dip MAS, daVinciXi Certified Robotic Onco Surgeon, Surgical Oncology, ESSO (Breast Oncoplasty), FMAS, FALS (Colorectal)",
    qualificationHi: "चीफ सर्जिकल ऑन्कोलॉजिस्ट, एमबीबीएस (स्वर्ण पदक विजेता), एमएस (जनरल सर्जरी) केजीएमयू लखनऊ, डीएनबी, डिप एमएएस, दाविंची एक्सआई प्रमाणित रोबोटिक ऑन्को सर्जन, सर्जिकल ऑन्कोलॉजी, ईएसएसओ (ब्रेस्ट ऑन्कोप्लास्टी), एफएमएएस, एफएएलएस (कोलोरेक्टल)",
    shortBioEn: "MBBS (Gold Medalist), MS (Gen Surgery), KGMU Lucknow, DNB Superspeciality (Surgical Oncology), ESSO (Breast Oncoplasty), FMAS, FALS (Colorectal), Dip MAS, daVinciXi Certified Robotic Onco Surgeon",
    shortBioHi: "एमबीबीएस (गोल्ड मेडलिस्ट), एमएस (जनरल सर्जरी), केजीएमयू लखनऊ, डीएनबी सुपरस्पेशलिटी (सर्जिकल ऑन्कोलॉजी), ईएसएसओ (ब्रेस्ट ऑन्कोप्लास्टी), एफएमएएस, एफएएलएस (कोलोरेक्टल), डिप एमएएस, डा विंचीएक्सआई प्रमाणित रोबोटिक ऑन्को सर्जन",
    image: "/leaders/doc-alok-tiwari-card.webp",
    fullImage: "/leaders/doc-alok-tiwari.webp",
    greetingEn: "Welcome to Synergy Super Speciality Hospital & Cancer Institute.",
    greetingHi: "सिनर्जी सुपर स्पेशलिटी अस्पताल और कैंसर संस्थान में आपका स्वागत है।",
    messageEn: [
      "Healthcare is not merely about treating diseases—it is about restoring hope, protecting dignity, and transforming lives. Every patient who walks through our doors entrusts us with something invaluable: their faith. At Synergy, we consider that trust our greatest responsibility.",
      "When we established Synergy in 2023, our vision extended far beyond building another hospital. We envisioned creating a centre of excellence where advanced technology, clinical expertise, ethical medical practice, and compassionate care work together to provide the best possible outcomes for every patient. Today, that vision continues to guide every decision we make.",
      "As a Surgical Oncologist, I have witnessed the emotional, physical, and financial challenges that cancer brings to patients and their families. These experiences strengthened my belief that no patient should lose hope because of cancer, and no family should be denied quality treatment because of financial limitations.",
      "At Synergy, we have built an integrated ecosystem of care that combines Surgical Oncology, Medical Oncology, Radiation Oncology, Pediatric Oncology, Critical Care, Trauma Services, and multiple super-specialty departments under one roof. Our multidisciplinary approach ensures that every patient receives personalized, evidence-based treatment supported by the latest medical technology and internationally accepted clinical protocols.",
      "Our aspiration goes beyond the walls of our hospital. We are committed to making quality healthcare accessible across Eastern Uttar Pradesh, Western Bihar, and Southern Nepal through our expanding network of peripheral centres, community outreach programs, cancer awareness initiatives, early detection services, and preventive healthcare campaigns. We firmly believe that early diagnosis, timely intervention, and patient education can save thousands of lives."
    ],
    messageHi: [
      "स्वास्थ्य सेवा केवल बीमारियों के इलाज के बारे में नहीं है—यह आशा को पुनर्स्थापित करने, गरिमा की रक्षा करने और जीवन को बदलने के बारे में है। हमारे दरवाजों से प्रवेश करने वाला प्रत्येक मरीज हमें एक अमूल्य चीज सौंपता है: उनका विश्वास। सिनर्जी में, हम उस विश्वास को अपनी सबसे बड़ी जिम्मेदारी मानते हैं।",
      "जब हमने 2023 में सिनर्जी की स्थापना की, तो हमारा दृष्टिकोण केवल एक और अस्पताल बनाने से कहीं आगे था। हमने एक ऐसा उत्कृष्टता केंद्र बनाने की कल्पना की थी जहां उन्नत तकनीक, नैदानिक ​​विशेषज्ञता, नैतिक चिकित्सा पद्धति और करुणामय देखभाल मिलकर प्रत्येक मरीज के लिए सर्वोत्तम संभव परिणाम प्रदान करें। आज भी वह दृष्टिकोण हमारे हर निर्णय का मार्गदर्शन करता है।",
      "एक सर्जिकल ऑन्कोलॉजिस्ट के रूप में, मैंने उन भावनात्मक, शारीरिक और वित्तीय चुनौतियों को देखा है जो कैंसर रोगियों और उनके परिवारों के सामने लाता है। इन अनुभवों ने मेरे इस विश्वास को मजबूत किया कि कैंसर के कारण किसी भी मरीज को आशा नहीं खोनी चाहिए, और वित्तीय सीमाओं के कारण किसी भी परिवार को गुणवत्तापूर्ण उपचार से वंचित नहीं किया जाना चाहिए।",
      "सिनर्जी में, हमने देखभाल का एक एकीकृत पारिस्थितिकी तंत्र बनाया है जो एक ही छत के नीचे सर्जिकल ऑन्कोलॉजी, मेडिकल ऑन्कोलॉजी, रेडिएशन ऑन्कोलॉजी, बाल रोग ऑन्कोलॉजी, क्रिटिकल केयर, ट्रॉमा सेवाओं और कई सुपर-स्पेशियलिटी विभागों को जोड़ता है। हमारा बहु-विषयक दृष्टिकोण यह सुनिश्चित करता है कि प्रत्येक मरीज को नवीनतम चिकित्सा तकनीक और अंतरराष्ट्रीय स्तर पर स्वीकृत क्लिनिकल प्रोटोकॉल द्वारा समर्थित व्यक्तिगत, साक्ष्य-आधारित उपचार प्राप्त हो।",
      "हमारी आकांक्षा हमारे अस्पताल की दीवारों से परे है। हम अपने बढ़ते पेरिफेरल केंद्रों, सामुदायिक आउटरीच कार्यक्रमों, कैंसर जागरूकता पहलों, शीघ्र पहचान सेवाओं और निवारक स्वास्थ्य देखभाल अभियानों के माध्यम से पूर्वी उत्तर प्रदेश, पश्चिमी बिहार और दक्षिणी नेपाल में गुणवत्तापूर्ण स्वास्थ्य सेवा को सुलभ बनाने के लिए प्रतिबद्ध हैं। हमारा दृढ़ विश्वास है कि शीघ्र निदान, समय पर हस्तक्षेप और रोगी शिक्षा से हजारों जीवन बचाए जा सकते हैं।"
    ],
    visionTitleEn: "My Dream",
    visionTitleHi: "मेरा सपना",
    visionTextEn: "To build a future where no family in Purvanchal, Western Bihar, or Southern Nepal loses a loved one because cancer was diagnosed too late, quality treatment was inaccessible, or financial hardship became a barrier to care.",
    visionTextHi: "एक ऐसा भविष्य बनाना जहां पूर्वांचल, पश्चिमी बिहार या दक्षिणी नेपाल में कोई भी परिवार अपने प्रियजन को इसलिए न खोए क्योंकि कैंसर का निदान बहुत देर से हुआ था, गुणवत्तापूर्ण उपचार दुर्गम था, या वित्तीय कठिनाई देखभाल में बाधा बन गई थी।",
    commitmentEn: [
      "This mission inspires every member of the Synergy family to work with compassion, integrity, innovation, and excellence every single day.",
      "The journey of healthcare never stands still. We will continue investing in advanced technologies, robotic surgery, radiation oncology, academic excellence, research, digital healthcare, and highly skilled professionals so that our patients receive treatment comparable to the finest healthcare institutions in the country.",
      "On behalf of our entire team, I sincerely thank every patient, family member, healthcare professional, and well-wisher for placing their trust in Synergy. Your confidence motivates us to continuously raise the standards of healthcare and pursue excellence without compromise.",
      "Together, let us build a healthier future—where hope triumphs over fear, compassion overcomes suffering, and quality healthcare reaches every individual who needs it."
    ],
    commitmentHi: [
      "यह मिशन सिनर्जी परिवार के प्रत्येक सदस्य को हर दिन करुणा, अखंडता, नवाचार और उत्कृष्टता के साथ काम करने के लिए प्रेरित करता है।",
      "स्वास्थ्य सेवा की यात्रा कभी स्थिर नहीं रहती। हम उन्नत तकनीकों, रोबोटिक सर्जरी, रेडिएशन ऑन्कोलॉजी, शैक्षणिक उत्कृष्टता, अनुसंधान, डिजिटल स्वास्थ्य सेवा और अत्यधिक कुशल पेशेवरों में निवेश करना जारी रखेंगे ताकि हमारे मरीजों को देश के बेहतरीन स्वास्थ्य संस्थानों के बराबर उपचार मिल सके।",
      "हमारी पूरी टीम की ओर से, मैं सिनर्जी में अपना विश्वास रखने के लिए प्रत्येक मरीज, परिवार के सदस्य, स्वास्थ्य सेवा पेशेवर और शुभचिंतक का दिल से आभार व्यक्त करता हूं। आपका विश्वास हमें स्वास्थ्य सेवा के मानकों को लगातार बढ़ाने और बिना किसी समझौते के उत्कृष्टता हासिल करने के लिए प्रेरित करता है।",
      "आइए, मिलकर एक स्वस्थ भविष्य का निर्माण करें—जहां आशा भय पर विजय प्राप्त करे, करुणा पीड़ा पर विजय प्राप्त करे, और गुणवत्तापूर्ण स्वास्थ्य सेवा हर उस व्यक्ति तक पहुंचे जिसे इसकी आवश्यकता है।"
    ],
    closingEn: "With warm regards,",
    closingHi: "सस्नेह अभिवादन सहित,",
    organizationEn: "Synergy Super Speciality Hospital & Cancer Institute",
    organizationHi: "सिनर्जी सुपर स्पेशलिटी अस्पताल और कैंसर संस्थान",
    order: 1,
    isActive: true,
  },
  {
    slug: "Dr-Saurabh-Mishra",
    nameEn: "Dr. Saurabh Mishra",
    nameHi: "डॉ. सौरभ मिश्रा",
    roleEn: "Medical Director & CEO | Senior Medical Oncologist",
    roleHi: "चिकित्सा निदेशक एवं सीईओ | वरिष्ठ मेडिकल ऑन्कोलॉजिस्ट",
    qualificationEn: "Medical Oncologist & Haemat Oncologist, Director Synergy Super Speciality Hospital & Cancer Institute, MBBS (KGMU), MD (Internal Medicine), ECMO, DNB",
    qualificationHi: "मेडिकल ऑन्कोलॉजिस्ट एवं हेमेटो ऑन्कोलॉजिस्ट, निदेशक सिनर्जी सुपर स्पेशलिटी अस्पताल और कैंसर संस्थान, एमबीबीएस (केजीएमयू), एमडी (इंटरनल मेडिसिन), ईसीएमओ, डीएनबी",
    shortBioEn: "Director – Synergy Superspeciality Hospital and Cancer Institute. M.B.B.S. (KGMU), M.D. (Internal Medicine), ECMO, D.N.B. Superspeciality (Medical Oncology).",
    shortBioHi: "निदेशक – सिनर्जी सुपरस्पेशलिटी हॉस्पिटल और कैंसर इंस्टिट्यूट। एम.बी.बी.एस. (केजीएमयू), एम.डी. (इंटरनल मेडिसिन), ईसीएमओ, ड.एन.बी. सुपरस्पेशलिटी (मेडिकल ऑन्कोलॉजी)।",
    image: "/leaders/doc-saurabh-mishra-card.webp",
    fullImage: "/leaders/doc-saurabh-mishra.webp",
    greetingEn: "Welcome to Synergy Super Speciality Hospital & Cancer Institute.",
    greetingHi: "सिनर्जी सुपर स्पेशलिटी अस्पताल और कैंसर संस्थान में आपका स्वागत है।",
    messageEn: [
      "Healthcare is not only about curing illnesses—it is about delivering care with compassion, ensuring patient safety, and building trust through clinical excellence. Every patient who comes to Synergy places immense faith in us, and we consider it our responsibility to honour that trust with the highest standards of medical care.",
      "At Synergy, our vision has always been to create a healthcare institution where quality, innovation, ethics, and compassion come together to provide exceptional patient outcomes. As Medical Director & CEO, my commitment is to ensure that every department, every healthcare professional, and every process works together with one common purpose—to place the patient at the centre of everything we do.",
      "We continuously invest in advanced medical technology, highly skilled professionals, evidence-based clinical practices, and internationally recognized quality standards to ensure that our patients receive safe, effective, and personalized treatment. Every milestone we achieve reflects our unwavering commitment to excellence and continuous improvement.",
      "Our responsibility extends beyond the hospital campus. We are dedicated to expanding access to advanced healthcare across Purvanchal, Western Bihar, and Southern Nepal through specialized services, peripheral centres, preventive healthcare initiatives, early diagnosis programs, and community outreach. We believe that quality healthcare should be accessible to every individual, regardless of geography or socioeconomic status."
    ],
    messageHi: [
      "स्वास्थ्य सेवा केवल बीमारियों को ठीक करने के बारे में नहीं है—यह करुणा के साथ देखभाल प्रदान करने, रोगी सुरक्षा सुनिश्चित करने और क्लिनिकल उत्कृष्टता के माध्यम से विश्वास का निर्माण करने के बारे में है। सिनर्जी में आने वाला प्रत्येक मरीज हम पर अत्यधिक विश्वास रखता है, और हम चिकित्सा देखभाल के उच्चतम मानकों के साथ उस विश्वास का सम्मान करना अपनी जिम्मेदारी मानते हैं।",
      "सिनर्जी में, हमारा दृष्टिकोण हमेशा से एक ऐसा स्वास्थ्य संस्थान बनाने का रहा है जहां गुणवत्ता, नवाचार, नैतिकता और करुणा एक साथ मिलकर असाधारण रोगी परिणाम प्रदान करें। मेडिकल डायरेक्टर और सीईओ के रूप में, मेरी प्रतिबद्धता यह सुनिश्चित करने की है कि हर विभाग, हर स्वास्थ्य सेवा पेशेवर और हर प्रक्रिया एक साझा उद्देश्य के साथ काम करे—रोगी को हमारे हर काम के केंद्र में रखना।",
      "हम उन्नत चिकित्सा तकनीक, अत्यधिक कुशल पेशेवरों, साक्ष्य-आधारित नैदानिक ​​पद्धतियों और अंतरराष्ट्रीय स्तर पर मान्यता प्राप्त गुणवत्ता मानकों में लगातार निवेश करते हैं ताकि यह सुनिश्चित हो सके कि हमारे मरीजों को सुरक्षित, प्रभावी और व्यक्तिगत उपचार मिले। हमारे द्वारा हासिल किया गया हर मील का पत्थर उत्कृष्टता और निरंतर सुधार के प्रति हमारी अटूट प्रतिबद्धता को दर्शाता है।",
      "हमारी जिम्मेदारी अस्पताल परिसर से परे फैली हुई है। हम विशेष सेवाओं, पेरिफेरल केंद्रों, निवारक स्वास्थ्य देखभाल पहलों, शीघ्र निदान कार्यक्रमों और सामुदायिक आउटरीच के माध्यम से पूर्वांचल, पश्चिमी बिहार और दक्षिणी नेपाल में उन्नत स्वास्थ्य सेवा तक पहुंच का विस्तार करने के लिए समर्पित हैं। हमारा मानना ​​है कि भूगोल या सामाजिक-आर्थिक स्थिति की परवाह किए बिना प्रत्येक व्यक्ति के लिए गुणवत्तापूर्ण स्वास्थ्य सेवा सुलभ होनी चाहिए।"
    ],
    visionTitleEn: "My Vision",
    visionTitleHi: "मेरा दृष्टिकोण",
    visionTextEn: "To build a healthcare ecosystem where every patient receives timely, world-class treatment with dignity, where innovation drives better outcomes, and where no life is compromised due to delayed or inaccessible healthcare.",
    visionTextHi: "एक ऐसा स्वास्थ्य सेवा पारिस्थितिकी तंत्र बनाना जहां प्रत्येक रोगी को गरिमा के साथ समय पर, विश्व स्तरीय उपचार मिले, जहां नवाचार बेहतर परिणामों को प्रेरित करे, और जहां विलंबित या दुर्गम स्वास्थ्य सेवा के कारण किसी भी जीवन से समझौता न हो।",
    commitmentEn: [
      "This vision inspires every member of the Synergy family to uphold the values of compassion, integrity, accountability, and excellence in every interaction and every decision.",
      "Healthcare is constantly evolving, and so are we. We remain committed to embracing innovation, strengthening our clinical services, enhancing patient experience, and setting new benchmarks in quality healthcare for the communities we proudly serve.",
      "On behalf of our entire team, I sincerely thank our patients, their families, our dedicated healthcare professionals, and our well-wishers for their continued trust and confidence.",
      "Together, we will continue building a healthier future founded on excellence, compassion, and hope."
    ],
    commitmentHi: [
      "यह दृष्टिकोण सिनर्जी परिवार के प्रत्येक सदस्य को हर बातचीत और हर निर्णय में करुणा, अखंडता, जवाबदेही और उत्कृष्टता के मूल्यों को बनाए रखने के लिए प्रेरित करता है।",
      "स्वास्थ्य सेवा लगातार विकसित हो रही है, और हम भी। हम नवाचार को अपनाने, अपनी नैदानिक ​​सेवाओं को मजबूत करने, रोगी के अनुभव को बढ़ाने और उन समुदायों के लिए गुणवत्तापूर्ण स्वास्थ्य सेवा में नए मानक स्थापित करने के लिए प्रतिबद्ध हैं जिनकी हम गर्व से सेवा करते हैं।",
      "हमारी पूरी टीम की ओर से, मैं अपने मरीजों, उनके परिवारों, हमारे समर्पित स्वास्थ्य सेवा पेशेवरों और हमारे शुभचिंतकों के निरंतर विश्वास और भरोसे के लिए उनका दिल से आभार व्यक्त करता हूं।",
      "हम मिलकर उत्कृष्टता, करुणा और आशा पर आधारित एक स्वस्थ भविष्य का निर्माण जारी रखेंगे।"
    ],
    closingEn: "With warm regards,",
    closingHi: "सस्नेह अभिवादन सहित,",
    organizationEn: "Synergy Super Speciality Hospital & Cancer Institute",
    organizationHi: "सिनर्जी सुपर स्पेशलिटी अस्पताल और कैंसर संस्थान",
    order: 2,
    isActive: true,
  },
  {
    slug: "Dr-Anjali-Jain",
    nameEn: "Dr. Anjali Jain",
    nameHi: "डॉ. अंजलि जैन",
    roleEn: "Administrative Director | Senior Gynaecologic Oncologist",
    roleHi: "प्रशासनिक निदेशक | वरिष्ठ स्त्री रोग ऑन्कोलॉजिस्ट",
    qualificationEn: "MBBS, DGO, DNB, FMAS, FARIS, Fellowship in Advanced Robotic and Innovative Surgery Royal College of Surgeons of Edinburgh, Fellowship in Gynae Oncology (ESGO Certified Gynae Oncologist), C.O.: Massachusetts General Hospital, Boston, U.S., C.O.: Gemelli Hospital, Rome, Italy",
    qualificationHi: "एमबीबीएस, डीजीओ, डीएनबी, एफएमएएस, एफएआरआईएस, रॉयल कॉलेज ऑफ सर्जन्स ऑफ एडिनबर्ग से उन्नत रोबोटिक और इनोवेटिव सर्जरी में फेलोशिप, गाइनी ऑन्कोलॉजी में फेलोशिप (ईएसजीओ प्रमाणित गाइनी ऑन्कोलॉजिस्ट)",
    shortBioEn: "Dr. Anjali Jain Director and Head, Department of Gynae & Oncology. Dr. Anjali Jain is a renowned gynae oncologist, laparoscopic and robotic surgeon, presently working at Synergy Super Speciality Hospital & Cancer Institute.",
    shortBioHi: "डॉ. अंजलि जैन निदेशक और प्रमुख, गाइन और ऑन्कोलॉजी विभाग। डॉ. अंजलि जैन एक प्रसिद्ध गाइन ऑन्कोलॉजिस्ट, लैप्रोस्कोपिक और रोबोटिक सर्जन हैं, वर्तमान में सिनर्जी सुपरस्पेशलिटी हॉस्पिटल और कैंसर इंस्टिट्यूट में कार्यरत हैं।",
    image: "/leaders/doc-anjali-jain-card.webp",
    fullImage: "/leaders/doc-anjali-jain.webp",
    greetingEn: "Welcome to Synergy Super Speciality Hospital & Cancer Institute.",
    greetingHi: "सिनर्जी सुपर स्पेशलिटी अस्पताल और कैंसर संस्थान में आपका स्वागत है।",
    messageEn: [
      "At Synergy, we believe that exceptional healthcare is built not only on medical expertise but also on compassion, efficiency, transparency, and a seamless patient experience. Every patient who enters our hospital deserves to feel safe, respected, and cared for from the very first interaction until complete recovery.",
      "As the Administrative Director, my responsibility is to ensure that every aspect of our hospital—from patient services and infrastructure to clinical coordination and support systems—works together with excellence and efficiency. Our goal is to create an environment where patients and their families receive not only outstanding medical treatment but also comfort, confidence, and compassionate support throughout their healthcare journey.",
      "As a Gynaecologic Oncologist, I understand that healing extends beyond treatment. It requires empathy, dignity, clear communication, and a dedicated team working together for the well-being of every patient. These values form the foundation of our organizational culture.",
      "Our commitment extends beyond the hospital walls. We are continuously strengthening healthcare services across Eastern U.P, Western Bihar, and Southern Nepal by enhancing accessibility, improving patient care systems, embracing innovation, and maintaining the highest standards of quality and safety."
    ],
    messageHi: [
      "सिनर्जी में, हमारा मानना ​​है कि असाधारण स्वास्थ्य सेवा न केवल चिकित्सा विशेषज्ञता पर बनाई जाती है, बल्कि करुणा, दक्षता, पारदर्शिता और एक सहज रोगी अनुभव पर भी बनाई जाती है। हमारे अस्पताल में प्रवेश करने वाला प्रत्येक मरीज पहली बातचीत से लेकर पूरी तरह ठीक होने तक सुरक्षित, सम्मानित और देखभाल महसूस करने का हकदार है।",
      "प्रशासनिक निदेशक के रूप में, मेरी जिम्मेदारी यह सुनिश्चित करना है कि हमारे अस्पताल का प्रत्येक पहलू—रोगी सेवाओं और बुनियादी ढांचे से लेकर क्लिनिकल समन्वय और सहायता प्रणालियों तक—उत्कृष्टता और दक्षता के साथ काम करे। हमारा लक्ष्य एक ऐसा वातावरण बनाना है जहां मरीजों और उनके परिवारों को न केवल उत्कृष्ट चिकित्सा उपचार मिले बल्कि उनकी स्वास्थ्य यात्रा के दौरान आराम, विश्वास और करुणामय सहयोग भी मिले।",
      "एक स्त्री रोग विशेषज्ञ के रूप में, मैं समझती हूं कि उपचार केवल दवाओं तक सीमित नहीं है। इसके लिए सहानुभूति, गरिमा, स्पष्ट संचार और प्रत्येक रोगी की भलाई के लिए मिलकर काम करने वाली एक समर्पित टीम की आवश्यकता होती है। ये मूल्य हमारी संगठनात्मक संस्कृति की नींव बनाते हैं।",
      "हमारी प्रतिबद्धता अस्पताल की दीवारों से परे फैली हुई है। हम पहुंच बढ़ाकर, रोगी देखभाल प्रणालियों में सुधार करके, नवाचार को अपनाकर और गुणवत्ता और सुरक्षा के उच्चतम मानकों को बनाए रखकर पूर्वी यूपी, पश्चिमी बिहार और दक्षिणी नेपाल में स्वास्थ्य सेवाओं को लगातार मजबूत कर रहे हैं।"
    ],
    visionTitleEn: "My Vision",
    visionTitleHi: "मेरा दृष्टिकोण",
    visionTextEn: "To build a patient-centric healthcare environment where every individual experiences compassion, every woman receives timely and specialized care, and every family finds confidence in the quality of healthcare we provide.",
    visionTextHi: "एक मरीज-केंद्रित स्वास्थ्य सेवा वातावरण का निर्माण करना जहां प्रत्येक व्यक्ति करुणा का अनुभव करे, प्रत्येक महिला को समय पर और विशेष देखभाल मिले, और प्रत्येक परिवार को हमारे द्वारा प्रदान की जाने वाली स्वास्थ्य सेवा की गुणवत्ता पर विश्वास हो।",
    commitmentEn: [
      "This vision guides every operational and clinical initiative at Synergy, inspiring us to continuously innovate, improve, and elevate the standards of healthcare administration.",
      "We will continue investing in modern patient amenities, advanced healthcare technologies, enhanced patient safety systems, and continuous staff development to provide an unmatched healing experience.",
      "On behalf of the administration and management team, I express my sincere gratitude to our patients and their families for entrusting us with their healthcare needs.",
      "Together, let us build a healthier tomorrow defined by dignity, compassionate service, and excellence in care."
    ],
    commitmentHi: [
      "यह दृष्टिकोण सिनर्जी में प्रत्येक परिचालन और क्लिनिकल पहल का मार्गदर्शन करता है, जो हमें स्वास्थ्य सेवा प्रशासन के मानकों को लगातार नया रूप देने, सुधारने और ऊंचा उठाने के लिए प्रेरित करता है।",
      "हम एक बेजोड़ उपचार अनुभव प्रदान करने के लिए आधुनिक रोगी सुविधाओं, उन्नत स्वास्थ्य तकनीकों, बढ़ी हुई रोगी सुरक्षा प्रणालियों और निरंतर कर्मचारी विकास में निवेश करना जारी रखेंगे।",
      "प्रशासन और प्रबंधन टीम की ओर से, मैं अपने मरीजों और उनके परिवारों को उनकी स्वास्थ्य संबंधी जरूरतों के लिए हम पर भरोसा करने के लिए हार्दिक आभार व्यक्त करती हूं।",
      "आइए मिलकर गरिमा, करुणामय सेवा और देखभाल में उत्कृष्टता द्वारा परिभाषित एक स्वस्थ कल का निर्माण करें।"
    ],
    closingEn: "With warm regards,",
    closingHi: "सस्नेह अभिवादन सहित,",
    organizationEn: "Synergy Super Speciality Hospital & Cancer Institute",
    organizationHi: "सिनर्जी सुपर स्पेशलिटी अस्पताल और कैंसर संस्थान",
    order: 3,
    isActive: true,
  },
];

// GET /api/admin/leadership - List all leadership doctors
export const GET = withAuth(
  async () => {
    try {
      await connectDB();
      let leaders = await Leader.find().sort({ order: 1, createdAt: 1 }).lean();

      // Seed if empty, or sync if existing data has stub content (< 3 paragraphs)
      if (!leaders || leaders.length === 0) {
        await Leader.insertMany(DEFAULT_LEADERS);
        leaders = await Leader.find().sort({ order: 1, createdAt: 1 }).lean();
      } else {
        // Check if any default leader has stub content
        const needsUpdate = leaders.some(
          (l) => !l.messageEn || l.messageEn.length < 3 || !l.organizationEn
        );
        if (needsUpdate) {
          for (const def of DEFAULT_LEADERS) {
            await Leader.findOneAndUpdate(
              { slug: def.slug },
              { $set: def },
              { upsert: true }
            );
          }
          leaders = await Leader.find().sort({ order: 1, createdAt: 1 }).lean();
        }
      }

      return NextResponse.json({ leaders });
    } catch (err: any) {
      console.error("Error fetching leadership list:", err);
      return NextResponse.json({ error: err.message || "Failed to fetch leadership" }, { status: 500 });
    }
  },
  { requiredPermission: PERMISSIONS.CONTENT_VIEW }
);

// POST /api/admin/leadership - Create or update a leader
export const POST = withAuth(
  async (req: NextRequest, { user }) => {
    try {
      await connectDB();
      const body = await req.json();
      const { _id, slug, ...rest } = body;

      if (!slug || !rest.nameEn || !rest.nameHi) {
        return NextResponse.json(
          { error: "Doctor slug, English name, and Hindi name are required." },
          { status: 400 }
        );
      }

      let savedLeader;
      if (_id) {
        savedLeader = await Leader.findByIdAndUpdate(
          _id,
          { ...rest, slug, updatedBy: user.name },
          { returnDocument: "after", runValidators: true }
        );
      } else {
        savedLeader = await Leader.findOneAndUpdate(
          { slug },
          { ...rest, slug, createdBy: user.name, updatedBy: user.name },
          { upsert: true, returnDocument: "after", setDefaultsOnInsert: true }
        );
      }

      // Sync with data/messages/en.json and hi.json
      try {
        const enFull = readJsonFile("en.json");
        const hiFull = readJsonFile("hi.json");

        // Map slug to leader key (e.g. Dr-Alok-Tiwari -> alok / drAlokTiwari)
        const keyMap: Record<string, { leadKey: string; doctorKey: string }> = {
          "Dr-Alok-Tiwari": { leadKey: "alok", doctorKey: "drAlokTiwari" },
          "Dr-Saurabh-Mishra": { leadKey: "saurabh", doctorKey: "drSaurabhMishra" },
          "Dr-Anjali-Jain": { leadKey: "anjali", doctorKey: "drAnjaliJain" },
        };

        const mapped = keyMap[slug];
        if (mapped) {
          // Update leadershipData
          if (!enFull.leadershipData) enFull.leadershipData = {};
          if (!hiFull.leadershipData) hiFull.leadershipData = {};

          enFull.leadershipData[mapped.leadKey] = {
            name: rest.nameEn,
            designation: rest.roleEn,
            qualification: rest.qualificationEn,
            image: rest.fullImage || rest.image,
            greeting: rest.greetingEn || "Namaste and Warm Greetings,",
            message: Array.isArray(rest.messageEn) ? rest.messageEn : [rest.messageEn].filter(Boolean),
            vision: {
              title: rest.visionTitleEn || "Our Vision for Care",
              text: rest.visionTextEn || "",
            },
            commitment: Array.isArray(rest.commitmentEn) ? rest.commitmentEn : [rest.commitmentEn].filter(Boolean),
            closing: rest.closingEn || "With Warm Regards,",
            organization: rest.organizationEn || "Synergy Super Speciality Hospital & Cancer Institute",
          };

          hiFull.leadershipData[mapped.leadKey] = {
            name: rest.nameHi,
            designation: rest.roleHi,
            qualification: rest.qualificationHi,
            image: rest.fullImage || rest.image,
            greeting: rest.greetingHi || "नमस्ते एवं सादर अभिवादन,",
            message: Array.isArray(rest.messageHi) ? rest.messageHi : [rest.messageHi].filter(Boolean),
            vision: {
              title: rest.visionTitleHi || "स्वास्थ्य सेवा के लिए हमारा दृष्टिकोण",
              text: rest.visionTextHi || "",
            },
            commitment: Array.isArray(rest.commitmentHi) ? rest.commitmentHi : [rest.commitmentHi].filter(Boolean),
            closing: rest.closingHi || "सादर शुभकामनाओं सहित,",
            organization: rest.organizationHi || "सिनर्जी सुपर-स्पेशलिटी हॉस्पिटल एवं कैंसर संस्थान",
          };

          // Update leaders for Homepage cards
          if (!enFull.leaders) enFull.leaders = {};
          if (!hiFull.leaders) hiFull.leaders = {};

          enFull.leaders[mapped.doctorKey] = {
            name: rest.nameEn,
            role: rest.roleEn,
            description: rest.shortBioEn || rest.qualificationEn || "",
            image: rest.image,
            onDownload: rest.fullImage || rest.image,
            onReadMore: `/leadership/${slug}`,
          };

          hiFull.leaders[mapped.doctorKey] = {
            name: rest.nameHi,
            role: rest.roleHi,
            description: rest.shortBioHi || rest.qualificationHi || "",
            image: rest.image,
            onDownload: rest.fullImage || rest.image,
            onReadMore: `/leadership/${slug}`,
          };

          writeJsonFile("en.json", enFull);
          writeJsonFile("hi.json", hiFull);
        }

        // Sync with features/leadership/data/cms-json files
        const profileKey = slug.toLowerCase();
        const profiles = readCmsJson("leadership-profiles.json");
        profiles[profileKey] = {
          en: {
            slug,
            name: rest.nameEn,
            designation: rest.roleEn,
            qualification: rest.qualificationEn || "",
            image: rest.fullImage || rest.image,
            greeting: rest.greetingEn || "Namaste and Warm Greetings,",
            message: Array.isArray(rest.messageEn) ? rest.messageEn : [rest.messageEn].filter(Boolean),
            vision: {
              title: rest.visionTitleEn || "Our Vision for Care",
              text: rest.visionTextEn || "",
            },
            commitment: Array.isArray(rest.commitmentEn) ? rest.commitmentEn : [rest.commitmentEn].filter(Boolean),
            closing: rest.closingEn || "With Warm Regards,",
            organization: rest.organizationEn || "Synergy Super Speciality Hospital & Cancer Institute",
          },
          hi: {
            slug,
            name: rest.nameHi,
            designation: rest.roleHi,
            qualification: rest.qualificationHi || "",
            image: rest.fullImage || rest.image,
            greeting: rest.greetingHi || "नमस्ते एवं सादर अभिवादन,",
            message: Array.isArray(rest.messageHi) ? rest.messageHi : [rest.messageHi].filter(Boolean),
            vision: {
              title: rest.visionTitleHi || "स्वास्थ्य सेवा के लिए हमारा दृष्टिकोण",
              text: rest.visionTextHi || "",
            },
            commitment: Array.isArray(rest.commitmentHi) ? rest.commitmentHi : [rest.commitmentHi].filter(Boolean),
            closing: rest.closingHi || "सादर शुभकामनाओं सहित,",
            organization: rest.organizationHi || "सिनर्जी सुपर-स्पेशलिटी हॉस्पिटल एवं कैंसर संस्थान",
          },
        };
        writeCmsJson("leadership-profiles.json", profiles);

        const leadersJson = readCmsJson("leaders.json");
        if (leadersJson.en?.items && leadersJson.hi?.items) {
          const enItem = {
            id: profileKey,
            name: rest.nameEn,
            role: rest.roleEn,
            description: rest.shortBioEn || rest.qualificationEn || "",
            image: rest.image,
            onDownload: rest.fullImage || rest.image,
            onReadMore: `/leadership/${slug}`,
          };
          const hiItem = {
            id: profileKey,
            name: rest.nameHi,
            role: rest.roleHi,
            description: rest.shortBioHi || rest.qualificationHi || "",
            image: rest.image,
            onDownload: rest.fullImage || rest.image,
            onReadMore: `/leadership/${slug}`,
          };

          const enIdx = leadersJson.en.items.findIndex(
            (it: any) => it.id === profileKey || it.onReadMore?.toLowerCase() === `/leadership/${slug}`.toLowerCase()
          );
          if (enIdx >= 0) {
            leadersJson.en.items[enIdx] = enItem;
          } else {
            leadersJson.en.items.push(enItem);
          }

          const hiIdx = leadersJson.hi.items.findIndex(
            (it: any) => it.id === profileKey || it.onReadMore?.toLowerCase() === `/leadership/${slug}`.toLowerCase()
          );
          if (hiIdx >= 0) {
            leadersJson.hi.items[hiIdx] = hiItem;
          } else {
            leadersJson.hi.items.push(hiItem);
          }

          writeCmsJson("leaders.json", leadersJson);
        }
      } catch (syncErr) {
        console.warn("Could not sync leader to JSON files:", syncErr);
      }

      revalidatePath("/");
      revalidatePath("/the-synergy-story");
      revalidatePath(`/leadership/${slug}`);

      return NextResponse.json({ success: true, leader: savedLeader });
    } catch (err: any) {
      console.error("Error saving leader:", err);
      return NextResponse.json({ error: err.message || "Failed to save leader" }, { status: 500 });
    }
  },
  { requiredPermission: PERMISSIONS.CONTENT_EDIT }
);

// DELETE /api/admin/leadership - Delete a leader
export const DELETE = withAuth(
  async (req: NextRequest) => {
    try {
      await connectDB();
      const { searchParams } = new URL(req.url);
      const id = searchParams.get("id");

      if (!id) {
        return NextResponse.json({ error: "Leader ID is required" }, { status: 400 });
      }

      const leaderToDelete = await Leader.findById(id);
      if (leaderToDelete) {
        const slug = leaderToDelete.slug;
        const profileKey = slug.toLowerCase();

        try {
          const profiles = readCmsJson("leadership-profiles.json");
          if (profiles[profileKey]) {
            delete profiles[profileKey];
            writeCmsJson("leadership-profiles.json", profiles);
          }

          const leadersJson = readCmsJson("leaders.json");
          if (leadersJson.en?.items && leadersJson.hi?.items) {
            leadersJson.en.items = leadersJson.en.items.filter(
              (it: any) => it.id !== profileKey && it.onReadMore?.toLowerCase() !== `/leadership/${slug}`.toLowerCase()
            );
            leadersJson.hi.items = leadersJson.hi.items.filter(
              (it: any) => it.id !== profileKey && it.onReadMore?.toLowerCase() !== `/leadership/${slug}`.toLowerCase()
            );
            writeCmsJson("leaders.json", leadersJson);
          }
        } catch (cmsErr) {
          console.warn("Could not prune from cms-json:", cmsErr);
        }
      }

      await Leader.findByIdAndDelete(id);
      revalidatePath("/");
      revalidatePath("/the-synergy-story");
      return NextResponse.json({ success: true });
    } catch (err: any) {
      return NextResponse.json({ error: err.message || "Failed to delete leader" }, { status: 500 });
    }
  },
  { requiredPermission: PERMISSIONS.CONTENT_EDIT }
);
