import ImageKit from "imagekit";
import fs from "fs";
import path from "path";
import dotenv from "dotenv";
dotenv.config();

const ik = new ImageKit({
  publicKey: process.env.IMAGEKIT_PUBLIC_KEY || "",
  privateKey: process.env.IMAGEKIT_PRIVATE_KEY || "",
  urlEndpoint: process.env.IMAGEKIT_URL_ENDPOINT || "",
});

const MANIFEST_PATH = path.resolve(process.cwd(), "scratch/upload_manifest.json");
const PLAN_PATH = path.resolve(process.cwd(), "scratch/media_mapping_plan.json");

if (!fs.existsSync(PLAN_PATH)) {
  console.error("Plan file not found! Run scratch/prepare_upload_list.mjs first.");
  process.exit(1);
}

const planItems = JSON.parse(fs.readFileSync(PLAN_PATH, "utf8"));
console.log(`Loaded ${planItems.length} items from plan.`);

let manifest = {};
if (fs.existsSync(MANIFEST_PATH)) {
  try {
    manifest = JSON.parse(fs.readFileSync(MANIFEST_PATH, "utf8"));
    console.log(`Loaded existing manifest with ${Object.keys(manifest).length} items.`);
  } catch (e) {
    console.warn("Could not parse existing manifest, starting fresh.");
  }
}

function saveManifest() {
  fs.writeFileSync(MANIFEST_PATH, JSON.stringify(manifest, null, 2));
}

// Map unique local files to upload
const uniqueFiles = new Map();
for (const item of planItems) {
  if (!uniqueFiles.has(item.localFile)) {
    uniqueFiles.set(item.localFile, item);
  }
}

console.log(`Unique local files to ensure uploaded: ${uniqueFiles.size}`);

async function uploadFileWithRetry(item, maxRetries = 3) {
  const { localFile, folder, fileName, isVideo, sizeBytes } = item;
  const relPath = item.relPath;

  // Check if already in manifest with valid URL
  if (manifest[relPath] && manifest[relPath].url && manifest[relPath].status === "uploaded") {
    return manifest[relPath];
  }

  const fileBuffer = fs.readFileSync(localFile);

  for (let attempt = 1; attempt <= maxRetries; attempt++) {
    try {
      console.log(`[Uploading] (${(sizeBytes / 1024).toFixed(1)} KB) ${relPath} -> folder: ${folder}... (attempt ${attempt})`);
      const res = await ik.upload({
        file: fileBuffer,
        fileName: fileName,
        folder: folder,
        useUniqueFileName: false,
      });

      const result = {
        fileId: res.fileId,
        name: res.name,
        url: res.url,
        thumbnailUrl: res.thumbnailUrl || res.url,
        filePath: res.filePath,
        sizeBytes: sizeBytes,
        isVideo: isVideo,
        status: "uploaded",
        uploadedAt: new Date().toISOString(),
      };

      manifest[relPath] = result;
      saveManifest();
      console.log(`  -> SUCCESS: ${res.url}`);
      return result;
    } catch (err) {
      console.error(`  -> ERROR on ${relPath} (attempt ${attempt}/${maxRetries}):`, err?.message || err);
      if (attempt === maxRetries) {
        manifest[relPath] = {
          status: "failed",
          error: err?.message || String(err),
          failedAt: new Date().toISOString(),
        };
        saveManifest();
        throw err;
      }
      // Wait before retry
      await new Promise(r => setTimeout(r, 2000 * attempt));
    }
  }
}

// Concurrency pool
async function uploadAll(items, concurrency = 3) {
  const queue = [...items];
  let inFlight = 0;
  let completed = 0;
  const total = items.length;

  return new Promise((resolve, reject) => {
    function next() {
      if (queue.length === 0 && inFlight === 0) {
        return resolve();
      }

      while (inFlight < concurrency && queue.length > 0) {
        const item = queue.shift();
        inFlight++;

        uploadFileWithRetry(item)
          .then(() => {
            completed++;
            console.log(`[Progress: ${completed}/${total} (${Math.round((completed/total)*100)}%)]`);
          })
          .catch((err) => {
            console.error(`Failed uploading ${item.relPath}:`, err.message);
          })
          .finally(() => {
            inFlight--;
            setTimeout(next, 50); // slight delay between triggering requests
          });
      }
    }

    next();
  });
}

const itemsToUpload = Array.from(uniqueFiles.values());
const startTime = Date.now();

await uploadAll(itemsToUpload, 3);

const duration = ((Date.now() - startTime) / 1000).toFixed(1);
console.log(`\n=== UPLOAD FINISHED in ${duration}s ===`);
const successCount = Object.values(manifest).filter(m => m.status === "uploaded").length;
const failCount = Object.values(manifest).filter(m => m.status === "failed").length;
console.log(`Successful: ${successCount}`);
console.log(`Failed: ${failCount}`);
