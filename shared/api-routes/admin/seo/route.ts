import { NextRequest, NextResponse } from "next/server";
import { withAuth } from "@features/users/lib/api-guard";
import { SEOMetadata } from "@features/seo/models/SEOMetadata";
import { PERMISSIONS } from "@features/users/lib/rbac";
import { syncSEORecordToJson, getJsonPathFromRoute } from "@features/seo/lib/seo-sync";
import { connectDB } from "@shared/lib/mongodb";

// GET /api/admin/seo - Query SEO records with groups, locale, and search
export const GET = withAuth(
  async (req) => {
    try {
      await connectDB();
      const { searchParams } = new URL(req.url);
      const pageGroup = searchParams.get("pageGroup");
      const locale = searchParams.get("locale");
      const search = searchParams.get("search");

      const query: any = {};
      if (locale && locale !== "all") query.locale = locale;
      if (pageGroup && pageGroup !== "all") query.pageGroup = pageGroup;

      if (search) {
        query.$or = [
          { path: { $regex: search, $options: "i" } },
          { pageName: { $regex: search, $options: "i" } },
          { title: { $regex: search, $options: "i" } },
          { description: { $regex: search, $options: "i" } },
          { keywords: { $in: [new RegExp(search, "i")] } },
        ];
      }

      const records = await SEOMetadata.find(query)
        .sort({ pageGroup: 1, path: 1, locale: 1 })
        .lean();

      const stats = {
        total: await SEOMetadata.countDocuments(),
        en: await SEOMetadata.countDocuments({ locale: "en" }),
        hi: await SEOMetadata.countDocuments({ locale: "hi" }),
        core: await SEOMetadata.countDocuments({ pageGroup: "core" }),
        services: await SEOMetadata.countDocuments({ pageGroup: "services" }),
        cancerCare: await SEOMetadata.countDocuments({ pageGroup: "cancer-care" }),
        healthLibrary: await SEOMetadata.countDocuments({ pageGroup: "health-library" }),
        patientCare: await SEOMetadata.countDocuments({ pageGroup: "patient-care" }),
        leadership: await SEOMetadata.countDocuments({ pageGroup: "leadership" }),
      };

      return NextResponse.json({ success: true, records, stats });
    } catch (err: any) {
      console.error("Error fetching SEO records:", err);
      return NextResponse.json(
        { error: err.message || "Failed to fetch SEO records" },
        { status: 500 }
      );
    }
  },
  { requiredPermission: PERMISSIONS.SEO_VIEW }
);

// POST /api/admin/seo - Upsert SEO metadata & sync to module SEO json files
export const POST = withAuth(
  async (req, { user }) => {
    try {
      await connectDB();
      const body = await req.json();
      const {
        path: routePath,
        locale = "en",
        pageName = "",
        pageGroup = "core",
        jsonFilePath,
        title,
        description,
        keywords = [],
        ogTitle = "",
        ogDescription = "",
        ogImage = "",
        twitterTitle = "",
        twitterDescription = "",
        canonicalUrl = "",
        robotsIndex = true,
        robotsFollow = true,
        structuredData = "",
      } = body;

      if (!routePath || !title || !description) {
        return NextResponse.json(
          { error: "Page path, meta title, and description are required." },
          { status: 400 }
        );
      }

      if (structuredData && String(structuredData).trim()) {
        try {
          JSON.parse(String(structuredData));
        } catch (jsonErr: any) {
          return NextResponse.json(
            { error: `Invalid Structured Data (JSON-LD) syntax: ${jsonErr.message}` },
            { status: 400 }
          );
        }
      }

      const normalizedPath = routePath.startsWith("/") ? routePath : `/${routePath}`;
      const resolvedJsonFile = jsonFilePath || getJsonPathFromRoute(normalizedPath);

      const parsedKeywords = Array.isArray(keywords)
        ? keywords.filter(Boolean)
        : String(keywords)
            .split(",")
            .map((k) => k.trim())
            .filter(Boolean);

      const record = await SEOMetadata.findOneAndUpdate(
        { path: normalizedPath, locale },
        {
          path: normalizedPath,
          locale,
          pageName: pageName || normalizedPath,
          pageGroup,
          jsonFilePath: resolvedJsonFile,
          title: title.trim(),
          description: description.trim(),
          keywords: parsedKeywords,
          ogTitle: ogTitle.trim() || title.trim(),
          ogDescription: ogDescription.trim() || description.trim(),
          ogImage,
          twitterTitle: twitterTitle.trim() || title.trim(),
          twitterDescription: twitterDescription.trim() || description.trim(),
          canonicalUrl: canonicalUrl || (locale === "hi" ? `/hi${normalizedPath}` : normalizedPath),
          robotsIndex: Boolean(robotsIndex),
          robotsFollow: Boolean(robotsFollow),
          structuredData,
          updatedBy: user.name,
        },
        { upsert: true, returnDocument: "after", setDefaultsOnInsert: true }
      );

      // Instant synchronization to module SEO json files
      const syncResult = await syncSEORecordToJson({
        path: normalizedPath,
        locale,
        title: title.trim(),
        description: description.trim(),
        keywords: parsedKeywords,
        ogTitle: ogTitle.trim() || title.trim(),
        ogDescription: ogDescription.trim() || description.trim(),
        ogImage,
        twitterTitle: twitterTitle.trim() || title.trim(),
        twitterDescription: twitterDescription.trim() || description.trim(),
        canonicalUrl: canonicalUrl || (locale === "hi" ? `/hi${normalizedPath}` : normalizedPath),
        robotsIndex: Boolean(robotsIndex),
        robotsFollow: Boolean(robotsFollow),
        jsonFilePath: resolvedJsonFile,
      });

      return NextResponse.json({
        success: true,
        record,
        synced: syncResult.success,
        syncedFile: syncResult.filePath,
        message: `SEO metadata updated & synchronized to ${syncResult.filePath}`,
      });
    } catch (err: any) {
      console.error("Error saving SEO record:", err);
      return NextResponse.json(
        { error: err.message || "Failed to save SEO record" },
        { status: 500 }
      );
    }
  },
  { requiredPermission: PERMISSIONS.SEO_EDIT }
);

// DELETE /api/admin/seo - Reset or remove custom override
export const DELETE = withAuth(
  async (req) => {
    try {
      await connectDB();
      const { searchParams } = new URL(req.url);
      const id = searchParams.get("id");

      if (!id) {
        return NextResponse.json({ error: "Record ID is required" }, { status: 400 });
      }

      await SEOMetadata.findByIdAndDelete(id);

      return NextResponse.json({ success: true, message: "SEO record removed" });
    } catch (err: any) {
      return NextResponse.json(
        { error: err.message || "Failed to delete SEO record" },
        { status: 500 }
      );
    }
  },
  { requiredPermission: PERMISSIONS.SEO_EDIT }
);
