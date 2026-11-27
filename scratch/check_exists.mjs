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
    if (s.includes("youtube.com") || s.includes("youtu.be")) return;
    const hasMediaExt = imageVideoExtensions.some(ext => s.toLowerCase().split("?")[0].endsWith(ext));
    if (hasMediaExt) {
      allFound.push({ colName, docId, fieldPath, value: s });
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
const publicDir = path.resolve(process.cwd(), "public");

const existsLocally = [];
const missingLocally = [];

for (const v of uniqueValues) {
  if (v.includes("ik.imagekit.io")) continue;
  const cleanPath = v.startsWith("/") ? v.slice(1) : v;
  const localFile = path.join(publicDir, cleanPath.split("?")[0]);
  if (fs.existsSync(localFile)) {
    existsLocally.push({ value: v, filePath: localFile, size: fs.statSync(localFile).size });
  } else {
    missingLocally.push({ value: v, expectedPath: localFile });
  }
}

console.log(`Total unique values not on ImageKit: ${existsLocally.length + missingLocally.length}`);
console.log(`Exists locally in public/: ${existsLocally.length}`);
console.log(`Missing locally: ${missingLocally.length}`);

console.log("\n--- SAMPLES OF EXISTING LOCAL FILES ---");
existsLocally.slice(0, 10).forEach(e => console.log(`  ${e.value} (${(e.size / 1024).toFixed(1)} KB)`));

console.log("\n--- ALL MISSING LOCAL FILES ---");
missingLocally.forEach(m => console.log(`  ${m.value}`));

await mongoose.disconnect();
