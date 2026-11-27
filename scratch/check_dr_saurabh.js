const mongoose = require("mongoose");
const MONGODB_URI = process.env.MONGODB_URI || "mongodb://localhost:27017/synergy";

async function checkDoc() {
  await mongoose.connect(MONGODB_URI);
  const Doctor = mongoose.models.Doctor || mongoose.model("Doctor", new mongoose.Schema({}, { strict: false }));
  const doc = await Doctor.findOne({ nameEn: /saurabh/i }).lean();
  console.log("DB Doctor:", JSON.stringify({
    nameEn: doc?.nameEn,
    slug: doc?.slug,
    availability: doc?.availability,
  }, null, 2));
  await mongoose.disconnect();
}
checkDoc();
