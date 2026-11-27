import ImageKit from "imagekit";
import dotenv from "dotenv";
dotenv.config();

const ik = new ImageKit({
  publicKey: process.env.IMAGEKIT_PUBLIC_KEY || "",
  privateKey: process.env.IMAGEKIT_PRIVATE_KEY || "",
  urlEndpoint: process.env.IMAGEKIT_URL_ENDPOINT || "",
});

let allFiles = [];
let skip = 0;
const limit = 100;

while (true) {
  const batch = await ik.listFiles({ skip, limit });
  if (!batch || batch.length === 0) break;
  allFiles = allFiles.concat(batch);
  if (batch.length < limit) break;
  skip += limit;
}

console.log(`Total files already on ImageKit: ${allFiles.length}`);
console.log("Sample file paths on ImageKit:");
allFiles.slice(0, 20).forEach(f => console.log(`  filePath: "${f.filePath}", name: "${f.name}", url: "${f.url}"`));

import fs from "fs";
fs.writeFileSync("scratch/imagekit_existing.json", JSON.stringify(allFiles, null, 2));
console.log("Saved existing imagekit files list to scratch/imagekit_existing.json");
