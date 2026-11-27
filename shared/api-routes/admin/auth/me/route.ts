import { NextRequest, NextResponse } from "next/server";
import { getSession, COOKIE_NAME } from "@features/users/lib/auth";
import { connectDB } from "@shared/lib/mongodb";
import { User } from "@features/users/models/User";

export async function GET() {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ authenticated: false, user: null });
    }

    await connectDB();
    const user = await User.findById(session.userId).select("-passwordHash").lean();
    if (!user || !user.isActive) {
      return NextResponse.json({ authenticated: false, user: null });
    }

    return NextResponse.json({
      authenticated: true,
      user: {
        userId: user._id.toString(),
        name: user.name,
        email: user.email,
        role: user.role,
        customPermissions: user.customPermissions || [],
        isTempPassword: user.isTempPassword,
        authProvider: user.authProvider,
      },
    });
  } catch (err: any) {
    return NextResponse.json({ authenticated: false, user: null }, { status: 500 });
  }
}
