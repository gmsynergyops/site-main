import mongoose from "mongoose";
import dotenv from "dotenv";
dotenv.config();

await mongoose.connect(process.env.MONGODB_URI);
const Doctor = mongoose.models.Doctor || mongoose.model("Doctor", new mongoose.Schema({}, { strict: false }));
const doc = await Doctor.findOne({ nameEn: /saurabh/i }).lean();
console.log("FOUND_DOC:", JSON.stringify({ nameEn: doc?.nameEn, availability: doc?.availability }));
await mongoose.disconnect();
