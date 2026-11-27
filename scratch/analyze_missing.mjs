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

const publicDir = path.resolve(process.cwd(), "public");

const missing = [];
for (const item of allFound) {
  if (item.value.includes("ik.imagekit.io")) continue;
  const cleanPath = item.value.startsWith("/") ? item.value.slice(1) : item.value;
  const localFile = path.join(publicDir, cleanPath.split("?")[0]);
  if (!fs.existsSync(localFile)) {
    missing.push(item);
  }
}

console.log("Missing count total references:", missing.length);

// Group missing by collection and fieldPath
const missingSummary = {};
for (const m of missing) {
  const key = `${m.colName} -> ${m.fieldPath} -> ${m.value}`;
  missingSummary[key] = (missingSummary[key] || 0) + 1;
}

for (const [k, count] of Object.entries(missingSummary)) {
  console.log(`[${count}x] ${k}`);
}

await mongoose.disconnect();
