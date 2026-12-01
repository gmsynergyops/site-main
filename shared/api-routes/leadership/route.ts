import { NextResponse } from "next/server";
import { connectDB } from "@shared/lib/mongodb";
import { Leader } from "@features/leadership/models/Leader";
import leadershipProfilesJson from "@features/leadership/data/cms-json/leadership-profiles.json";
import leadersJson from "@features/leadership/data/cms-json/leaders.json";

export const revalidate = 300;

function buildFallbackLeaders() {
  const enItems = (leadersJson as any)?.en?.items || [];
  const hiItems = (leadersJson as any)?.hi?.items || [];
  const profiles = leadershipProfilesJson as Record<string, any>;

  return Object.entries(profiles).map(([key, entry], idx) => {
    const en = entry?.en || {};
    const hi = entry?.hi || {};
    const slug = en.slug || key;
    const cardEn = enItems.find((item: any) => item.onReadMore?.toLowerCase().includes(key.toLowerCase()));
    const cardHi = hiItems.find((item: any) => item.onReadMore?.toLowerCase().includes(key.toLowerCase()));

    return {
      _id: `static-${slug}`,
      slug,
      nameEn: en.name || cardEn?.name || "",
      nameHi: hi.name || cardHi?.name || en.name || "",
      roleEn: en.designation || cardEn?.role || "",
      roleHi: hi.designation || cardHi?.role || en.designation || "",
      qualificationEn: en.qualification || "",
      qualificationHi: hi.qualification || en.qualification || "",
      shortBioEn: cardEn?.description || "",
      shortBioHi: cardHi?.description || cardEn?.description || "",
      image: cardEn?.image || en.image || "/fallback-image.webp",
      fullImage: en.image || cardEn?.image || "/fallback-image.webp",
      greetingEn: en.greeting || "",
      greetingHi: hi.greeting || "",
      messageEn: Array.isArray(en.message) ? en.message : [],
      messageHi: Array.isArray(hi.message) ? hi.message : [],
      visionTitleEn: en.vision?.title || "",
      visionTitleHi: hi.vision?.title || "",
      visionTextEn: en.vision?.text || "",
      visionTextHi: hi.vision?.text || "",
      supportingMessageEn: en.supportingMessage || "",
      supportingMessageHi: hi.supportingMessage || "",
      commitmentEn: Array.isArray(en.commitment) ? en.commitment : [],
      commitmentHi: Array.isArray(hi.commitment) ? hi.commitment : [],
      closingEn: en.closing || "",
      closingHi: hi.closing || "",
      organizationEn: en.organization || "",
      organizationHi: hi.organization || "",
      order: idx + 1,
      isActive: true,
    };
  });
}

export async function GET() {
  try {
    let leaders: any[] = [];

    try {
      await connectDB();
      leaders = await Leader.find({ isActive: { $ne: false }, isDraft: { $ne: true } })
        .sort({ order: 1, createdAt: 1 })
        .lean();
    } catch (dbErr) {
      console.warn("MongoDB fetch fallback to static leadership JSON:", dbErr);
    }

    if (!leaders || leaders.length === 0) {
      leaders = buildFallbackLeaders();
    }

    return NextResponse.json(
      {
        success: true,
        count: leaders.length,
        leaders,
      },
      {
        headers: {
          "Cache-Control": "public, s-maxage=300, stale-while-revalidate=600",
        },
      }
    );
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Failed to fetch leadership profiles";
    return NextResponse.json(
      { success: false, error: message },
      { status: 500 }
    );
  }
}
