import mongoose from "mongoose";
import fs from "fs";
import path from "path";
import dotenv from "dotenv";

dotenv.config({ path: ".env.local" });
dotenv.config({ path: ".env" });

const MONGODB_URI = process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/synergy";

const MediaCenterItemSchema = new mongoose.Schema(
  {
    section: { type: String, required: true },
    itemId: { type: String, required: true, unique: true },
    titleEn: { type: String, required: true },
    titleHi: { type: String, required: true },
    date: { type: String },
    order: { type: Number, default: 0 },
    featured: { type: Boolean, default: false },
    isActive: { type: Boolean, default: true },

    channelEn: { type: String, default: "" },
    channelHi: { type: String, default: "" },
    thumbnail: { type: String, default: "" },
    videoUrl: { type: String, default: "" },
    duration: { type: String, default: "" },
    summaryEn: { type: String, default: "" },
    summaryHi: { type: String, default: "" },
    tagEn: { type: String, default: "" },
    tagHi: { type: String, default: "" },

    pressType: { type: String, default: "innovation" },
    contentEn: { type: String, default: "" },
    contentHi: { type: String, default: "" },
    image: { type: String, default: "" },
    authorEn: { type: String, default: "" },
    authorHi: { type: String, default: "" },
    locationEn: { type: String, default: "" },
    locationHi: { type: String, default: "" },
    pdfUrl: { type: String, default: "" },
    keyHighlightsEn: { type: [String], default: [] },
    keyHighlightsHi: { type: [String], default: [] },

    category: { type: String, default: "" },
    mediaType: { type: String, default: "image" },
    src: { type: String, default: "" },
    descriptionEn: { type: String, default: "" },
    descriptionHi: { type: String, default: "" },

    createdBy: { type: String, default: "System Seed" },
    updatedBy: { type: String, default: "System Seed" },
  },
  { timestamps: true }
);

const MediaCenterItem = mongoose.models.MediaCenterItem || mongoose.model("MediaCenterItem", MediaCenterItemSchema);

async function seed() {
  console.log("Connecting to MongoDB:", MONGODB_URI);
  await mongoose.connect(MONGODB_URI);
  console.log("Connected successfully!");

  const raw = JSON.parse(fs.readFileSync(path.join(process.cwd(), "data/norm/cms-json/media-center.json"), "utf8"));
  const en = raw.en;
  const hi = raw.hi;

  let count = 0;

  // 1. News items
  const enNews = en.synergyInTheNews?.items || [];
  const hiNews = hi.synergyInTheNews?.items || [];
  for (let i = 0; i < enNews.length; i++) {
    const itemEn = enNews[i];
    const itemHi = hiNews.find((x) => x.id === itemEn.id) || itemEn;

    await MediaCenterItem.findOneAndUpdate(
      { itemId: itemEn.id },
      {
        section: "news",
        itemId: itemEn.id,
        titleEn: itemEn.title,
        titleHi: itemHi.title || itemEn.title,
        date: itemEn.date || "2024-04-12",
        order: i + 1,
        featured: Boolean(itemEn.featured),
        isActive: true,
        channelEn: itemEn.channel,
        channelHi: itemHi.channel || itemEn.channel,
        thumbnail: itemEn.thumbnail,
        videoUrl: itemEn.videoUrl,
        duration: itemEn.duration || "",
        summaryEn: itemEn.summary || "",
        summaryHi: itemHi.summary || itemEn.summary || "",
        tagEn: itemEn.tag || "Cancer Breakthrough",
        tagHi: itemHi.tag || itemEn.tag || "कैंसर उपचार",
      },
      { upsert: true, new: true }
    );
    count++;
  }
  console.log(`Seeded ${enNews.length} news items.`);

  // 2. Press Releases (featured + items)
  const pressListEn = [];
  if (en.pressReleases?.featured) {
    pressListEn.push({ ...en.pressReleases.featured, featured: true });
  }
  if (Array.isArray(en.pressReleases?.items)) {
    pressListEn.push(...en.pressReleases.items.map((x) => ({ ...x, featured: false })));
  }

  const pressListHi = [];
  if (hi.pressReleases?.featured) {
    pressListHi.push({ ...hi.pressReleases.featured, featured: true });
  }
  if (Array.isArray(hi.pressReleases?.items)) {
    pressListHi.push(...hi.pressReleases.items.map((x) => ({ ...x, featured: false })));
  }

  for (let i = 0; i < pressListEn.length; i++) {
    const prEn = pressListEn[i];
    const prHi = pressListHi.find((x) => x.id === prEn.id) || prEn;

    await MediaCenterItem.findOneAndUpdate(
      { itemId: prEn.id },
      {
        section: "press",
        itemId: prEn.id,
        titleEn: prEn.title,
        titleHi: prHi.title || prEn.title,
        date: prEn.date || "2024-04-15",
        order: i + 1,
        featured: Boolean(prEn.featured),
        isActive: true,
        pressType: prEn.type || "innovation",
        summaryEn: prEn.summary || "",
        summaryHi: prHi.summary || prEn.summary || "",
        contentEn: prEn.content || "",
        contentHi: prHi.content || prEn.content || "",
        image: prEn.image || "",
        authorEn: prEn.author || "Synergy Media & Communications Desk",
        authorHi: prHi.author || "सिनर्जी मीडिया एवं संचार डेस्क",
        locationEn: prEn.location || "Gorakhpur, Uttar Pradesh",
        locationHi: prHi.location || "गोरखपुर, उत्तर प्रदेश",
        pdfUrl: prEn.pdfUrl || "#",
        keyHighlightsEn: prEn.keyHighlights || [],
        keyHighlightsHi: prHi.keyHighlights || prEn.keyHighlights || [],
      },
      { upsert: true, new: true }
    );
    count++;
  }
  console.log(`Seeded ${pressListEn.length} press release items.`);

  // 3. Media Gallery
  const galEn = en.mediaGallery?.items || [];
  const galHi = hi.mediaGallery?.items || [];
  for (let i = 0; i < galEn.length; i++) {
    const gEn = galEn[i];
    const gHi = galHi.find((x) => x.id === gEn.id) || gEn;

    await MediaCenterItem.findOneAndUpdate(
      { itemId: gEn.id },
      {
        section: "gallery",
        itemId: gEn.id,
        titleEn: gEn.title,
        titleHi: gHi.title || gEn.title,
        date: gEn.date || "2024",
        order: i + 1,
        featured: false,
        isActive: true,
        category: gEn.category || "Facilities & Infrastructure",
        mediaType: gEn.type || "image",
        src: gEn.src || "",
        descriptionEn: gEn.description || "",
        descriptionHi: gHi.description || gEn.description || "",
      },
      { upsert: true, new: true }
    );
    count++;
  }
  console.log(`Seeded ${galEn.length} gallery items.`);

  console.log(`Total MediaCenter items seeded/upserted: ${count}`);
  await mongoose.disconnect();
}

seed().catch((err) => {
  console.error("Seed error:", err);
  process.exit(1);
});
