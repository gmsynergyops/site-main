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
    if (colName === "mediaassets" && fieldPath === "name") return;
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

const fileMap = new Map();

for (const item of allFound) {
  let v = item.value;
  if (v.includes("ik.imagekit.io")) continue;

  // Handle .jpeg vs .png aliases if they exist
  let cleanPath = v.startsWith("/") ? v.slice(1) : v;
  let localFile = path.join(publicDir, cleanPath.split("?")[0]);

  if (!fs.existsSync(localFile)) {
    // Check if replacing .jpeg with .png works
    if (cleanPath.endsWith(".jpeg")) {
      const pngPath = cleanPath.replace(/\.jpeg$/, ".png");
      const altFile = path.join(publicDir, pngPath);
      if (fs.existsSync(altFile)) {
        localFile = altFile;
      }
    }
  }

  if (fs.existsSync(localFile)) {
    const stat = fs.statSync(localFile);
    if (!fileMap.has(v)) {
      fileMap.set(v, {
        dbValue: v,
        localFile,
        sizeBytes: stat.size,
        ext: path.extname(localFile).toLowerCase(),
        isVideo: [".mp4", ".webm", ".mov", ".m4v"].includes(path.extname(localFile).toLowerCase()),
        usedIn: [`${item.colName}.${item.fieldPath}`]
      });
    } else {
      fileMap.get(v).usedIn.push(`${item.colName}.${item.fieldPath}`);
    }
  }
}

let totalSize = 0;
let videoSize = 0;
let imageSize = 0;
let videoCount = 0;
let imageCount = 0;

for (const [v, info] of fileMap.entries()) {
  totalSize += info.sizeBytes;
  if (info.isVideo) {
    videoCount++;
    videoSize += info.sizeBytes;
  } else {
    imageCount++;
    imageSize += info.sizeBytes;
  }
}

console.log(`Unique files to upload: ${fileMap.size}`);
console.log(`Images: ${imageCount} (${(imageSize / (1024 * 1024)).toFixed(2)} MB)`);
console.log(`Videos: ${videoCount} (${(videoSize / (1024 * 1024)).toFixed(2)} MB)`);
console.log(`Total Size: ${(totalSize / (1024 * 1024)).toFixed(2)} MB`);

console.log("\nVideos list:");
for (const [v, info] of fileMap.entries()) {
  if (info.isVideo) {
    console.log(`  ${v} (${(info.sizeBytes / (1024 * 1024)).toFixed(2)} MB)`);
  }
}

await mongoose.disconnect();
