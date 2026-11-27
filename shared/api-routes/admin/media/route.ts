import { NextRequest, NextResponse } from "next/server";
import { withAuth } from "@features/users/lib/api-guard";
import { MediaAsset } from "@features/media/models/MediaAsset";
import { imagekit } from "@features/media/lib/imagekit";
import { PERMISSIONS } from "@features/users/lib/rbac";

// GET /api/admin/media - Fetch asset vault
export const GET = withAuth(
  async (req) => {
    const { searchParams } = new URL(req.url);
    const search = searchParams.get("search");
    const fileType = searchParams.get("fileType");
    const tag = searchParams.get("tag");

    const query: any = {};
    if (fileType && fileType !== "all") query.fileType = fileType;
    if (tag && tag !== "all") query.tags = tag;
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: "i" } },
        { "altText.en": { $regex: search, $options: "i" } },
        { "altText.hi": { $regex: search, $options: "i" } },
        { tags: { $in: [new RegExp(search, "i")] } },
      ];
    }

    const assets = await MediaAsset.find(query)
      .sort({ createdAt: -1 })
      .lean();

    const stats = {
      total: await MediaAsset.countDocuments(),
      images: await MediaAsset.countDocuments({ fileType: "image" }),
      videos: await MediaAsset.countDocuments({ fileType: "video" }),
    };

    return NextResponse.json({ assets, stats });
  },
  { requiredPermission: PERMISSIONS.MEDIA_VIEW }
);

// POST /api/admin/media - Register new ImageKit upload in DB
export const POST = withAuth(
  async (req, { user }) => {
    const body = await req.json();
    const {
      fileId,
      name,
      url,
      thumbnailUrl,
      fileType = "image",
      mimeType,
      size,
      width,
      height,
      altText = { en: "", hi: "" },
      caption = { en: "", hi: "" },
      tags = [],
    } = body;

    if (!fileId || !url || !name) {
      return NextResponse.json(
        { error: "fileId, name, and url are required." },
        { status: 400 }
      );
    }

    const asset = await MediaAsset.create({
      fileId,
      name,
      url,
      thumbnailUrl: thumbnailUrl || url,
      fileType,
      mimeType,
      size,
      width,
      height,
      altText,
      caption,
      tags,
      uploadedBy: user.name,
    });

    return NextResponse.json({ success: true, asset }, { status: 201 });
  },
  { requiredPermission: PERMISSIONS.MEDIA_UPLOAD }
);

// DELETE /api/admin/media?fileId=... or ?url=...
export const DELETE = withAuth(
  async (req) => {
    const { searchParams } = new URL(req.url);
    const fileId = searchParams.get("fileId");
    const url = searchParams.get("url");

    if (!fileId && !url) {
      return NextResponse.json(
        { error: "fileId or url parameter is required" },
        { status: 400 }
      );
    }

    let asset = null;
    if (fileId) {
      asset = await MediaAsset.findOne({ fileId });
    } else if (url) {
      const cleanUrl = url.split("?")[0];
      asset = await MediaAsset.findOne({
        $or: [{ url }, { url: cleanUrl }, { fileId: cleanUrl }],
      });
    }

    const actualFileId = fileId || asset?.fileId;

    if (actualFileId) {
      try {
        await imagekit.deleteFile(actualFileId);
      } catch (ikErr) {
        console.warn("ImageKit deletion warning:", ikErr);
      }
    }

    if (asset) {
      await MediaAsset.findByIdAndDelete(asset._id);
    } else if (actualFileId) {
      await MediaAsset.deleteMany({ fileId: actualFileId });
    }

    return NextResponse.json({
      success: true,
      message: "Media deleted from ImageKit and database successfully",
    });
  },
  { requiredPermission: PERMISSIONS.MEDIA_DELETE }
);

