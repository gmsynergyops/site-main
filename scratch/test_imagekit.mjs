import ImageKit from "imagekit";
import dotenv from "dotenv";
dotenv.config();

const ik = new ImageKit({
  publicKey: process.env.IMAGEKIT_PUBLIC_KEY || "",
  privateKey: process.env.IMAGEKIT_PRIVATE_KEY || "",
  urlEndpoint: process.env.IMAGEKIT_URL_ENDPOINT || "",
});

try {
  const files = await ik.listFiles({ limit: 5 });
  console.log("ImageKit listFiles success! Found:", files.length, "files");
  if (files.length > 0) {
    console.log("Sample file:", files[0].name, files[0].url);
  }
} catch (err) {
  console.error("ImageKit error:", err);
}
