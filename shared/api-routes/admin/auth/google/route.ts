import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@shared/lib/mongodb";
import { User } from "@features/users/models/User";
import { signSessionToken, COOKIE_NAME } from "@features/users/lib/auth";

export async function POST(req: NextRequest) {
  try {
    await connectDB();
    const { credential, email, name } = await req.json();

    let targetEmail = email;
    let targetName = name;

    // If Google ID token credential was passed, decode it
    if (credential) {
      try {
        const parts = credential.split(".");
        if (parts.length === 3) {
          const payload = JSON.parse(Buffer.from(parts[1], "base64").toString());
          targetEmail = payload.email;
          targetName = payload.name || targetName;
        }
      } catch (e) {
        console.warn("Failed to parse Google credential token:", e);
      }
    }

    if (!targetEmail) {
      return NextResponse.json(
        { error: "Google email could not be verified." },
        { status: 400 }
      );
    }

    const cleanEmail = targetEmail.trim().toLowerCase();
    const user = await User.findOne({ email: cleanEmail });

    if (!user) {
      return NextResponse.json(
        {
          error:
            "Access Denied: Your email is not authorized by the Hospital Administrator. Please ask Admin to invite your email.",
        },
        { status: 403 }
      );
    }

    if (!user.isActive) {
      return NextResponse.json(
        { error: "Your account is deactivated. Contact Administrator." },
        { status: 403 }
      );
    }

    user.lastLogin = new Date();
    if (!user.name && targetName) user.name = targetName;
    await user.save();

    const sessionPayload = {
      userId: user._id.toString(),
      name: user.name,
      email: user.email,
      role: user.role,
      customPermissions: user.customPermissions || [],
      isTempPassword: false,
    };

    const token = await signSessionToken(sessionPayload);

    const response = NextResponse.json({
      success: true,
      user: sessionPayload,
      message: "Google login successful",
    });

    response.cookies.set(COOKIE_NAME, token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 60 * 60 * 24 * 7,
      path: "/",
    });

    return response;
  } catch (err: any) {
    console.error("Google Auth Error:", err);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
