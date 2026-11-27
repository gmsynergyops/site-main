import { NextRequest, NextResponse } from "next/server";
import { withAuth } from "@features/users/lib/api-guard";
import { User } from "@features/users/models/User";
import { hashPassword, generateRandomPassword } from "@features/users/lib/auth";
import { sendCandidateInviteEmail } from "@shared/lib/email";

// PATCH /api/admin/users/[id]
export const PATCH = withAuth(
  async (req, { params, user: currentUser }) => {
    const { id } = params;
    const body = await req.json();
    const { isActive, role, customPermissions, resendCredentials } = body;

    const user = await User.findById(id);
    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    if (isActive !== undefined) {
      // Prevent super admin from disabling themselves
      if (user._id.toString() === currentUser.userId && isActive === false) {
        return NextResponse.json(
          { error: "You cannot deactivate your own account." },
          { status: 400 }
        );
      }
      user.isActive = Boolean(isActive);
    }

    if (body.name && typeof body.name === "string" && body.name.trim()) {
      user.name = body.name.trim();
    }

    if (role) {
      user.role = role;
    }

    if (Array.isArray(customPermissions)) {
      user.customPermissions = customPermissions;
    }

    let regeneratedPassword: string | null = null;
    let emailSent = false;

    if (resendCredentials) {
      regeneratedPassword = generateRandomPassword(10);
      user.passwordHash = await hashPassword(regeneratedPassword);
      user.isTempPassword = true;

      const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
      const loginUrl = `${siteUrl}/admin/login`;

      try {
        await sendCandidateInviteEmail({
          email: user.email,
          name: user.name,
          role: user.role,
          tempPassword: regeneratedPassword,
          loginUrl,
        });
        emailSent = true;
      } catch (err) {
        console.error("Resend credentials email failed:", err);
      }
    }

    await user.save();

    return NextResponse.json({
      success: true,
      user: {
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        isActive: user.isActive,
        customPermissions: user.customPermissions,
      },
      newPassword: regeneratedPassword,
      emailSent,
      message: "User updated successfully",
    });
  },
  { superAdminOnly: true }
);

// DELETE /api/admin/users/[id]
export const DELETE = withAuth(
  async (req, { params, user: currentUser }) => {
    const { id } = params;

    if (id === currentUser.userId) {
      return NextResponse.json(
        { error: "You cannot delete your own account." },
        { status: 400 }
      );
    }

    const deleted = await User.findByIdAndDelete(id);
    if (!deleted) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    return NextResponse.json({
      success: true,
      message: "User removed successfully",
    });
  },
  { superAdminOnly: true }
);
