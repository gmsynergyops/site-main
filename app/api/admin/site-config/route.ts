import { NextRequest, NextResponse } from "next/server";
import { withAuth } from "@features/users/lib/api-guard";
import { PERMISSIONS } from "@features/users/lib/rbac";
import { connectDB } from "@shared/lib/mongodb";
import { SiteConfig } from "@features/site-config/models/SiteConfig";
import { syncSiteConfigToNormJson } from "@features/site-config/lib/site-config-sync";

// GET /api/admin/site-config - Retrieve global site configuration
export const GET = withAuth(
  async () => {
    try {
      await connectDB();
      let config = await SiteConfig.findOne({ configKey: "default" }).lean();

      if (!config) {
        // If not found, create default
        config = await SiteConfig.create({ configKey: "default" });
      }

      return NextResponse.json({
        success: true,
        config,
      });
    } catch (err: any) {
      console.error("Error fetching site config:", err);
      return NextResponse.json(
        { error: err.message || "Failed to fetch site config" },
        { status: 500 }
      );
    }
  },
  { requiredPermission: PERMISSIONS.SETTINGS_MANAGE }
);

// POST /api/admin/site-config - Update global site configuration & sync JSON
export const POST = withAuth(
  async (req: NextRequest, { user }) => {
    try {
      await connectDB();
      const body = await req.json();

      const {
        hospitalNameEn,
        hospitalNameHi,
        email,
        phoneNumbers,
        whatsapp,
        socialUrls,
        locations,
        announcementBar,
        footerCopyrightEn,
        footerCopyrightHi,
      } = body;

      const updated = await SiteConfig.findOneAndUpdate(
        { configKey: "default" },
        {
          hospitalNameEn,
          hospitalNameHi,
          email,
          phoneNumbers,
          whatsapp,
          socialUrls,
          locations,
          announcementBar,
          footerCopyrightEn,
          footerCopyrightHi,
          updatedBy: user.name,
        },
        { upsert: true, returnDocument: "after", runValidators: true }
      );

      // Live bidirectional sync to features/site-config/data/cms-json/site-config.json
      const syncResult = await syncSiteConfigToNormJson();

      return NextResponse.json({
        success: true,
        config: updated,
        synced: syncResult.success,
        message: "Site configuration updated and synchronized across all hospital pages successfully",
      });
    } catch (err: any) {
      console.error("Error updating site config:", err);
      return NextResponse.json(
        { error: err.message || "Failed to update site config" },
        { status: 500 }
      );
    }
  },
  { requiredPermission: PERMISSIONS.SETTINGS_MANAGE }
);
