import mongoose from "mongoose";
import dotenv from "dotenv";
dotenv.config();

console.log("MongoDB URI defined?", !!process.env.MONGODB_URI);
console.log("ImageKit Public Key defined?", !!process.env.IMAGEKIT_PUBLIC_KEY);
console.log("ImageKit Private Key defined?", !!process.env.IMAGEKIT_PRIVATE_KEY);
console.log("ImageKit URL Endpoint defined?", process.env.IMAGEKIT_URL_ENDPOINT);

await mongoose.connect(process.env.MONGODB_URI, { dbName: "synergy_hospital" });
const db = mongoose.connection.db;

const collections = await db.listCollections().toArray();
console.log("Collections in DB:", collections.map(c => c.name));

const imageVideoRegex = /\.(jpg|jpeg|png|webp|gif|svg|avif|mp4|webm|mov|m4v|mkv|ogg)(\?.*)?$/i;
const isHttpOrRelativeUrl = (str) => {
  if (typeof str !== "string") return false;
  const s = str.trim();
  if (s.startsWith("http://") || s.startsWith("https://") || s.startsWith("/") || s.startsWith("./")) {
    return true;
  }
  return false;
};

const results = {};

function scanObject(obj, docId, collName, path = "") {
  if (!obj) return;
  if (typeof obj === "string") {
    const s = obj.trim();
    // Check if it looks like an image/video or media URL/path
    const isMedia = imageVideoRegex.test(s) || 
      s.includes("cloudinary.com") || 
      s.includes("imagekit.io") || 
      s.includes("/uploads/") || 
      s.includes("/images/") ||
      s.includes("youtube.com") ||
      s.includes("youtu.be");

    if (isMedia) {
      if (!results[collName]) results[collName] = [];
      results[collName].push({ docId, path, value: s });
    }
  } else if (Array.isArray(obj)) {
    obj.forEach((item, idx) => scanObject(item, docId, collName, `${path}[${idx}]`));
  } else if (typeof obj === "object") {
    for (const key of Object.keys(obj)) {
      scanObject(obj[key], docId, collName, path ? `${path}.${key}` : key);
    }
  }
}

for (const colInfo of collections) {
  const coll = db.collection(colInfo.name);
  const docs = await coll.find({}).toArray();
  for (const doc of docs) {
    scanObject(doc, doc._id.toString(), colInfo.name);
  }
}

console.log("\n--- SUMMARY OF FOUND MEDIA ---");
for (const [col, items] of Object.entries(results)) {
  console.log(`\nCollection [${col}] (${items.length} items):`);
  // Group by unique values
  const uniqueVals = [...new Set(items.map(i => i.value))];
  console.log(`Unique values: ${uniqueVals.length}`);
  uniqueVals.slice(0, 15).forEach(v => console.log("  -", v));
  if (uniqueVals.length > 15) {
    console.log(`  ... and ${uniqueVals.length - 15} more`);
  }
}

await mongoose.disconnect();
