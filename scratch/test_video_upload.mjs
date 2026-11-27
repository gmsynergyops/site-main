import ImageKit from "imagekit";
import fs from "fs";
import dotenv from "dotenv";
dotenv.config();

const ik = new ImageKit({
  publicKey: process.env.IMAGEKIT_PUBLIC_KEY || "",
  privateKey: process.env.IMAGEKIT_PRIVATE_KEY || "",
  urlEndpoint: process.env.IMAGEKIT_URL_ENDPOINT || "",
});

const testFilePath = "public/videos/testimonials/kalavati-devi.mp4";
const fileBuffer = fs.readFileSync(testFilePath);

console.log("Uploading test video:", testFilePath, `(${fileBuffer.length} bytes)`);

try {
  const res = await ik.upload({
    file: fileBuffer,
    fileName: "kalavati-devi.mp4",
    folder: "/synergy-hospital/videos/testimonials",
    useUniqueFileName: false,
  });
  console.log("Upload result:", {
    fileId: res.fileId,
    name: res.name,
    url: res.url,
    thumbnailUrl: res.thumbnailUrl,
    filePath: res.filePath,
  });
} catch (err) {
  console.error("Upload error:", err);
}
