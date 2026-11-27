import { NextResponse } from "next/server";
import { withAuth } from "@features/users/lib/api-guard";
import { imagekit } from "@features/media/lib/imagekit";
import { PERMISSIONS } from "@features/users/lib/rbac";

export const GET = withAuth(
  async () => {
    try {
      const authParams = imagekit.getAuthenticationParameters();
      return NextResponse.json({
        ...authParams,
        publicKey: process.env.IMAGEKIT_PUBLIC_KEY,
        urlEndpoint: process.env.IMAGEKIT_URL_ENDPOINT,
      });
    } catch (err: any) {
      return NextResponse.json(
        { error: "Failed to generate ImageKit upload signature" },
        { status: 500 }
      );
    }
  },
  { requiredPermission: PERMISSIONS.MEDIA_UPLOAD }
);
