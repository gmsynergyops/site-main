# Non-Technical Guide: How to Use "Per-Page SEO Studio" (`/admin/seo`)

> **Who is this for?** For our SEO Admin / Marketing team member—written in plain, everyday English with **zero coding required**. Just copy, replace the highlighted words, check for the green **`Valid JSON`** badge, and save.

---

## 1. What Each Box in "Per-Page SEO Studio" Means

When you click **Edit SEO** on any page inside `/admin/seo`, you see 6 main sections:

1. **Indexable & Follow Links (Top-Right Switches)**
   * **Keep BOTH ON (green)** for every public page (Home, Doctors, Services, Cancer Library, Peripheral OPD).
   * *What it does:* Tells Google "Yes, show this page in Google Search."
2. **Meta Title Tag (50–60 characters)**
   * The blue clickable headline people see in Google Search.
   * **Formula:** `[Best Service / Page Topic] in [City/Region] | Synergy Hospital`
   * *Example:* `Best Cancer Hospital in Purvanchal & Gorakhpur | Synergy`
3. **Meta Description Snippet (140–160 characters)**
   * The 2 lines of grey text below the Google headline. Write it like a clear hospital ad with phone/trust proof.
   * *Example:* `Synergy Cancer Hospital Gorakhpur offers robotic cancer surgery, radiation therapy & Ayushman Bharat care across Purvanchal, UP & Bihar. Call +91 7234006595.`
