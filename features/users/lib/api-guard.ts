import { NextRequest, NextResponse } from "next/server";
import { getSession, SessionPayload } from "@features/users/lib/auth";
import { hasPermission, PermissionKey } from "@features/users/lib/rbac";
import { connectDB } from "@shared/lib/mongodb";

type ApiHandler<T = any> = (
  req: NextRequest,
  context: { user: SessionPayload; params?: any }
) => Promise<NextResponse<T>>;

export function withAuth(
  handler: ApiHandler,
  options?: {
    requiredPermission?: PermissionKey;
    superAdminOnly?: boolean;
  }
) {
  return async (req: NextRequest, routeContext?: any) => {
    try {
      await connectDB();
      const user = await getSession();

      if (!user) {
        return NextResponse.json(
          { error: "Unauthorized: Please log in to access this resource." },
          { status: 401 }
        );
      }

      if (options?.superAdminOnly && user.role !== "super_admin") {
        return NextResponse.json(
          { error: "Forbidden: Super Administrator access required." },
          { status: 403 }
        );
      }

      if (
        options?.requiredPermission &&
        !hasPermission(user, options.requiredPermission)
      ) {
        return NextResponse.json(
          { error: "Forbidden: You do not have permission to perform this action." },
          { status: 403 }
        );
      }

      const params = routeContext?.params ? await routeContext.params : undefined;
      return await handler(req, { user, params });
    } catch (error: any) {
      console.error("API Guard Error:", error);
      return NextResponse.json(
        { error: error.message || "Internal server error" },
        { status: 500 }
      );
    }
  };
}
