import mongoose from "mongoose";
import fs from "fs";
import path from "path";
import dotenv from "dotenv";
dotenv.config();

const MANIFEST_PATH = path.resolve(process.cwd(), "scratch/upload_manifest.json");
const PLAN_PATH = path.resolve(process.cwd(), "scratch/media_mapping_plan.json");
const BACKUP_DIR = path.resolve(process.cwd(), "scratch/db_backup");

if (!fs.existsSync(MANIFEST_PATH) || !fs.existsSync(PLAN_PATH)) {
  console.error("Missing manifest or plan!");
  process.exit(1);
}

const manifest = JSON.parse(fs.readFileSync(MANIFEST_PATH, "utf8"));
const plan = JSON.parse(fs.readFileSync(PLAN_PATH, "utf8"));

// Build replacement map
const urlMap = new Map();

for (const item of plan) {
  const relPath = item.relPath;
  const manifestEntry = manifest[relPath];
  if (manifestEntry && manifestEntry.url) {
    const ikUrl = manifestEntry.url;
    urlMap.set(item.dbValue, ikUrl);
    // Also set variations (with/without leading slash)
    if (item.dbValue.startsWith("/")) {
      urlMap.set(item.dbValue.slice(1), ikUrl);
    } else {
      urlMap.set("/" + item.dbValue, ikUrl);
    }
  }
}

console.log(`URL replacement dictionary ready with ${urlMap.size} keys.`);

// Connect DB
await mongoose.connect(process.env.MONGODB_URI, { dbName: "synergy_hospital" });
const db = mongoose.connection.db;

// Step 1: Backup all collections
if (!fs.existsSync(BACKUP_DIR)) {
  fs.mkdirSync(BACKUP_DIR, { recursive: true });
}

const collections = await db.listCollections().toArray();
console.log("\n--- STEP 1: BACKING UP COLLECTIONS ---");
for (const colInfo of collections) {
  const coll = db.collection(colInfo.name);
  const docs = await coll.find({}).toArray();
  const backupFile = path.join(BACKUP_DIR, `${colInfo.name}.json`);
  fs.writeFileSync(backupFile, JSON.stringify(docs, null, 2));
  console.log(`Backed up [${colInfo.name}] (${docs.length} docs) -> ${path.basename(backupFile)}`);
}

// Step 2: Replace URLs in documents
console.log("\n--- STEP 2: UPDATING DOCUMENTS IN MONGO DB ---");

function replaceUrlsInObject(val, counter) {
  if (val === null || val === undefined) return val;
  if (typeof val === "string") {
    const s = val.trim();
    if (urlMap.has(s)) {
      counter.count++;
      return urlMap.get(s);
    }
    return val;
  }
  if (Array.isArray(val)) {
    return val.map(item => replaceUrlsInObject(item, counter));
  }
  if (typeof val === "object") {
    // Preserve Date or ObjectId
    if (val instanceof Date || val._bsontype === "ObjectID" || val._bsontype === "ObjectId") {
      return val;
    }
    const res = {};
    for (const k of Object.keys(val)) {
      res[k] = replaceUrlsInObject(val[k], counter);
    }
    return res;
  }
  return val;
}

const updateReport = {};

for (const colInfo of collections) {
  // Do not touch user auth or system collections
  if (["users", "system.indexes"].includes(colInfo.name)) continue;

  const coll = db.collection(colInfo.name);
  const docs = await coll.find({}).toArray();
  let modifiedDocs = 0;
  let totalReplacementsInCol = 0;

  for (const doc of docs) {
    const counter = { count: 0 };
    const updatedDoc = replaceUrlsInObject(doc, counter);
    if (counter.count > 0) {
      modifiedDocs++;
      totalReplacementsInCol += counter.count;
      await coll.replaceOne({ _id: doc._id }, updatedDoc);
    }
  }

  if (modifiedDocs > 0) {
    updateReport[colInfo.name] = {
      modifiedDocs,
      totalReplacements: totalReplacementsInCol,
    };
    console.log(`Updated [${colInfo.name}]: ${modifiedDocs} documents modified, ${totalReplacementsInCol} URLs replaced.`);
  }
}

// Step 3: Register uploaded assets in MediaAsset collection
console.log("\n--- STEP 3: REGISTERING IN MEDIAASSET VAULT ---");
const MediaAssetColl = db.collection("mediaassets");
let registeredCount = 0;

for (const [relPath, mInfo] of Object.entries(manifest)) {
  if (mInfo.status !== "uploaded") continue;

  const exists = await MediaAssetColl.findOne({ url: mInfo.url });
  if (!exists) {
    const isVideo = mInfo.isVideo || relPath.endsWith(".mp4");
    await MediaAssetColl.insertOne({
      fileId: mInfo.fileId || `ik_${Date.now()}`,
      name: path.basename(relPath),
      url: mInfo.url,
      thumbnailUrl: mInfo.thumbnailUrl || mInfo.url,
      fileType: isVideo ? "video" : "image",
      mimeType: isVideo ? "video/mp4" : `image/${path.extname(relPath).slice(1).replace("jpg", "jpeg")}`,
      size: mInfo.sizeBytes || 0,
      altText: { en: path.basename(relPath, path.extname(relPath)), hi: "" },
      caption: { en: "", hi: "" },
      tags: [isVideo ? "video" : "image", "auto-migrated", path.dirname(relPath).replace(/[^a-zA-Z0-9]/g, "-")],
      uploadedBy: "Migration Script",
      createdAt: new Date(),
      updatedAt: new Date(),
    });
    registeredCount++;
  }
}
console.log(`Registered ${registeredCount} new media assets in MediaAsset collection.`);

// Step 4: Also update data/norm/cms-json files on disk
console.log("\n--- STEP 4: UPDATING LOCAL CMS-JSON REPOSITORIES ---");
const CMS_JSON_DIR = path.resolve(process.cwd(), "data/norm/cms-json");
if (fs.existsSync(CMS_JSON_DIR)) {
  const jsonFiles = fs.readdirSync(CMS_JSON_DIR).filter(f => f.endsWith(".json"));
  for (const jf of jsonFiles) {
    const fullPath = path.join(CMS_JSON_DIR, jf);
    try {
      const content = JSON.parse(fs.readFileSync(fullPath, "utf8"));
      const counter = { count: 0 };
      const updated = replaceUrlsInObject(content, counter);
      if (counter.count > 0) {
        fs.writeFileSync(fullPath, JSON.stringify(updated, null, 2));
        console.log(`Updated ${jf} with ${counter.count} replaced URLs.`);
      }
    } catch (e) {
      console.warn(`Could not process ${jf}:`, e.message);
    }
  }
}

console.log("\n=== SUMMARY REPORT ===");
console.log(JSON.stringify(updateReport, null, 2));

await mongoose.disconnect();