4. **Target Search Keywords (comma-separated)**
   * Put **6 to 12 focused keywords** for *that specific page* (taken from [seo-keywords-purvanchal-up.md](file:///d:/VIACAM-PRODUCTIONS/synergy-new-v3/docs/seo-keywords-purvanchal-up.md)), separated by commas.
   * **Important Rule:** Do NOT paste 200 keywords on every page.
     * On **Breast Cancer page** → put breast cancer keywords (`breast cancer hospital in Gorakhpur, breast cancer doctor in Purvanchal, ...`).
     * On **Peripheral OPD page** → put city keywords (`Siwan Bihar, Sivan, Bettiah, Betia, Maharajganj, Ayodhya, Deoria, Devarya, Siddharthnagar, Siddhatnagar, Barhalganj, Badhalganj, Kushinagar, Kushmi`).
5. **Social Banner Image & Canonical URL**
   * **OG Image:** Upload a `1200×630` image so WhatsApp/Facebook links look clean.
   * **Canonical URL:** Leave blank (it automatically uses the page's own link).
6. **Structured Data (Schema.org JSON-LD)** *(The Code-Looking Box at the Bottom)*
   * **What is it in simple words?**
     Think of Schema (JSON-LD) as an **official digital ID card** that sits invisibly behind the page. Humans don't see it, **Google, ChatGPT, Gemini, and Perplexity read it** to confirm:
     * Who we are (*Hospital / Doctor*)
     * Where we are located (*Chhatrasangh Chauraha & Khajanchi Chauraha, Gorakhpur*)
     * Which cities we serve (*Purvanchal, UP, Siwan, Bettiah, Ayodhya, etc.*)
     * Which questions & answers we solve (*"Which is the best cancer hospital in Purvanchal?"*)
   * **Fastest Way (1 Click — No Typing!):** Fill in Meta Title, Meta Description, Target Search Keywords, and OG Image first, then click **`Auto-Generate Schema`** right above the Structured Data box (keep the dropdown on **`Auto-Detect Type`**, or pick `FAQPage (AEO)`, `Hospital`, `Physician`, etc.). It builds the full valid JSON-LD automatically from your fields!

---

## 2. Three Golden Rules Before Pasting into the Schema Box

1. **Only change text INSIDE double quotes `"..."`** — never delete curly brackets `{ }`, square brackets `[ ]`, colons `:`, or commas `,`.
2. **Always check the badge above the box:**
   * If it says green **`Valid JSON`** → Safe to save!
   * If it says red **`Invalid JSON`** → You probably missed a comma `,` or deleted a quote `"` at the end of a line. Undo and check!
3. Click the **`Format JSON`** button once before saving to keep it tidy.

---

## 3. Which Schema Template Should I Use for Which Page?

| Page You Are Editing | Template to Paste |
|---|---|
| **Homepage (`/`)** | Template 1 (`Hospital` + `areaServed` across Purvanchal/UP/Bihar/Delhi) |
| **Department / Service Pages** (`/services/...`) | Template 2 (`MedicalClinic` / `MedicalSpecialty`) |
| **Doctor / Leadership Pages** (`/leadership/...`) | Template 3 (`Physician`) |
| **Cancer Type Pages** (`/health-library/...`) | Template 4 (`MedicalCondition` + `MedicalWebPage`) |
| **Peripheral OPD / Insurance / FAQ Pages** | Template 5 (`FAQPage` — best for ChatGPT, Gemini & Google AI Overviews!) |

---

## 4. Copy-Paste Ready Schema (JSON-LD) Templates

### Template 1: Homepage (`/`) — Main Hospital Identity + Cities Served
*(Copy everything inside the box below and paste directly into the Homepage's Structured Data box.)*

```json
{
  "@context": "https://schema.org",
  "@type": "Hospital",
  "name": "Synergy Super Speciality Hospital & Cancer Institute",
  "alternateName": ["Synergy Hospital", "Synergy Cancer Hospital", "Synergy Cancer Institute"],
  "url": "https://www.synergycancer.com",
  "telephone": "+91-7234006595",
  "priceRange": "Affordable & Cashless (Ayushman Bharat PM-JAY)",
  "address": [
    {
      "@type": "PostalAddress",
      "streetAddress": "Chhatrasangh Chauraha",
      "addressLocality": "Gorakhpur",
      "addressRegion": "Uttar Pradesh",
      "postalCode": "273001",
      "addressCountry": "IN"
    },
    {
      "@type": "PostalAddress",
      "streetAddress": "GNFT Tower, 1st Floor, Khajanchi Chauraha",
      "addressLocality": "Gorakhpur",
      "addressRegion": "Uttar Pradesh",
      "postalCode": "273001",
      "addressCountry": "IN"
    }
  ],
  "areaServed": [
    "Gorakhpur",
    "Purvanchal",
    "Uttar Pradesh",
    "Kushinagar",
    "Kushmi",
    "Deoria",
    "Devarya",
    "Maharajganj",
    "Ayodhya",
    "Siddharthnagar",
    "Barhalganj",
    "Salempur",
    "Basti",
    "Azamgarh",
    "Mau",
    "Ballia",
    "Siwan",
    "Bettiah",
    "Gopalganj",
    "Delhi NCR",
    "Southern Nepal"
  ],
  "medicalSpecialty": [
    "SurgicalOncology",
    "MedicalOncology",
    "RadiationOncology",
    "Hematology",
    "GynecologicOncology",
    "Cardiology",
    "Neurology",
    "Urology",
    "Nephrology",
    "Gastroenterology",
    "Orthopedics",
    "CriticalCare"
  ]
}
```

---

### Template 2: Any Department / Service Page (`/services/...`)
*(Change the `name`, `description`, `url`, and `medicalSpecialty` to match the department you are editing—e.g. Surgical Oncology, Cardiology, Neurology, Radiation Oncology.)*

```json
{
  "@context": "https://schema.org",
  "@type": "MedicalClinic",
  "name": "Surgical Oncology Department — Synergy Hospital Gorakhpur",
  "description": "Best surgical oncology and daVinci Xi robotic cancer surgery department in Gorakhpur and Purvanchal, Uttar Pradesh.",
  "url": "https://www.synergycancer.com/en/services/surgical-oncology",
  "medicalSpecialty": "Oncologic",
  "telephone": "+91-7234006595",
  "address": {
    "@type": "PostalAddress",
    "streetAddress": "Chhatrasangh Chauraha",
    "addressLocality": "Gorakhpur",
    "addressRegion": "Uttar Pradesh",
    "postalCode": "273001",
    "addressCountry": "IN"
  },
  "areaServed": ["Gorakhpur", "Purvanchal", "Uttar Pradesh", "Siwan", "Bettiah", "Ayodhya", "Deoria", "Maharajganj", "Siddharthnagar", "Kushinagar"]
}
```

---

### Template 3: Doctor / Leadership Page (`/leadership/...`)
*(Replace the doctor's `name`, `jobTitle`, `description`, and `url` for each doctor.)*

```json
{
  "@context": "https://schema.org",
  "@type": "Physician",
  "name": "Dr. Alok Tiwari",
  "jobTitle": "Chief Surgical Oncologist & Managing Director",
  "description": "Senior Surgical Oncologist and daVinci Xi certified Robotic Onco Surgeon at Synergy Cancer Hospital, Gorakhpur, serving patients across Purvanchal and Uttar Pradesh.",
  "url": "https://www.synergycancer.com/en/leadership/Dr-Alok-Tiwari",
  "medicalSpecialty": "Surgical Oncology",
  "worksFor": {
    "@type": "Hospital",
    "name": "Synergy Super Speciality Hospital & Cancer Institute",
    "address": {
      "@type": "PostalAddress",
      "addressLocality": "Gorakhpur",
      "addressRegion": "Uttar Pradesh",
      "addressCountry": "IN"
    }
  }
}
```

---

### Template 4: Cancer Type Page (`/health-library/...`)
*(Change `name`, `alternateName`, `description`, and `url` for Breast Cancer, Oral Cancer, Gallbladder Cancer, Blood Cancer, Lung Cancer, etc.)*

```json
{
  "@context": "https://schema.org",
  "@type": "MedicalWebPage",
  "name": "Breast Cancer Treatment in Gorakhpur & Purvanchal | Synergy Hospital",
  "url": "https://www.synergycancer.com/en/health-library/breast-cancer",
  "about": {
    "@type": "MedicalCondition",
    "name": "Breast Cancer",
    "possibleTreatment": [
      { "@type": "MedicalTherapy", "name": "Surgical Oncology & Breast Oncoplasty" },
      { "@type": "MedicalTherapy", "name": "Chemotherapy & Targeted Therapy" },
      { "@type": "MedicalTherapy", "name": "Radiation Therapy (Linear Accelerator)" }
    ]
  },
  "publisher": {
    "@type": "Hospital",
    "name": "Synergy Super Speciality Hospital & Cancer Institute, Gorakhpur"
  }
}
```

---

### Template 5: AEO / LLMO FAQ Schema (`FAQPage` — For "Which is the best..." & Voice Search!)
*(Paste this on **Peripheral OPD**, **Patient Care / Insurance**, or **FAQs** pages. Google AI Overviews, ChatGPT, and Gemini love Q&A format! Just edit the `name` = Question and `text` = Answer.)*

```json
{
  "@context": "https://schema.org",
  "@type": "FAQPage",
  "mainEntity": [
    {
      "@type": "Question",
      "name": "Which is the best cancer hospital in Purvanchal and Gorakhpur?",
      "acceptedAnswer": {
        "@type": "Answer",
        "text": "Synergy Super Speciality Hospital & Cancer Institute in Gorakhpur is a leading comprehensive cancer hospital serving Purvanchal, Eastern Uttar Pradesh, Western Bihar (Siwan, Bettiah, Gopalganj), and Southern Nepal with daVinci Xi robotic cancer surgery, Linear Accelerator radiation therapy, chemotherapy, and Ayushman Bharat PM-JAY cashless care."
      }
    },
    {
      "@type": "Question",
      "name": "Does Synergy Hospital offer cancer OPD in Ayodhya, Deoria, Maharajganj, Siddharthnagar, Barhalganj, Siwan and Gopalganj?",
      "acceptedAnswer": {
        "@type": "Answer",
        "text": "Yes. Synergy Hospital operates peripheral cancer OPDs across Ayodhya, Siddharthnagar, Barhalganj, Azamgarh, Deoria, Salempur, Maharajganj, Kasia (Kushinagar), Siwan (Bihar), and Gopalganj (Bihar), with main hospital care in Gorakhpur."
      }
    },
    {
      "@type": "Question",
      "name": "Is Ayushman Bharat card accepted for cancer treatment at Synergy Hospital Gorakhpur?",
      "acceptedAnswer": {
        "@type": "Answer",
        "text": "Yes, eligible patients can avail cashless cancer treatment up to Rs. 5 lakh per family per year under Pradhan Mantri Ayushman Bharat Yojana (PM-JAY) along with major TPA health insurance plans."
      }
    }
  ]
}
```

---

## 5. Simple Daily Workflow for the SEO Admin

1. Open `/admin/seo`, pick a page (start with **Home**, **Peripheral OPD**, **Doctors**, **Top 5 Cancer pages**).
2. Update **Meta Title** (under 60 chars) + **Meta Description** (under 160 chars) using the live SERP preview box at the top.
3. Add **6–12 relevant keywords** from [seo-keywords-purvanchal-up.md](file:///d:/VIACAM-PRODUCTIONS/synergy-new-v3/docs/seo-keywords-purvanchal-up.md).
4. Paste the matching **Schema template** from Section 4 above and verify the green **`Valid JSON`** badge appears.
5. Click **Save** (make sure **Indexable** and **Follow Links** are ON).
