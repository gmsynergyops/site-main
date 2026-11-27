import { NextRequest, NextResponse } from "next/server";
import { withAuth } from "@features/users/lib/api-guard";
import { PERMISSIONS } from "@features/users/lib/rbac";
import { connectDB } from "@shared/lib/mongodb";
import { MediaCenterItem } from "@features/media-center/models/MediaCenterItem";
import { syncMediaCenterToNormJson } from "@features/media-center/lib/media-center-sync";

// GET /api/admin/media-center - Retrieve Media Center items & metrics
export const GET = withAuth(
  async (req: NextRequest) => {
    try {
      await connectDB();
      const { searchParams } = new URL(req.url);
      const section = searchParams.get("section") || "all";
      const search = searchParams.get("search");

      const query: any = {};
      if (section !== "all") {
        query.section = section;
      }

      if (search) {
        query.$or = [
          { titleEn: { $regex: search, $options: "i" } },
          { titleHi: { $regex: search, $options: "i" } },
          { channelEn: { $regex: search, $options: "i" } },
          { channelHi: { $regex: search, $options: "i" } },
          { summaryEn: { $regex: search, $options: "i" } },
          { summaryHi: { $regex: search, $options: "i" } },
          { tagEn: { $regex: search, $options: "i" } },
          { tagHi: { $regex: search, $options: "i" } },
          { category: { $regex: search, $options: "i" } },
          { itemId: { $regex: search, $options: "i" } },
        ];
      }

      const items = await MediaCenterItem.find(query)
        .sort({ order: 1, createdAt: -1 })
        .lean();

      const stats = {
        totalNews: await MediaCenterItem.countDocuments({ section: "news" }),
        totalPress: await MediaCenterItem.countDocuments({ section: "press" }),
        totalGallery: await MediaCenterItem.countDocuments({ section: "gallery" }),
        totalFeatured: await MediaCenterItem.countDocuments({ featured: true }),
      };

      return NextResponse.json({
        success: true,
        items,
        stats,
      });
    } catch (err: any) {
      console.error("Error fetching media center items:", err);
      return NextResponse.json(
        { error: err.message || "Failed to fetch media center items" },
        { status: 500 }
      );
    }
  },
  { requiredPermission: PERMISSIONS.CONTENT_VIEW }
);

// POST /api/admin/media-center - Create or update item
export const POST = withAuth(
  async (req: NextRequest, { user }) => {
    try {
      await connectDB();
      const body = await req.json();
      const { _id, section, ...rest } = body;

      if (!section || !["news", "press", "gallery"].includes(section)) {
        return NextResponse.json(
          { error: "Valid section ('news', 'press', or 'gallery') is required." },
          { status: 400 }
        );
      }

      if (!rest.titleEn || !rest.titleHi) {
        return NextResponse.json(
          { error: "Title in both English and Hindi is required." },
          { status: 400 }
        );
      }

      let itemId = rest.itemId?.trim();
      if (!itemId) {
        const slugPrefix = section === "news" ? "news" : section === "press" ? "pr" : "gal";
        const cleanTitle = rest.titleEn
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, "-")
          .replace(/(^-|-$)/g, "");
        itemId = `${slugPrefix}-${cleanTitle.slice(0, 30) || Date.now()}`;
      }

      // If marked as featured in press releases, un-feature other press releases if needed
      if (section === "press" && rest.featured) {
        await MediaCenterItem.updateMany(
          { section: "press", _id: { $ne: _id } },
          { $set: { featured: false } }
        );
      }

      let savedItem;
      if (_id) {
        savedItem = await MediaCenterItem.findByIdAndUpdate(
          _id,
          {
            ...rest,
            section,
            itemId,
            updatedBy: user.name,
          },
          { returnDocument: "after", runValidators: true }
        );
      } else {
        // Check for duplicate itemId
        const existing = await MediaCenterItem.findOne({ itemId });
        if (existing) {
          itemId = `${itemId}-${Date.now().toString().slice(-4)}`;
        }

        savedItem = await MediaCenterItem.create({
          ...rest,
          section,
          itemId,
          createdBy: user.name,
          updatedBy: user.name,
        });
      }

      // Live bidirectional sync to features/media-center/data/cms-json/media-center.json
      await syncMediaCenterToNormJson();

      return NextResponse.json({
        success: true,
        item: savedItem,
        message: "Media Center item saved and synchronized successfully",
      });
    } catch (err: any) {
      console.error("Error saving media center item:", err);
      return NextResponse.json(
        { error: err.message || "Failed to save media center item" },
        { status: 500 }
      );
    }
  },
  { requiredPermission: PERMISSIONS.CONTENT_EDIT }
);

// PATCH /api/admin/media-center - Quick toggle featured / active status
export const PATCH = withAuth(
  async (req: NextRequest, { user }) => {
    try {
      await connectDB();
      const body = await req.json();
      const { id, featured, isActive } = body;

      if (!id) {
        return NextResponse.json({ error: "Item ID is required" }, { status: 400 });
      }

      const item = await MediaCenterItem.findById(id);
      if (!item) {
        return NextResponse.json({ error: "Item not found" }, { status: 404 });
      }

      if (typeof featured === "boolean") {
        if (item.section === "press" && featured) {
          await MediaCenterItem.updateMany(
            { section: "press", _id: { $ne: id } },
            { $set: { featured: false } }
          );
        }
        item.featured = featured;
      }

      if (typeof isActive === "boolean") {
        item.isActive = isActive;
      }

      item.updatedBy = user.name;
      await item.save();

      await syncMediaCenterToNormJson();

      return NextResponse.json({ success: true, item });
    } catch (err: any) {
      return NextResponse.json({ error: err.message || "Toggle failed" }, { status: 500 });
    }
  },
  { requiredPermission: PERMISSIONS.CONTENT_EDIT }
);

// DELETE /api/admin/media-center - Delete item
export const DELETE = withAuth(
  async (req: NextRequest) => {
    try {
      await connectDB();
      const { searchParams } = new URL(req.url);
      const id = searchParams.get("id");

      if (!id) {
        return NextResponse.json({ error: "Item ID is required" }, { status: 400 });
      }

      await MediaCenterItem.findByIdAndDelete(id);

      // Bidirectional sync
      await syncMediaCenterToNormJson();

      return NextResponse.json({ success: true, message: "Deleted successfully" });
    } catch (err: any) {
      return NextResponse.json(
        { error: err.message || "Failed to delete item" },
        { status: 500 }
      );
    }
  },
  { requiredPermission: PERMISSIONS.CONTENT_EDIT }
);
