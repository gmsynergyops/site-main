import mongoose from "mongoose";
import dotenv from "dotenv";
import fs from "fs";
import path from "path";

dotenv.config();

const DOCTORS_JSON_PATH = path.join(process.cwd(), "data", "norm", "cms-json", "doctors.json");

async function runSync() {
  await mongoose.connect(process.env.MONGODB_URI);
  const Doctor = mongoose.models.Doctor || mongoose.model("Doctor", new mongoose.Schema({}, { strict: false }));

  const allDocs = await Doctor.find({ status: { $ne: "draft" }, isActive: true })
    .sort({ order: 1, nameEn: 1 })
    .lean();

  console.log(`Found ${allDocs.length} active published doctors in MongoDB.`);

  let pageHeader = {};
  if (fs.existsSync(DOCTORS_JSON_PATH)) {
    try {
      const raw = JSON.parse(fs.readFileSync(DOCTORS_JSON_PATH, "utf-8"));
      pageHeader = raw.pageHeader || {};
    } catch {}
  }

  const doctorsFormatted = allDocs.map((doc, idx) => ({
    id: doc.order || idx + 1,
    image: doc.image || "/doctors/default-doctor.webp",
    isSenior: Boolean(doc.isSenior),
    availability: (doc.availability || []).map((avail) => ({
      day: avail.day,
      time: avail.timeEn || avail.time || "10:00 AM - 5:00 PM",
    })),
    en: {
      name: doc.nameEn,
      qualification: doc.qualificationEn || "",
      department: doc.departmentEn || "",
      experience: doc.experienceYears ? `${doc.experienceYears} years` : "10+ years",
    },
    hi: {
      name: doc.nameHi || doc.nameEn,
      qualification: doc.qualificationHi || doc.qualificationEn || "",
      department: doc.departmentHi || doc.departmentEn || "",
      experience: doc.experienceYears ? `${doc.experienceYears} वर्ष` : "10+ वर्ष",
    },
  }));

  const outputData = {
    pageHeader,
    doctors: doctorsFormatted,
  };

  fs.writeFileSync(DOCTORS_JSON_PATH, JSON.stringify(outputData, null, 2), "utf-8");
  console.log("SUCCESSFULLY synced MongoDB doctors to data/norm/cms-json/doctors.json!");

  const saurabh = doctorsFormatted.find(d => /saurabh/i.test(d.en.name));
  console.log("Dr Saurabh Mishra availability in doctors.json now:", JSON.stringify(saurabh?.availability, null, 2));

  await mongoose.disconnect();
}

runSync().catch(console.error);
