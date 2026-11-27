import { NextRequest, NextResponse } from "next/server";
import { withAuth } from "@features/users/lib/api-guard";
import { User, UserRole } from "@features/users/models/User";
import { hashPassword, generateRandomPassword } from "@features/users/lib/auth";
import { sendCandidateInviteEmail } from "@shared/lib/email";

// GET /api/admin/users - List all users (Super Admin only)
export const GET = withAuth(
  async () => {
    const users = await User.find()
      .select("-passwordHash")
      .sort({ createdAt: -1 })
      .lean();

    return NextResponse.json({ users });
  },
  { superAdminOnly: true }
);

// POST /api/admin/users - Add/Invite Candidate with Role & Email Credentials
export const POST = withAuth(
  async (req) => {
    const body = await req.json();
    const { name, email, role = "custom", customPermissions, authProvider, sendEmail = true } = body;

    if (!name || !email) {
      return NextResponse.json(
        { error: "Name and email are required fields." },
        { status: 400 }
      );
    }

    const cleanEmail = email.trim().toLowerCase();
    const existing = await User.findOne({ email: cleanEmail });

    if (existing) {
      return NextResponse.json(
        { error: "A user with this email already exists." },
        { status: 400 }
      );
    }

    const assignedRole: UserRole = role === "super_admin" ? "super_admin" : "custom";

    let tempPassword = "";
    let passwordHash = "";

    if (authProvider !== "google") {
      tempPassword = generateRandomPassword(10);
      passwordHash = await hashPassword(tempPassword);
    }

    const newUser = await User.create({
      name: name.trim(),
      email: cleanEmail,
      passwordHash,
      role: assignedRole,
      customPermissions: Array.isArray(customPermissions) ? customPermissions : [],
      isActive: true,
      isTempPassword: Boolean(tempPassword),
      authProvider: authProvider || "credentials",
    });

    let emailSent = false;
    let emailError: string | null = null;

    const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
    const loginUrl = `${siteUrl}/admin/login`;

    if (sendEmail) {
      try {
        await sendCandidateInviteEmail({
          email: cleanEmail,
          name: name.trim(),
          role,
          tempPassword: tempPassword || undefined,
          loginUrl,
        });
        emailSent = true;
      } catch (err: any) {
        console.error("Failed to send candidate invite email:", err);
        emailError = err.message || "Failed to send email via SMTP";
      }
    }

    return NextResponse.json(
      {
        success: true,
        user: {
          _id: newUser._id,
          name: newUser.name,
          email: newUser.email,
          role: newUser.role,
          isActive: newUser.isActive,
          customPermissions: newUser.customPermissions,
          authProvider: newUser.authProvider,
          createdAt: newUser.createdAt,
        },
        credentials: {
          email: cleanEmail,
          tempPassword: tempPassword || null,
          loginUrl,
        },
        emailSent,
        emailError,
        message: emailSent
          ? `User created and login credentials sent to ${cleanEmail}`
          : "User created successfully",
      },
      { status: 201 }
    );
  },
  { superAdminOnly: true }
);
