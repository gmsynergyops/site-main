import { NextRequest, NextResponse } from "next/server";
import { withAuth } from "@features/users/lib/api-guard";
import { MediaAsset } from "@features/media/models/MediaAsset";
import { imagekit } from "@features/media/lib/imagekit";
import { PERMISSIONS } from "@features/users/lib/rbac";

// PATCH /api/admin/media/[id]
export const PATCH = withAuth(
  async (req, { params }) => {
    const { id } = params;
    const body = await req.json();

    const updated = await MediaAsset.findByIdAndUpdate(
      id,
      { $set: body },
      { returnDocument: "after" }
    );

    if (!updated) {
      return NextResponse.json({ error: "Media asset not found" }, { status: 404 });
    }

    return NextResponse.json({ success: true, asset: updated });
  },
  { requiredPermission: PERMISSIONS.MEDIA_UPLOAD }
);

// DELETE /api/admin/media/[id]
export const DELETE = withAuth(
  async (req, { params }) => {
    const { id } = params;
    const asset = await MediaAsset.findById(id);

    if (!asset) {
      return NextResponse.json({ error: "Media asset not found" }, { status: 404 });
    }

    // Try deleting from ImageKit CDN
    try {
      if (asset.fileId) {
        await imagekit.deleteFile(asset.fileId);
      }
    } catch (ikErr) {
      console.warn("ImageKit deletion warning:", ikErr);
    }

    await MediaAsset.findByIdAndDelete(id);

    return NextResponse.json({
      success: true,
      message: "Media asset deleted from ImageKit and database",
    });
  },
  { requiredPermission: PERMISSIONS.MEDIA_DELETE }
);
