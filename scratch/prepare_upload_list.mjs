import mongoose from "mongoose";
import dotenv from "dotenv";
import fs from "fs";
import path from "path";
dotenv.config();

await mongoose.connect(process.env.MONGODB_URI, { dbName: "synergy_hospital" });
const db = mongoose.connection.db;

const collections = await db.listCollections().toArray();
const imageVideoExtensions = [".jpg", ".jpeg", ".png", ".webp", ".gif", ".svg", ".avif", ".mp4", ".webm", ".mov", ".m4v", ".mkv", ".ogg"];

const allReferences = [];

function scanDoc(val, docId, colName, fieldPath) {
  if (val === null || val === undefined) return;
  if (typeof val === "string") {
    const s = val.trim();
    if (s.includes("youtube.com") || s.includes("youtu.be")) return;
    if (colName === "mediaassets" && fieldPath === "name") return;
    const hasMediaExt = imageVideoExtensions.some(ext => s.toLowerCase().split("?")[0].endsWith(ext));
    if (hasMediaExt) {
      allReferences.push({ colName, docId, fieldPath, value: s });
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

const mapping = new Map();

for (const ref of allReferences) {
  const v = ref.value;
  if (v.includes("ik.imagekit.io")) {
    continue; // Already an ImageKit URL
  }

  let cleanPath = v.startsWith("/") ? v.slice(1) : v;
  let localFile = path.join(publicDir, cleanPath.split("?")[0]);

  let matchedPath = null;
  if (fs.existsSync(localFile)) {
    matchedPath = localFile;
  } else if (cleanPath.endsWith(".jpeg")) {
    const pngPath = cleanPath.replace(/\.jpeg$/, ".png");
    const altFile = path.join(publicDir, pngPath);
    if (fs.existsSync(altFile)) {
      matchedPath = altFile;
    }
  }

  if (matchedPath) {
    if (!mapping.has(v)) {
      const relToPublic = path.relative(publicDir, matchedPath).replace(/\\/g, "/");
      const folder = "/synergy-hospital/" + path.dirname(relToPublic).replace(/^\./, "").replace(/^\//, "");
      const fileName = path.basename(matchedPath);
      mapping.set(v, {
        dbValue: v,
        localFile: matchedPath,
        relPath: relToPublic,
        folder: folder.replace(/\/$/, ""),
        fileName,
        sizeBytes: fs.statSync(matchedPath).size,
        isVideo: [".mp4", ".webm", ".mov", ".m4v"].includes(path.extname(matchedPath).toLowerCase()),
        references: [ref]
      });
    } else {
      mapping.get(v).references.push(ref);
    }
  }
}

console.log(`Matched mappings for DB media: ${mapping.size} distinct DB values`);
let totalBytes = 0;
for (const [k, v] of mapping.entries()) {
  totalBytes += v.sizeBytes;
}
console.log(`Total payload size to upload: ${(totalBytes / (1024 * 1024)).toFixed(2)} MB`);

fs.writeFileSync("scratch/media_mapping_plan.json", JSON.stringify(Array.from(mapping.values()), null, 2));
console.log("Plan written to scratch/media_mapping_plan.json");

await mongoose.disconnect();
