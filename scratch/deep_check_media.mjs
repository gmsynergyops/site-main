import mongoose from "mongoose";
import dotenv from "dotenv";
import fs from "fs";
import path from "path";
dotenv.config();

await mongoose.connect(process.env.MONGODB_URI, { dbName: "synergy_hospital" });
const db = mongoose.connection.db;

const collections = await db.listCollections().toArray();

const imageVideoExtensions = [".jpg", ".jpeg", ".png", ".webp", ".gif", ".svg", ".avif", ".mp4", ".webm", ".mov", ".m4v", ".mkv", ".ogg"];

const allFound = [];

function scanDoc(val, docId, colName, fieldPath) {
  if (val === null || val === undefined) return;
  if (typeof val === "string") {
    const s = val.trim();
    // Exclude youtube channel URLs or youtube video embeds if they are external youtube links
    if (s.includes("youtube.com") || s.includes("youtu.be")) {
      return;
    }
    // Check if it ends with an image/video extension or is a known image/video path
    const hasMediaExt = imageVideoExtensions.some(ext => s.toLowerCase().split("?")[0].endsWith(ext));
    if (hasMediaExt) {
      allFound.push({
        colName,
        docId,
        fieldPath,
        value: s
      });
    }
  } else if (Array.isArray(val)) {
    val.forEach((item, idx) => scanDoc(item, docId, colName, `${fieldPath}[${idx}]`));
  } else if (typeof val === "object") {
    for (const k of Object.keys(val)) {
      scanDoc(val[k], docId, colName, fieldPath ? `${fieldPath}.${k}` : k);
    }
  }
}

for (const c of collections) {
  const coll = db.collection(c.name);
  const docs = await coll.find({}).toArray();
  for (const d of docs) {
    scanDoc(d, d._id.toString(), c.name, "");
  }
}

const uniqueValues = [...new Set(allFound.map(f => f.value))];
console.log(`Total occurrences in DB: ${allFound.length}`);
console.log(`Unique media values in DB: ${uniqueValues.length}`);

const alreadyImageKit = uniqueValues.filter(v => v.includes("ik.imagekit.io"));
const localOrOther = uniqueValues.filter(v => !v.includes("ik.imagekit.io"));

console.log(`Already on ImageKit: ${alreadyImageKit.length}`);
console.log(`Local/Other: ${localOrOther.length}`);

const publicDir = path.resolve(process.cwd(), "public");

const existsLocally = [];
const missingLocally = [];
const externalUrls = [];

for (const v of localOrOther) {
  if (v.startsWith("http://") || v.startsWith("https://")) {
    externalUrls.push(v);
  } else {
    // Relative path, strip leading slash
    const cleanPath = v.startsWith("/") ? v.slice(1) : v;
    const localFile = path.join(publicDir, cleanPath.split("?")[0]);
    if (fs.existsSync(localFile)) {
      const stat = fs.statSync(localFile);
      existsLocally.push({ value: v, filePath: localFile, size: stat.size });
    } else {
      missingLocally.push({ value: v, expectedPath: localFile });
    }
  }
}

console.log(`\nLocal files existing in public/: ${existsLocally.length}`);
console.log(`Local files missing: ${missingLocally.length}`);
if (missingLocally.length > 0) {
  console.log("Missing files:", missingLocally);
}
console.log(`External non-ImageKit URLs: ${externalUrls.length}`);
if (externalUrls.length > 0) {
  console.log("External URLs:", externalUrls);
}

// Check collection breakdown of where these are
const colBreakdown = {};
for (const item of allFound) {
  colBreakdown[item.colName] = (colBreakdown[item.colName] || 0) + 1;
}
console.log("\nBreakdown by collection:", colBreakdown);

await mongoose.disconnect();
