import fs from "fs";
import path from "path";

function getAllFiles(dirPath, arrayOfFiles = []) {
  const files = fs.readdirSync(dirPath);
  for (const file of files) {
    const fullPath = path.join(dirPath, file);
    if (fs.statSync(fullPath).isDirectory()) {
      getAllFiles(fullPath, arrayOfFiles);
    } else {
      arrayOfFiles.push(fullPath);
    }
  }
  return arrayOfFiles;
}

const publicDir = path.resolve(process.cwd(), "public");
const allPublicFiles = getAllFiles(publicDir).map(p => path.relative(publicDir, p).replace(/\\/g, "/"));

console.log("Total files in public/:", allPublicFiles.length);

const targets = [
  "radiation-oncology-banner",
  "cardiology-banner",
  "suresh",
  "anita",
  "ayushman",
  "about-us-hero",
  "careers-hero",
  "synergy-og",
  "og-image",
  "services"
];

for (const t of targets) {
  const matches = allPublicFiles.filter(f => f.toLowerCase().includes(t.toLowerCase()));
  console.log(`\nMatches for "${t}":`, matches);
}
