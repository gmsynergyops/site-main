/**
 * Seed dedicated Department documents (pageType + bilingual pageContent) for
 * the Department-managed Medical Services pages:
 *
 *   patient-care  : second-opinion, emergency, in-patient, out-patient, health-checks
 *   tpa-insurance : insurance
 *   administrative: medical-records, admission-and-discharge
 *   specialized   : specialized-services (+ -ot / -physiotherapy tab docs)
 *
 * Content is seeded verbatim from the live site CMS JSON (en + hi) so the
 * Department module starts with the exact content currently published.
 * Public listings are unaffected: departments-sync excludes dedicated pageTypes.
 *
 * Usage: node scripts/seed-dedicated-pages.mjs [--dry]
 */
import fs from "node:fs";
import path from "node:path";
import mongoose from "mongoose";

const ROOT = path.resolve(process.cwd());
const read = (p) => JSON.parse(fs.readFileSync(path.join(ROOT, p), "utf8"));

const patientCare = read("features/patient-care/data/cms-json/patient-care.json");
const tpa = read("features/patient-care/data/cms-json/tpa-insurance.json");
const admin = read("features/services/data/cms-json/administrative-services.json");
const specialized = read("features/services/data/cms-json/specialized-services.json");
void read;

const DB_NAME = "synergy_hospital";
const uri = process.env.MONGODB_URI || "";
if (!uri) {
  console.error("MONGODB_URI missing (did you pass --env-file=.env?)");
  process.exit(1);
}

const now = () => new Date();

/** Patient Care sections */
const PATIENT_CARE_SECTIONS = [
  { slug: "second-opinion", key: "secondOpinion", nameEn: "Second Opinion", nameHi: "सेकंड ओपिनियन" },
  { slug: "emergency", key: "emergencyCare", nameEn: "Emergency Care", nameHi: "इमरजेंसी केयर" },
  { slug: "in-patient", key: "inPatient", nameEn: "In-Patient Facilities", nameHi: "इन-पेशेंट सुविधाएँ" },
  { slug: "out-patient", key: "outPatient", nameEn: "Out-Patient Clinics", nameHi: "आउट-पेशेंट क्लिनिक" },
  { slug: "health-checks", key: "healthChecks", nameEn: "Health Check Packages", nameHi: "हेल्थ चेक पैकेज" },
];

/** Administrative service pages */
const ADMIN_SECTIONS = [
  { slug: "medical-records", key: "medicalRecords", nameEn: "Medical Records (MRD)", nameHi: "चिकित्सा रिकॉर्ड (MRD)" },
  { slug: "admission-and-discharge", key: "admissionDischarge", nameEn: "Admission & Discharge", nameHi: "भर्ती एवं डिस्चार्ज" },
];

/** Specialized tabs: one Department doc per tab, all pageType "specialized" */
const SPECIALIZED_TABS = [
  { slug: "specialized-services", tabKey: "ICU", extraSuffix: false },
  { slug: "specialized-services-ot", tabKey: "OT", extraSuffix: true },
  { slug: "specialized-services-physiotherapy", tabKey: "PHYSIOTHERAPY", extraSuffix: true },
];

function baseFields({ pageType, slug, nameEn, nameHi, shortEn, shortHi }) {
  return {
    slug,
    category: "support", // dedicated docs use the neutral category; UI buckets by pageType
    pageType,
    nameEn,
    nameHi,
    shortDescriptionEn: shortEn || nameEn,
    shortDescriptionHi: shortHi || nameHi,
    heroTitleEn: "",
    heroTitleHi: "",
    heroSubtitleEn: "",
    heroSubtitleHi: "",
    icon: "Stethoscope",
    themeBgClass: "",
    order: 900 + 1,
    isActive: true,
    isFeatured: false,
    isDraft: false,
  };
}

