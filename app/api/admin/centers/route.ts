import { NextRequest, NextResponse } from "next/server";
import { withAuth } from "@features/users/lib/api-guard";
import { PERMISSIONS } from "@features/users/lib/rbac";
import { revalidatePath } from "next/cache";
import fs from "fs";
import path from "path";

const CENTERS_JSON_PATH = path.resolve(process.cwd(), "features/departments/data/cms-json/centers.json");

function readCentersData() {
  const content = fs.readFileSync(CENTERS_JSON_PATH, "utf-8");
  return JSON.parse(content);
}

function writeCentersData(data: any) {
  fs.writeFileSync(CENTERS_JSON_PATH, JSON.stringify(data, null, 2), "utf-8");
}

// GET /api/admin/centers - Get all hospital centres
export const GET = withAuth(
  async () => {
    try {
      const raw = readCentersData();
      const enNetwork = raw.en?.pages?.find((p: any) => p.slug === "network") || {};
      const hiNetwork = raw.hi?.pages?.find((p: any) => p.slug === "network") || {};

      const enCenters = enNetwork.centers || [];
      const hiCenters = hiNetwork.centers || [];

      const centers = enCenters.map((cEn: any) => {
        const cHi = hiCenters.find((c: any) => c.id === cEn.id) || {};
        return {
          id: cEn.id,
          number: cEn.number || "",
          nameEn: cEn.name || "",
          nameHi: cHi.name || cEn.name || "",
          shortNameEn: cEn.shortName || "",
          shortNameHi: cHi.shortName || cEn.shortName || "",
          tagEn: cEn.tag || "",
          tagHi: cHi.tag || cEn.tag || "",
          addressEn: cEn.address || "",
          addressHi: cHi.address || cEn.address || "",
          descriptionEn: cEn.description || "",
          descriptionHi: cHi.description || cEn.description || "",
          mapUrl: cEn.mapUrl || "",
          accent: cEn.accent || "blue",
          bannerImage: enNetwork.bannerImage || "/fallback-image.webp",
          phone: "07234006597",
          status: "active",
        };
      });

      return NextResponse.json({
        success: true,
        centers,
        pages: {
          network: {
            heroTitleEn: enNetwork.heroTitle,
            heroTitleHi: hiNetwork.heroTitle,
            heroSubtitleEn: enNetwork.heroSubtitle,
            heroSubtitleHi: hiNetwork.heroSubtitle,
            bannerImage: enNetwork.bannerImage,
          },
        },
      });
    } catch (err: any) {
      return NextResponse.json(
        { error: "Failed to read centers data: " + err.message },
        { status: 500 }
      );
    }
  },
  { requiredPermission: PERMISSIONS.CONTENT_VIEW }
);

// PUT /api/admin/centers - Update centre information
export const PUT = withAuth(
  async (req: NextRequest) => {
    try {
      const body = await req.json();
      const { id, nameEn, nameHi, shortNameEn, shortNameHi, tagEn, tagHi, addressEn, addressHi, descriptionEn, descriptionHi, mapUrl, accent, bannerImage } = body;

      if (!id) {
        return NextResponse.json({ error: "Center id is required" }, { status: 400 });
      }

      const raw = readCentersData();
      const enNetwork = raw.en?.pages?.find((p: any) => p.slug === "network");
      const hiNetwork = raw.hi?.pages?.find((p: any) => p.slug === "network");

      if (enNetwork && enNetwork.centers) {
        const cEn = enNetwork.centers.find((c: any) => c.id === id);
        if (cEn) {
          if (nameEn !== undefined) cEn.name = nameEn;
          if (shortNameEn !== undefined) cEn.shortName = shortNameEn;
          if (tagEn !== undefined) cEn.tag = tagEn;
          if (addressEn !== undefined) cEn.address = addressEn;
          if (descriptionEn !== undefined) cEn.description = descriptionEn;
          if (mapUrl !== undefined) cEn.mapUrl = mapUrl;
          if (accent !== undefined) cEn.accent = accent;
        }
        if (bannerImage) enNetwork.bannerImage = bannerImage;
      }

      if (hiNetwork && hiNetwork.centers) {
        const cHi = hiNetwork.centers.find((c: any) => c.id === id);
        if (cHi) {
          if (nameHi !== undefined) cHi.name = nameHi;
          if (shortNameHi !== undefined) cHi.shortName = shortNameHi;
          if (tagHi !== undefined) cHi.tag = tagHi;
          if (addressHi !== undefined) cHi.address = addressHi;
          if (descriptionHi !== undefined) cHi.description = descriptionHi;
          if (mapUrl !== undefined) cHi.mapUrl = mapUrl;
          if (accent !== undefined) cHi.accent = accent;
        }
        if (bannerImage) hiNetwork.bannerImage = bannerImage;
      }

      writeCentersData(raw);

      revalidatePath("/centers/network");
      revalidatePath("/centers/find-center");
      revalidatePath("/centers/outstation-support");

      return NextResponse.json({
        success: true,
        message: "Center updated successfully",
      });
    } catch (err: any) {
      return NextResponse.json(
        { error: "Failed to update center data: " + err.message },
        { status: 500 }
      );
    }
  },
  { requiredPermission: PERMISSIONS.CONTENT_EDIT }
);
