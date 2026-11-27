import mongoose from "mongoose";
import dotenv from "dotenv";
dotenv.config();

await mongoose.connect(process.env.MONGODB_URI, { dbName: "synergy_hospital" });
const db = mongoose.connection.db;

console.log("=== VERIFYING SAMPLES ACROSS COLLECTIONS ===\n");

// 1. Doctors
const sampleDoc = await db.collection("doctors").findOne({ nameEn: /alok/i });
console.log("1. Doctor Sample (Dr. Alok Tiwari):", {
  name: sampleDoc?.nameEn,
  image: sampleDoc?.image,
});

// 2. Leaders
const sampleLeader = await db.collection("leaders").findOne({});
console.log("2. Leader Sample:", {
  name: sampleLeader?.nameEn,
  image: sampleLeader?.image,
});

// 3. Departments
const sampleDept = await db.collection("departments").findOne({ slug: "radiation-oncology" });
console.log("3. Department Sample (Radiation Oncology):", {
  slug: sampleDept?.slug,
  bannerImage: sampleDept?.bannerImage,
  heroImage: sampleDept?.heroImage,
  subspecialtiesSample: sampleDept?.subspecialties?.[0]?.image,
});

// 4. Testimonials
const sampleTestimonial = await db.collection("testimonials").findOne({ type: "video" });
console.log("4. Testimonial Sample:", {
  name: sampleTestimonial?.patientNameEn,
  image: sampleTestimonial?.image,
  videoUrl: sampleTestimonial?.videoUrl,
});

// 5. MediaCenter
const sampleMedia = await db.collection("mediacenteritems").findOne({});
console.log("5. MediaCenter Sample:", {
  title: sampleMedia?.titleEn,
  thumbnail: sampleMedia?.thumbnail,
  videoUrl: sampleMedia?.videoUrl,
  image: sampleMedia?.image,
  src: sampleMedia?.src,
});

// 6. PageBlock
const sampleBlock = await db.collection("pageblocks").findOne({ sectionKey: "hero" });
console.log("6. PageBlock Hero Sample:", {
  pageSlug: sampleBlock?.pageSlug,
  videoDesktopEn: sampleBlock?.contentEn?.videoUrl || sampleBlock?.contentEn?.videos?.desktop,
  videoMobileEn: sampleBlock?.contentEn?.mobileVideoUrl || sampleBlock?.contentEn?.videos?.mobile,
});

// 7. SEOMetadata
const sampleSEO = await db.collection("seometadatas").findOne({ ogImage: { $regex: /imagekit/ } });
console.log("7. SEOMetadata Sample:", {
  path: sampleSEO?.path,
  ogImage: sampleSEO?.ogImage,
});

// 8. MediaAssets vault total
const totalVault = await db.collection("mediaassets").countDocuments();
console.log(`\n8. Total items in MediaAsset vault: ${totalVault}`);

await mongoose.disconnect();