function buildDocs() {
  const docs = [];

  // patient-care — one doc per public section
  for (const s of PATIENT_CARE_SECTIONS) {
    const en = patientCare?.en?.[s.key];
    const hi = patientCare?.hi?.[s.key];
    if (!en) {
      console.warn(`! skip patient-care/${s.slug} — no JSON section found`);
      continue;
    }
    const p = { en: { ...en, id: en.id || s.slug, slug: en.slug || s.slug }, hi: { ...(hi || en), id: en.id || s.slug, slug: en.slug || s.slug } };
    docs.push({
      ...baseFields({
        pageType: "patient-care",
        slug: s.slug,
        nameEn: s.nameEn,
        nameHi: s.nameHi,
        shortEn: en?.hero?.subtitle || "",
        shortHi: hi?.hero?.subtitle || "",
      }),
      pageContent: p,
    });
  }

  // tpa-insurance — whole-page doc
  if (tpa?.en) {
    docs.push({
      ...baseFields({
        pageType: "tpa-insurance",
        slug: "insurance",
        nameEn: "Insurance & TPA",
        nameHi: "बीमा एवं टीपीए (TPA)",
        shortEn: tpa?.en?.hero?.subtitle || "",
        shortHi: tpa?.hi?.hero?.subtitle || "",
      }),
      pageContent: { en: tpa.en, hi: tpa.hi || tpa.en },
    });
  }

  // administrative — one doc per public page
  for (const s of ADMIN_SECTIONS) {
    const en = admin?.en?.[s.key];
    const hi = admin?.hi?.[s.key];
    if (!en) {
      console.warn(`! skip administrative/${s.slug} — no JSON section found`);
      continue;
    }
    docs.push({
      ...baseFields({
        pageType: "administrative",
        slug: s.slug,
        nameEn: s.nameEn,
        nameHi: s.nameHi,
        shortEn: en?.title || "",
        shortHi: hi?.title || "",
      }),
      pageContent: { en: { ...en, id: en.id || s.slug, slug: en.slug || s.slug }, hi: { ...(hi || en), id: en.id || s.slug, slug: en.slug || s.slug } },
    });
  }

  // specialized — one doc per tab (lookup ignores slug, uses content.tabKey)
  for (const t of SPECIALIZED_TABS) {
    const dataEn = specialized?.en?.services?.[t.tabKey];
    const dataHi = specialized?.hi?.services?.[t.tabKey];
    if (!dataEn) {
      console.warn(`! skip specialized/${t.tabKey} — no JSON tab data found`);
      continue;
    }
    docs.push({
      ...baseFields({
        pageType: "specialized",
        slug: t.slug,
        nameEn: dataEn?.label || t.tabKey,
        nameHi: dataHi?.label || dataEn?.label || t.tabKey,
        shortEn: dataEn?.subtitle || "",
        shortHi: dataHi?.subtitle || "",
      }),
      pageContent: { en: { tabKey: t.tabKey, data: dataEn }, hi: { tabKey: t.tabKey, data: dataHi || dataEn } },
    });
  }

  return docs;
}

async function main() {
  const dry = process.argv.includes("--dry");
  const conn = await mongoose.connect(uri, {
    bufferCommands: false,
    dbName: DB_NAME,
  });

  const col = conn.connection.db.collection("departments");
  const docs = buildDocs();
  console.log(`Preparing ${docs.length} dedicated Department documents...\n`);

  let created = 0, updated = 0;
  for (const doc of docs) {
    const existing = await col.findOne({ slug: doc.slug });
    const payload = {
      ...doc,
      updatedAt: now(),
    };
    if (dry) {
      console.log(`[dry] ${doc.pageType}/${doc.slug} — ${existing ? "would UPDATE" : "would INSERT"} (${(doc.pageContent?.en ? "en+hi" : "?")} content)`);
      continue;
    }
    const res = await col.updateOne(
      { slug: doc.slug },
      existing
        ? { $set: payload }
        : { $set: payload, $setOnInsert: { createdAt: now() } },
      { upsert: true }
    );
    const op = res.upsertedCount ? "INSERT" : "UPDATE";
    if (op === "INSERT") created++; else updated++;
    console.log(`  ${op} ${doc.pageType}/${doc.slug} (pageContent ${doc.pageContent ? "en+hi" : "MISSING"})`);
  }

  if (dry) {
    console.log(`\nDry run complete — nothing written.`);
  } else {
    console.log(`\nSeed complete: ${created} created, ${updated} updated.`);
  }
  await mongoose.disconnect();
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
