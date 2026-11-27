import mongoose from "mongoose";
import dotenv from "dotenv";
dotenv.config();

await mongoose.connect(process.env.MONGODB_URI, { dbName: "synergy_hospital" });
const db = mongoose.connection.db;

const testimonials = await db.collection("testimonials").find({}).toArray();
console.log("Testimonials count:", testimonials.length);
testimonials.forEach(t => {
  console.log({ id: t._id, nameEn: t.patientNameEn, image: t.image, videoUrl: t.videoUrl, type: t.type });
});

await mongoose.disconnect();
