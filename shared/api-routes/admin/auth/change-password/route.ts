import { NextRequest, NextResponse } from "next/server";
import { withAuth } from "@features/users/lib/api-guard";
import { User } from "@features/users/models/User";
import { hashPassword, comparePassword } from "@features/users/lib/auth";

export const POST = withAuth(async (req, { user }) => {
  const { currentPassword, newPassword } = await req.json();

  if (!newPassword || newPassword.length < 8) {
    return NextResponse.json(
      { error: "New password must be at least 8 characters long." },
      { status: 400 }
    );
  }

  const dbUser = await User.findById(user.userId);
  if (!dbUser) {
    return NextResponse.json({ error: "User not found." }, { status: 404 });
  }

  // If user already had a password, verify current password
  if (dbUser.passwordHash && !dbUser.isTempPassword) {
    const isMatch = await comparePassword(currentPassword || "", dbUser.passwordHash);
    if (!isMatch) {
      return NextResponse.json(
        { error: "Current password does not match." },
        { status: 400 }
      );
    }
  }

  dbUser.passwordHash = await hashPassword(newPassword);
  dbUser.isTempPassword = false;
  await dbUser.save();

  return NextResponse.json({
    success: true,
    message: "Password changed successfully.",
  });
});
