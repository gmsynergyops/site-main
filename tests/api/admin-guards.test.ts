import { describe, it, expect, vi } from "vitest";
import { withAuth } from "@features/users/lib/api-guard";
import { PERMISSIONS } from "@features/users/lib/rbac";
import { NextRequest, NextResponse } from "next/server";

vi.mock("@shared/lib/mongodb", () => ({
  connectDB: vi.fn().mockResolvedValue(true),
}));

vi.mock("@features/users/lib/auth", () => ({
  getSession: vi.fn(),
}));

describe("Admin Route Defense-In-Depth (withAuth API Guard)", () => {
  const dummyHandler = vi.fn().mockResolvedValue(
    NextResponse.json({ ok: true, data: "protected_data" })
  );

  it("rejects unauthenticated request with 401", async () => {
    const { getSession } = await import("@features/users/lib/auth");
    (getSession as any).mockResolvedValueOnce(null);

    const guardedHandler = withAuth(dummyHandler);
    const req = new NextRequest("http://localhost:3000/api/admin/users");
    const res = await guardedHandler(req);

    expect(res.status).toBe(401);
    const json = await res.json();
    expect(json.error).toMatch(/Unauthorized/i);
    expect(dummyHandler).not.toHaveBeenCalled();
  });

  it("rejects non-super_admin when superAdminOnly option is enabled with 403", async () => {
    const { getSession } = await import("@features/users/lib/auth");
    (getSession as any).mockResolvedValueOnce({
      userId: "user_1",
      email: "staff@synergy.com",
      role: "front_desk",
      customPermissions: [],
    });

    const guardedHandler = withAuth(dummyHandler, { superAdminOnly: true });
    const req = new NextRequest("http://localhost:3000/api/admin/users");
    const res = await guardedHandler(req);

    expect(res.status).toBe(403);
    const json = await res.json();
    expect(json.error).toMatch(/Super Administrator access required/i);
  });

  it("rejects user without required permission with 403", async () => {
    const { getSession } = await import("@features/users/lib/auth");
    (getSession as any).mockResolvedValueOnce({
      userId: "user_2",
      email: "editor@synergy.com",
      role: "content_editor",
      customPermissions: [],
    });

    // Content editor does not have USERS_MANAGE permission by default
    const guardedHandler = withAuth(dummyHandler, {
      requiredPermission: PERMISSIONS.USERS_MANAGE,
    });
    const req = new NextRequest("http://localhost:3000/api/admin/users");
    const res = await guardedHandler(req);

    expect(res.status).toBe(403);
    const json = await res.json();
    expect(json.error).toMatch(/You do not have permission/i);
  });

  it("allows access when user is super_admin", async () => {
    const { getSession } = await import("@features/users/lib/auth");
    (getSession as any).mockResolvedValueOnce({
      userId: "admin_1",
      email: "superadmin@synergy.com",
      role: "super_admin",
      customPermissions: [],
    });

    const guardedHandler = withAuth(dummyHandler, {
      requiredPermission: PERMISSIONS.USERS_MANAGE,
    });
    const req = new NextRequest("http://localhost:3000/api/admin/users");
    const res = await guardedHandler(req);

    expect(res.status).toBe(200);
    const json = await res.json();
    expect(json.ok).toBe(true);
    expect(json.data).toBe("protected_data");
  });
});
