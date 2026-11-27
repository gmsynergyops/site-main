# Codebase Context & Technical Audit: Synergy Superspeciality Hospital

> **Document Version:** 1.0.0  
> **Repository:** `gmsynergyops/site-main` (`synergy-new-v3`)  
> **Client:** Synergy Superspeciality Hospital and Cancer Institute, Gorakhpur, Uttar Pradesh, India  
> **Live Website:** [https://synergycancer.com](https://synergycancer.com) (Staging: `https://synergy-website-alpha.vercel.app`)  
> **Audit Date:** Current System State Audit  
> **Target Audience:** Senior Engineers, Tech Leads, Security Auditors, and AI Agent Systems  

---

## Table of Contents
0. [RAW CODE AUDIT: CMS, RBAC, Auth & Database Models](#0-raw-code-audit-cms-rbac-auth--database-models)
1. [Overview](#1-overview)
2. [Folder Structure](#2-folder-structure)
3. [Routing and Pages](#3-routing-and-pages)
4. [Internationalization (i18n)](#4-internationalization-i18n)
5. [Forms Architecture & Submissions](#5-forms-architecture--submissions)
6. [Database & Data Layer](#6-database--data-layer)
7. [Authentication Implementation](#7-authentication-implementation)
8. [RBAC & Authorization Matrix](#8-rbac--authorization-matrix)
9. [Content Management System (CMS)](#9-content-management-system-cms)
10. [Admin Panel: Current State & UI Inspection](#10-admin-panel-current-state--ui-inspection)
11. [Environment Variables Specification](#11-environment-variables-specification)
12. [Deployment & Infrastructure](#12-deployment--infrastructure)
13. [Security, Privacy & Health Data Observations (DPDP Act)](#13-security-privacy--health-data-observations-dpdp-act)
14. [Requirements Gap Analysis](#14-requirements-gap-analysis)
15. [Key Files Index](#15-key-files-index)
16. [Open Architectural Questions](#16-open-architectural-questions)

---


---

## 0. RAW CODE AUDIT: CMS, RBAC, AUTH & DATABASE MODELS

> **Reviewer Notice:** This section provides unabridged, verifiable source code for all database schemas, authentication routines, RBAC configurations, CMS API endpoints, and the primary CMS Studio components directly extracted from the repository.

### 0.1. Database Schemas & Models

#### File: `models/User.ts`

```typescript
import mongoose, { Schema } from "mongoose";

export type UserRole = "super_admin" | "content_editor" | "reception" | "seo_specialist" | "custom";

export interface IUser {
  _id?: string;
  name: string;
  email: string;
  passwordHash?: string;
  role: UserRole;
  customPermissions: string[];
  isActive: boolean;
  isTempPassword: boolean;
  authProvider: "credentials" | "google";
  lastLogin?: Date;
  createdAt?: Date;
  updatedAt?: Date;
}

const UserSchema = new Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      index: true,
    },
    passwordHash: {
      type: String,
      default: "",
    },
    role: {
      type: String,
      enum: ["super_admin", "content_editor", "reception", "seo_specialist", "custom"],
      default: "content_editor",
    },
    customPermissions: {
      type: [String],
      default: [],
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    isTempPassword: {
      type: Boolean,
      default: false,
    },
    authProvider: {
      type: String,
      enum: ["credentials", "google"],
      default: "credentials",
    },
    lastLogin: {
      type: Date,
    },
  },
  {
    timestamps: true,
  }
);

export const User = mongoose.models.User || mongoose.model("User", UserSchema);

```

#### File: `models/Appointment.ts`

```typescript
import mongoose, { Schema } from "mongoose"

const AppointmentSchema = new Schema(
  {
    patientName: {
      type: String,
      required: true,
      minlength: 3,
    },

    phoneNumber: {
      type: String,
      required: true,
    },

    email: {
      type: String,
    },

    message: {
      type: String,
    },

    department: {
      type: String,
    },

    selectedDoctor: {
      type: String,
    },

    appointmentDate: {
      type: Date,
    },

    timeSlot: {
      type: String,
    },

    insurance: {
      type: String,
    },

    emergency: {
      type: Boolean,
      default: false,
    },

    status: {
      type: String,
      enum: ["pending", "confirmed", "cancelled"],
      default: "pending",
    },
  },
  {
    timestamps: true, // createdAt & updatedAt
  }
)

export const Appointment =
  mongoose.models.Appointment || mongoose.model("Appointment", AppointmentSchema)

```

#### File: `models/CallbackRequest.ts`

```typescript
import mongoose, { Schema } from "mongoose";

export interface ICallbackRequest {
  _id?: string;
  name: string;
  number: string;
  status: "pending" | "called" | "not_reachable" | "closed";
  notes?: string;
  calledBy?: string;
  createdAt?: Date;
  updatedAt?: Date;
}

const CallbackRequestSchema = new Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    number: {
      type: String,
      required: true,
      trim: true,
    },
    status: {
      type: String,
      enum: ["pending", "called", "not_reachable", "closed"],
      default: "pending",
      index: true,
    },
    notes: {
      type: String,
      default: "",
    },
    calledBy: {
      type: String,
      default: "",
    },
  },
  {
    timestamps: true,
  }
);

export const CallbackRequest =
  mongoose.models.CallbackRequest ||
  mongoose.model("CallbackRequest", CallbackRequestSchema);

```

#### File: `models/CareerSubmission.ts`

```typescript
import mongoose, { Schema } from "mongoose";

export interface ICareerSubmission {
  _id?: string;
  name: string;
  sex: string;
  department: string;
  number: string;
  email: string;
  resumeFileName?: string;
  resumeFileId?: string;
  resumeUrl?: string;
  status: "new" | "reviewed" | "shortlisted" | "rejected" | "hired";
  notes?: string;
  createdAt?: Date;
  updatedAt?: Date;
}

const CareerSubmissionSchema = new Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    sex: {
      type: String,
      default: "",
    },
    department: {
      type: String,
      required: true,
      trim: true,
    },
    number: {
      type: String,
      required: true,
      trim: true,
    },
    email: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
    },
    resumeFileName: {
      type: String,
      default: "",
    },
    resumeFileId: {
      type: String,
      default: "",
    },
    resumeUrl: {
      type: String,
      default: "",
    },
    status: {
      type: String,
      enum: ["new", "reviewed", "shortlisted", "rejected", "hired"],
      default: "new",
    },
    notes: {
      type: String,
      default: "",
    },
  },
  {
    timestamps: true,
  }
);

export const CareerSubmission =
  mongoose.models.CareerSubmission ||
  mongoose.model("CareerSubmission", CareerSubmissionSchema);

```

#### File: `models/Leader.ts`

```typescript
import mongoose, { Schema, Document } from "mongoose";

export interface ILeader extends Document {
  slug: string;
  nameEn: string;
  nameHi: string;
  roleEn: string;
  roleHi: string;
  qualificationEn: string;
  qualificationHi: string;
  shortBioEn: string;
  shortBioHi: string;
  image: string;
  fullImage?: string;
  greetingEn?: string;
  greetingHi?: string;
  messageEn: string[];
  messageHi: string[];
  visionTitleEn?: string;
  visionTitleHi?: string;
  visionTextEn?: string;
  visionTextHi?: string;
  commitmentEn: string[];
  commitmentHi: string[];
  closingEn?: string;
  closingHi?: string;
  organizationEn?: string;
  organizationHi?: string;
  order: number;
  isActive: boolean;
  createdBy?: string;
  updatedBy?: string;
  createdAt: Date;
  updatedAt: Date;
}

const LeaderSchema = new Schema<ILeader>(
  {
    slug: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      index: true,
    },
    nameEn: { type: String, required: true, trim: true },
    nameHi: { type: String, required: true, trim: true },
    roleEn: { type: String, required: true, trim: true },
    roleHi: { type: String, required: true, trim: true },
    qualificationEn: { type: String, default: "" },
    qualificationHi: { type: String, default: "" },
    shortBioEn: { type: String, default: "" },
    shortBioHi: { type: String, default: "" },
    image: { type: String, required: true },
    fullImage: { type: String, default: "" },
    greetingEn: { type: String, default: "Namaste and Warm Greetings," },
    greetingHi: { type: String, default: "नमस्ते एवं सादर अभिवादन," },
    messageEn: { type: [String], default: [] },
    messageHi: { type: [String], default: [] },
    visionTitleEn: { type: String, default: "Our Vision for Care" },
    visionTitleHi: { type: String, default: "स्वास्थ्य सेवा के लिए हमारा दृष्टिकोण" },
    visionTextEn: { type: String, default: "" },
    visionTextHi: { type: String, default: "" },
    commitmentEn: { type: [String], default: [] },
    commitmentHi: { type: [String], default: [] },
    closingEn: { type: String, default: "With Warm Regards," },
    closingHi: { type: String, default: "सादर शुभकामनाओं सहित," },
    organizationEn: { type: String, default: "Synergy Super Speciality Hospital & Cancer Institute" },
    organizationHi: { type: String, default: "सिनर्जी सुपर-स्पेशलिटी हॉस्पिटल एवं कैंसर संस्थान" },
    order: { type: Number, default: 0 },
    isActive: { type: Boolean, default: true, index: true },
    createdBy: { type: String },
    updatedBy: { type: String },
  },
  { timestamps: true }
);

export const Leader =
  mongoose.models.Leader || mongoose.model<ILeader>("Leader", LeaderSchema);

```

#### File: `models/MediaAsset.ts`

```typescript
import mongoose, { Schema } from "mongoose";

export interface IMediaAsset {
  _id?: string;
  fileId: string;
  name: string;
  url: string;
  thumbnailUrl: string;
  fileType: "image" | "video" | "document";
  mimeType: string;
  size: number;
  width?: number;
  height?: number;
  altText: {
    en: string;
    hi: string;
  };
  caption: {
    en: string;
    hi: string;
  };
  tags: string[];
  uploadedBy?: string;
  createdAt?: Date;
  updatedAt?: Date;
}

const MediaAssetSchema = new Schema(
  {
    fileId: {
      type: String,
      required: true,
      unique: true,
      index: true,
    },
    name: {
      type: String,
      required: true,
      trim: true,
    },
    url: {
      type: String,
      required: true,
    },
    thumbnailUrl: {
      type: String,
      default: "",
    },
    fileType: {
      type: String,
      enum: ["image", "video", "document"],
      default: "image",
    },
    mimeType: {
      type: String,
      default: "",
    },
    size: {
      type: Number,
      default: 0,
    },
    width: {
      type: Number,
    },
    height: {
      type: Number,
    },
    altText: {
      en: { type: String, default: "" },
      hi: { type: String, default: "" },
    },
    caption: {
      en: { type: String, default: "" },
      hi: { type: String, default: "" },
    },
    tags: {
      type: [String],
      default: [],
    },
    uploadedBy: {
      type: String,
      default: "",
    },
  },
  {
    timestamps: true,
  }
);

export const MediaAsset =
  mongoose.models.MediaAsset || mongoose.model("MediaAsset", MediaAssetSchema);

```

#### File: `models/PageContent.ts`

```typescript
import mongoose, { Schema } from "mongoose";

export interface IPageContent {
  _id?: string;
  pageKey: string;
  sectionKey: string;
  locale: "en" | "hi";
  content: Record<string, any>;
  updatedBy?: string;
  createdAt?: Date;
  updatedAt?: Date;
}

const PageContentSchema = new Schema(
  {
    pageKey: {
      type: String,
      required: true,
      trim: true,
      index: true,
    },
    sectionKey: {
      type: String,
      required: true,
      trim: true,
      index: true,
    },
    locale: {
      type: String,
      enum: ["en", "hi"],
      required: true,
      default: "en",
      index: true,
    },
    content: {
      type: Schema.Types.Mixed,
      default: {},
    },
    updatedBy: {
      type: String,
      default: "",
    },
  },
  {
    timestamps: true,
  }
);

PageContentSchema.index({ pageKey: 1, sectionKey: 1, locale: 1 }, { unique: true });

export const PageContent =
  mongoose.models.PageContent || mongoose.model("PageContent", PageContentSchema);

```

#### File: `models/SEOMetadata.ts`

```typescript
import mongoose, { Schema } from "mongoose";

export interface ISEOMetadata {
  _id?: string;
  path: string;
  locale: "en" | "hi";
  title: string;
  description: string;
  keywords: string[];
  ogImage?: string;
  canonicalUrl?: string;
  structuredData?: string;
  updatedBy?: string;
  createdAt?: Date;
  updatedAt?: Date;
}

const SEOMetadataSchema = new Schema(
  {
    path: {
      type: String,
      required: true,
      trim: true,
      index: true,
    },
    locale: {
      type: String,
      enum: ["en", "hi"],
      required: true,
      default: "en",
      index: true,
    },
    title: {
      type: String,
      required: true,
      trim: true,
    },
    description: {
      type: String,
      required: true,
      trim: true,
    },
    keywords: {
      type: [String],
      default: [],
    },
    ogImage: {
      type: String,
      default: "",
    },
    canonicalUrl: {
      type: String,
      default: "",
    },
    structuredData: {
      type: String,
      default: "",
    },
    updatedBy: {
      type: String,
      default: "",
    },
  },
  {
    timestamps: true,
  }
);

// Compound index on path + locale for lightning fast metadata queries
SEOMetadataSchema.index({ path: 1, locale: 1 }, { unique: true });

export const SEOMetadata =
  mongoose.models.SEOMetadata || mongoose.model("SEOMetadata", SEOMetadataSchema);

```

#### File: `models/Testimonial.ts`

```typescript
import mongoose, { Schema, Document } from "mongoose";

export interface ITestimonial extends Document {
  type: "written" | "video";
  patientNameEn: string;
  patientNameHi: string;
  storyEn?: string;
  storyHi?: string;
  videoTitleEn?: string;
  videoTitleHi?: string;
  image: string;
  videoUrl?: string;
  rating: number;
  treatmentEn?: string;
  treatmentHi?: string;
  locationEn?: string;
  locationHi?: string;
  order: number;
  isFeatured: boolean;
  isActive: boolean;
  createdBy?: string;
  updatedBy?: string;
  createdAt: Date;
  updatedAt: Date;
}

const TestimonialSchema = new Schema<ITestimonial>(
  {
    type: {
      type: String,
      enum: ["written", "video"],
      required: true,
      default: "written",
      index: true,
    },
    patientNameEn: { type: String, required: true, trim: true },
    patientNameHi: { type: String, required: true, trim: true },
    storyEn: { type: String, default: "" },
    storyHi: { type: String, default: "" },
    videoTitleEn: { type: String, default: "" },
    videoTitleHi: { type: String, default: "" },
    image: { type: String, required: true },
    videoUrl: { type: String, default: "" },
    rating: { type: Number, default: 5, min: 1, max: 5 },
    treatmentEn: { type: String, default: "Comprehensive Cancer Care" },
    treatmentHi: { type: String, default: "कैंसर एवं सुपर-स्पेशलिटी उपचार" },
    locationEn: { type: String, default: "Eastern UP" },
    locationHi: { type: String, default: "पूर्वांचल" },
    order: { type: Number, default: 0 },
    isFeatured: { type: Boolean, default: true },
    isActive: { type: Boolean, default: true, index: true },
    createdBy: { type: String },
    updatedBy: { type: String },
  },
  { timestamps: true }
);

export const Testimonial =
  mongoose.models.Testimonial ||
  mongoose.model<ITestimonial>("Testimonial", TestimonialSchema);

```

#### File: `models/TranslationOverride.ts`

```typescript
import mongoose, { Schema } from "mongoose";

export interface ITranslationOverride {
  _id?: string;
  namespace: string;
  locale: "en" | "hi";
  data: Record<string, any>;
  updatedBy: string;
  createdAt?: Date;
  updatedAt?: Date;
}

const TranslationOverrideSchema = new Schema(
  {
    namespace: {
      type: String,
      required: true,
      trim: true,
      index: true,
    },
    locale: {
      type: String,
      enum: ["en", "hi"],
      required: true,
      index: true,
    },
    data: {
      type: Schema.Types.Mixed,
      required: true,
    },
    updatedBy: {
      type: String,
      default: "",
    },
  },
  {
    timestamps: true,
  }
);

TranslationOverrideSchema.index({ namespace: 1, locale: 1 }, { unique: true });

export const TranslationOverride =
  mongoose.models.TranslationOverride ||
  mongoose.model("TranslationOverride", TranslationOverrideSchema);

```

#### File: `lib/mongodb.ts`

```typescript
import mongoose, { type Mongoose } from "mongoose"

declare global {
  var mongoose: {
    conn: Mongoose | null
    promise: Promise<Mongoose> | null
  } | undefined
}

let cached = global.mongoose

if (!cached) {
  cached = global.mongoose = {
    conn: null,
    promise: null,
  }
}

export async function connectDB(): Promise<Mongoose> {
  if (cached!.conn) {
    return cached!.conn
  }

  if (!cached!.promise) {
    const uri = process.env.MONGODB_URI
    if (!uri) {
      throw new Error("Please define the MONGODB_URI environment variable")
    }

    cached!.promise = mongoose.connect(uri, {
      bufferCommands: false,
      dbName: "synergy_hospital",
    })
  }

  cached!.conn = await cached!.promise
  return cached!.conn
}
```

### 0.2. Auth Configuration, API Guard & Middleware (Proxy)

#### File: `lib/auth.ts`

```typescript
import { SignJWT, jwtVerify } from "jose";
import bcrypt from "bcryptjs";
import { cookies } from "next/headers";
import { UserRole } from "@/models/User";

const JWT_SECRET = process.env.NEXTAUTH_SECRET || "synergy_super_secret_fallback_key_2026";
const key = new TextEncoder().encode(JWT_SECRET);

export const COOKIE_NAME = "synergy_admin_session";

export interface SessionPayload {
  userId: string;
  name: string;
  email: string;
  role: UserRole;
  customPermissions: string[];
  isTempPassword?: boolean;
}

export async function hashPassword(plainText: string): Promise<string> {
  const salt = await bcrypt.genSalt(12);
  return bcrypt.hash(plainText, salt);
}

export async function comparePassword(plainText: string, hashed: string): Promise<boolean> {
  return bcrypt.compare(plainText, hashed);
}

export async function signSessionToken(payload: SessionPayload): Promise<string> {
  const cleanPayload = JSON.parse(JSON.stringify(payload));
  return new SignJWT(cleanPayload)
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("7d")
    .sign(key);
}

export async function verifySessionToken(token: string): Promise<SessionPayload | null> {
  try {
    const { payload } = await jwtVerify(token, key, {
      algorithms: ["HS256"],
    });
    return payload as unknown as SessionPayload;
  } catch (err) {
    return null;
  }
}

export async function getSession(): Promise<SessionPayload | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(COOKIE_NAME)?.value;
  if (!token) return null;
  return verifySessionToken(token);
}

export function generateRandomPassword(length = 12): string {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789!@#$%&*";
  let password = "";
  for (let i = 0; i < length; i++) {
    password += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return password;
}

```

#### File: `lib/api-guard.ts`

```typescript
import { NextRequest, NextResponse } from "next/server";
import { getSession, SessionPayload } from "@/lib/auth";
import { hasPermission, PermissionKey } from "@/lib/rbac";
import { connectDB } from "@/lib/mongodb";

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

```

#### File: `proxy.ts`

```typescript
// proxy.ts

import createMiddleware from "next-intl/middleware";
import { routing } from "./i18n/routing";

const proxy = createMiddleware(routing);

export default proxy;

export const config = {
  matcher: "/((?!api|admin|trpc|_next|_vercel|.*\\..*).*)",
};
```

#### File: `app/api/admin/auth/login/route.ts`

```typescript
import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import { User } from "@/models/User";
import { comparePassword, signSessionToken, COOKIE_NAME } from "@/lib/auth";

export async function POST(req: NextRequest) {
  try {
    await connectDB();
    const body = await req.json();
    const { email, password } = body;

    if (!email || !password) {
      return NextResponse.json(
        { error: "Email and password are required." },
        { status: 400 }
      );
    }

    const cleanEmail = email.trim().toLowerCase();
    const user = await User.findOne({ email: cleanEmail });

    if (!user) {
      return NextResponse.json(
        { error: "Invalid email or password." },
        { status: 401 }
      );
    }

    if (!user.isActive) {
      return NextResponse.json(
        { error: "Your account is deactivated. Contact Administrator." },
        { status: 403 }
      );
    }

    if (!user.passwordHash) {
      return NextResponse.json(
        { error: "Account configured for Google OAuth only." },
        { status: 400 }
      );
    }

    const isMatch = await comparePassword(password, user.passwordHash);
    if (!isMatch) {
      return NextResponse.json(
        { error: "Invalid email or password." },
        { status: 401 }
      );
    }

    user.lastLogin = new Date();
    await user.save();

    const sessionPayload = {
      userId: user._id.toString(),
      name: user.name,
      email: user.email,
      role: user.role,
      customPermissions: user.customPermissions || [],
      isTempPassword: user.isTempPassword,
    };

    const token = await signSessionToken(sessionPayload);

    const response = NextResponse.json({
      success: true,
      user: sessionPayload,
      message: "Login successful",
    });

    response.cookies.set(COOKIE_NAME, token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 60 * 60 * 24 * 7, // 7 days
      path: "/",
    });

    return response;
  } catch (err: any) {
    console.error("Login Error:", err);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

```

#### File: `app/api/admin/auth/logout/route.ts`

```typescript
import { NextResponse } from "next/server";
import { COOKIE_NAME } from "@/lib/auth";

export async function POST() {
  const response = NextResponse.json({ success: true, message: "Logged out" });
  response.cookies.set(COOKIE_NAME, "", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: 0,
    path: "/",
  });
  return response;
}

```

#### File: `app/api/admin/auth/me/route.ts`

```typescript
import { NextRequest, NextResponse } from "next/server";
import { getSession, COOKIE_NAME } from "@/lib/auth";
import { connectDB } from "@/lib/mongodb";
import { User } from "@/models/User";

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

```

#### File: `app/api/admin/auth/google/route.ts`

```typescript
import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import { User } from "@/models/User";
import { signSessionToken, COOKIE_NAME } from "@/lib/auth";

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

```

#### File: `app/api/admin/auth/change-password/route.ts`

```typescript
import { NextRequest, NextResponse } from "next/server";
import { withAuth } from "@/lib/api-guard";
import { User } from "@/models/User";
import { hashPassword, comparePassword } from "@/lib/auth";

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

```

### 0.3. Role & Permission Definitions

#### File: `lib/rbac.ts`

```typescript
import { UserRole } from "@/models/User";
import { SessionPayload } from "@/lib/auth";

export const PERMISSIONS = {
  // Submissions
  APPOINTMENTS_VIEW: "appointments:view",
  APPOINTMENTS_STATUS: "appointments:status",
  CALLBACKS_VIEW: "callbacks:view",
  CALLBACKS_STATUS: "callbacks:status",
  CAREERS_VIEW: "careers:view",
  CAREERS_STATUS: "careers:status",

  // Content
  CONTENT_VIEW: "content:view",
  CONTENT_EDIT: "content:edit",

  // SEO
  SEO_VIEW: "seo:view",
  SEO_EDIT: "seo:edit",

  // Media
  MEDIA_VIEW: "media:view",
  MEDIA_UPLOAD: "media:upload",
  MEDIA_DELETE: "media:delete",

  // Admin
  USERS_MANAGE: "users:manage",
  SETTINGS_MANAGE: "settings:manage",
} as const;

export type PermissionKey = typeof PERMISSIONS[keyof typeof PERMISSIONS];

export const ROLE_DEFAULT_PERMISSIONS: Record<UserRole, PermissionKey[]> = {
  super_admin: Object.values(PERMISSIONS),
  reception: [
    PERMISSIONS.APPOINTMENTS_VIEW,
    PERMISSIONS.APPOINTMENTS_STATUS,
    PERMISSIONS.CALLBACKS_VIEW,
    PERMISSIONS.CALLBACKS_STATUS,
    PERMISSIONS.CAREERS_VIEW,
  ],
  content_editor: [
    PERMISSIONS.CONTENT_VIEW,
    PERMISSIONS.CONTENT_EDIT,
    PERMISSIONS.MEDIA_VIEW,
    PERMISSIONS.MEDIA_UPLOAD,
    PERMISSIONS.MEDIA_DELETE,
    PERMISSIONS.SEO_VIEW,
  ],
  seo_specialist: [
    PERMISSIONS.SEO_VIEW,
    PERMISSIONS.SEO_EDIT,
    PERMISSIONS.MEDIA_VIEW,
    PERMISSIONS.CONTENT_VIEW,
  ],
  custom: [],
};

export function hasPermission(
  user: SessionPayload | null,
  requiredPermission: PermissionKey
): boolean {
  if (!user) return false;
  if (user.role === "super_admin") return true;

  const defaultPerms = ROLE_DEFAULT_PERMISSIONS[user.role] || [];
  const customPerms = user.customPermissions || [];
  const allUserPerms = new Set([...defaultPerms, ...customPerms]);

  return allUserPerms.has(requiredPermission);
}

export function canAccessModule(user: SessionPayload | null, moduleKey: string): boolean {
  if (!user) return false;
  if (user.role === "super_admin") return true;

  switch (moduleKey) {
    case "appointments":
      return hasPermission(user, PERMISSIONS.APPOINTMENTS_VIEW);
    case "callbacks":
      return hasPermission(user, PERMISSIONS.CALLBACKS_VIEW);
    case "careers":
      return hasPermission(user, PERMISSIONS.CAREERS_VIEW);
    case "content":
      return hasPermission(user, PERMISSIONS.CONTENT_VIEW);
    case "seo":
      return hasPermission(user, PERMISSIONS.SEO_VIEW);
    case "media":
      return hasPermission(user, PERMISSIONS.MEDIA_VIEW);
    case "users":
      return hasPermission(user, PERMISSIONS.USERS_MANAGE);
    default:
      return false;
  }
}

```

### 0.4. CMS API Routes & Handlers

#### File: `app/api/admin/cms/homepage/route.ts`

```typescript
import { NextRequest, NextResponse } from "next/server";
import { withAuth } from "@/lib/api-guard";
import { PERMISSIONS } from "@/lib/rbac";
import { SEOMetadata } from "@/models/SEOMetadata";
import { TranslationOverride } from "@/models/TranslationOverride";
import { revalidatePath } from "next/cache";
import fs from "fs";
import path from "path";

const MESSAGES_DIR = path.join(process.cwd(), "data", "messages");

function readJsonFile(filename: string): Record<string, any> {
  const filePath = path.join(MESSAGES_DIR, filename);
  if (!fs.existsSync(filePath)) return {};
  const raw = fs.readFileSync(filePath, "utf-8");
  return JSON.parse(raw);
}

function writeJsonFile(filename: string, data: Record<string, any>): void {
  const filePath = path.join(MESSAGES_DIR, filename);
  fs.writeFileSync(filePath, JSON.stringify(data, null, 4), "utf-8");
}

// GET /api/admin/cms/homepage - Load all 10 homepage sections + SEO in one call
export const GET = withAuth(
  async () => {
    try {
      const enFull = readJsonFile("en.json");
      const hiFull = readJsonFile("hi.json");

      // Load SEO records for Homepage ("/")
      const seoEn = await SEOMetadata.findOne({ path: "/", locale: "en" }).lean();
      const seoHi = await SEOMetadata.findOne({ path: "/", locale: "hi" }).lean();

      return NextResponse.json({
        seo: {
          en: seoEn || {
            title: "Synergy Super Speciality Hospital - Best Cancer Treatment in Gorakhpur",
            description:
              "Synergy Super Speciality Hospital is Gorakhpur's leading cancer hospital offering advanced, affordable cancer care with a compassionate touch.",
            keywords: [
              "Synergy Hospital Gorakhpur",
              "Cancer hospital Gorakhpur",
              "Best cancer treatment UP",
              "Affordable cancer care",
              "Oncology specialist Gorakhpur",
            ],
            ogImage: "/og-image-home.jpg",
            canonicalUrl: "https://synergycancer.com/",
          },
          hi: seoHi || {
            title: "सिनर्जी सुपर स्पेशलिटी अस्पताल - गोरखपुर में सर्वश्रेष्ठ कैंसर उपचार",
            description:
              "सिनर्जी सुपर स्पेशलिटी अस्पताल गोरखपुर का अग्रणी कैंसर अस्पताल है जो उन्नत और सस्ती कैंसर देखभाल प्रदान करता है।",
            keywords: [
              "सिनर्जी अस्पताल गोरखपुर",
              "कैंसर अस्पताल गोरखपुर",
              "कैंसर का सबसे अच्छा इलाज",
            ],
            ogImage: "/og-image-home.jpg",
            canonicalUrl: "https://synergycancer.com/hi",
          },
        },
        sections: {
          homepage: {
            en: enFull.homepage || {},
            hi: hiFull.homepage || {},
          },
          hospitalHighlights: {
            en: enFull.hospitalHighlights || {},
            hi: hiFull.hospitalHighlights || {},
          },
          ayushmaanBharat: {
            en: enFull.ayushmaanBharat || {},
            hi: hiFull.ayushmaanBharat || {},
          },
          leadershipData: {
            en: enFull.leadershipData || {},
            hi: hiFull.leadershipData || {},
          },
          insurancePartners: {
            en: enFull.insurancePartners || {},
            hi: hiFull.insurancePartners || {},
          },
          faqs: {
            en: enFull.faqs || {},
            hi: hiFull.faqs || {},
          },
        },
      });
    } catch (err: any) {
      console.error("Error loading homepage CMS data:", err);
      return NextResponse.json(
        { error: "Failed to load homepage CMS data: " + err.message },
        { status: 500 }
      );
    }
  },
  { requiredPermission: PERMISSIONS.CONTENT_VIEW }
);

// POST /api/admin/cms/homepage - Atomic batch update for Homepage SEO + all sections
export const POST = withAuth(
  async (req, { user }) => {
    try {
      const body = await req.json();
      const { seo, sections } = body;

      const enFull = readJsonFile("en.json");
      const hiFull = readJsonFile("hi.json");

      // 1. Update SEO if provided
      if (seo) {
        if (seo.en) {
          await SEOMetadata.findOneAndUpdate(
            { path: "/", locale: "en" },
            {
              path: "/",
              locale: "en",
              title: seo.en.title || "",
              description: seo.en.description || "",
              keywords: Array.isArray(seo.en.keywords)
                ? seo.en.keywords
                : String(seo.en.keywords || "")
                    .split(",")
                    .map((k: string) => k.trim())
                    .filter(Boolean),
              ogImage: seo.en.ogImage || "",
              canonicalUrl: seo.en.canonicalUrl || "",
              updatedBy: user.name,
            },
            { upsert: true, new: true, setDefaultsOnInsert: true }
          );
        }

        if (seo.hi) {
          await SEOMetadata.findOneAndUpdate(
            { path: "/", locale: "hi" },
            {
              path: "/",
              locale: "hi",
              title: seo.hi.title || "",
              description: seo.hi.description || "",
              keywords: Array.isArray(seo.hi.keywords)
                ? seo.hi.keywords
                : String(seo.hi.keywords || "")
                    .split(",")
                    .map((k: string) => k.trim())
                    .filter(Boolean),
              ogImage: seo.hi.ogImage || "",
              canonicalUrl: seo.hi.canonicalUrl || "",
              updatedBy: user.name,
            },
            { upsert: true, new: true, setDefaultsOnInsert: true }
          );
        }
      }

      // 2. Update all Section Namespaces in en.json and hi.json + MongoDB Backup
      if (sections && typeof sections === "object") {
        for (const [namespace, data] of Object.entries(sections as Record<string, any>)) {
          if (data.en !== undefined) {
            enFull[namespace] = data.en;
            await TranslationOverride.findOneAndUpdate(
              { namespace, locale: "en" },
              {
                namespace,
                locale: "en",
                data: data.en,
                updatedBy: user.name,
              },
              { upsert: true, new: true, setDefaultsOnInsert: true }
            );
          }

          if (data.hi !== undefined) {
            hiFull[namespace] = data.hi;
            await TranslationOverride.findOneAndUpdate(
              { namespace, locale: "hi" },
              {
                namespace,
                locale: "hi",
                data: data.hi,
                updatedBy: user.name,
              },
              { upsert: true, new: true, setDefaultsOnInsert: true }
            );
          }
        }

        writeJsonFile("en.json", enFull);
        writeJsonFile("hi.json", hiFull);
      }

      // 3. Instant Next.js cache revalidation for live website
      try {
        revalidatePath("/", "layout");
        revalidatePath("/en", "layout");
        revalidatePath("/hi", "layout");
      } catch (e) {
        // Ignored in non-production environments
      }

      return NextResponse.json({
        success: true,
        message: "Homepage content, sections, and SEO updated and live site revalidated successfully!",
      });
    } catch (err: any) {
      console.error("Error saving homepage CMS data:", err);
      return NextResponse.json(
        { error: "Failed to save homepage CMS data: " + err.message },
        { status: 500 }
      );
    }
  },
  { requiredPermission: PERMISSIONS.CONTENT_EDIT }
);

```

#### File: `app/api/admin/content/route.ts`

```typescript
import { NextRequest, NextResponse } from "next/server";
import { withAuth } from "@/lib/api-guard";
import { PageContent } from "@/models/PageContent";
import { PERMISSIONS } from "@/lib/rbac";
import { revalidatePath } from "next/cache";

// GET /api/admin/content
export const GET = withAuth(
  async (req) => {
    const { searchParams } = new URL(req.url);
    const pageKey = searchParams.get("pageKey");
    const sectionKey = searchParams.get("sectionKey");
    const locale = searchParams.get("locale");

    const query: any = {};
    if (pageKey) query.pageKey = pageKey;
    if (sectionKey) query.sectionKey = sectionKey;
    if (locale && locale !== "all") query.locale = locale;

    const blocks = await PageContent.find(query)
      .sort({ pageKey: 1, sectionKey: 1, locale: 1 })
      .lean();

    return NextResponse.json({ blocks });
  },
  { requiredPermission: PERMISSIONS.CONTENT_VIEW }
);

// POST /api/admin/content - Upsert bilingual section content
export const POST = withAuth(
  async (req, { user }) => {
    const body = await req.json();
    const { pageKey, sectionKey, locale = "en", content } = body;

    if (!pageKey || !sectionKey || !content) {
      return NextResponse.json(
        { error: "pageKey, sectionKey, and content are required." },
        { status: 400 }
      );
    }

    const block = await PageContent.findOneAndUpdate(
      { pageKey, sectionKey, locale },
      {
        pageKey,
        sectionKey,
        locale,
        content,
        updatedBy: user.name,
      },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    );

    // Revalidate relevant public pages
    try {
      revalidatePath(`/${locale}`);
      revalidatePath(`/${locale}/${pageKey}`);
      revalidatePath(`/${pageKey}`);
    } catch (e) {
      // Ignored
    }

    return NextResponse.json({
      success: true,
      block,
      message: "Content saved and page revalidated",
    });
  },
  { requiredPermission: PERMISSIONS.CONTENT_EDIT }
);

```

#### File: `app/api/admin/translations/route.ts`

```typescript
import { NextRequest, NextResponse } from "next/server";
import { withAuth } from "@/lib/api-guard";
import { PERMISSIONS } from "@/lib/rbac";
import fs from "fs";
import path from "path";
import { revalidatePath } from "next/cache";
import { TranslationOverride } from "@/models/TranslationOverride";

const MESSAGES_DIR = path.join(process.cwd(), "data", "messages");

function readJsonFile(filename: string): Record<string, any> {
  const filePath = path.join(MESSAGES_DIR, filename);
  const raw = fs.readFileSync(filePath, "utf-8");
  return JSON.parse(raw);
}

function writeJsonFile(filename: string, data: Record<string, any>): void {
  const filePath = path.join(MESSAGES_DIR, filename);
  fs.writeFileSync(filePath, JSON.stringify(data, null, 4), "utf-8");
}

// GET /api/admin/translations
export const GET = withAuth(
  async (req) => {
    const { searchParams } = new URL(req.url);
    const namespace = searchParams.get("namespace");

    try {
      const enFull = readJsonFile("en.json");
      const hiFull = readJsonFile("hi.json");

      // If no specific namespace requested, return list of available sections
      if (!namespace) {
        const sections = Object.keys(enFull).map((key) => {
          const isObj = typeof enFull[key] === "object" && enFull[key] !== null;
          const subkeysCount = isObj ? Object.keys(enFull[key]).length : 1;
          const hasHindi = Boolean(hiFull[key]);
          return {
            key,
            subkeysCount,
            hasHindi,
          };
        });

        return NextResponse.json({ sections });
      }

      // If namespace requested, return that section's English and Hindi contents
      const enData = enFull[namespace] ?? {};
      const hiData = hiFull[namespace] ?? {};

      return NextResponse.json({
        namespace,
        en: enData,
        hi: hiData,
      });
    } catch (err: any) {
      console.error("Read translations error:", err);
      return NextResponse.json(
        { error: "Failed to read translation files: " + err.message },
        { status: 500 }
      );
    }
  },
  { requiredPermission: PERMISSIONS.CONTENT_VIEW }
);

// POST /api/admin/translations - Update specific namespace
export const POST = withAuth(
  async (req, { user }) => {
    try {
      const body = await req.json();
      const { namespace, enData, hiData } = body;

      if (!namespace) {
        return NextResponse.json(
          { error: "Namespace is required." },
          { status: 400 }
        );
      }

      const enFull = readJsonFile("en.json");
      const hiFull = readJsonFile("hi.json");

      if (enData !== undefined) {
        enFull[namespace] = enData;
        writeJsonFile("en.json", enFull);

        // Backup to MongoDB
        await TranslationOverride.findOneAndUpdate(
          { namespace, locale: "en" },
          {
            namespace,
            locale: "en",
            data: enData,
            updatedBy: user.name,
          },
          { upsert: true, new: true, setDefaultsOnInsert: true }
        );
      }

      if (hiData !== undefined) {
        hiFull[namespace] = hiData;
        writeJsonFile("hi.json", hiFull);

        // Backup to MongoDB
        await TranslationOverride.findOneAndUpdate(
          { namespace, locale: "hi" },
          {
            namespace,
            locale: "hi",
            data: hiData,
            updatedBy: user.name,
          },
          { upsert: true, new: true, setDefaultsOnInsert: true }
        );
      }

      // Revalidate all pages layout
      try {
        revalidatePath("/", "layout");
        revalidatePath("/en", "layout");
        revalidatePath("/hi", "layout");
      } catch (e) {
        // Ignored
      }

      return NextResponse.json({
        success: true,
        message: `Content for '${namespace}' saved to disk & MongoDB, and live site revalidated successfully!`,
      });
    } catch (err: any) {
      console.error("Write translations error:", err);
      return NextResponse.json(
        { error: "Failed to save translation: " + err.message },
        { status: 500 }
      );
    }
  },
  { requiredPermission: PERMISSIONS.CONTENT_EDIT }
);

```

#### File: `app/api/admin/media/route.ts`

```typescript
import { NextRequest, NextResponse } from "next/server";
import { withAuth } from "@/lib/api-guard";
import { MediaAsset } from "@/models/MediaAsset";
import { imagekit } from "@/lib/imagekit";
import { PERMISSIONS } from "@/lib/rbac";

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


```

#### File: `app/api/admin/media/auth/route.ts`

```typescript
import { NextResponse } from "next/server";
import { withAuth } from "@/lib/api-guard";
import { imagekit } from "@/lib/imagekit";
import { PERMISSIONS } from "@/lib/rbac";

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

```

#### File: `app/api/admin/media/[id]/route.ts`

```typescript
import { NextRequest, NextResponse } from "next/server";
import { withAuth } from "@/lib/api-guard";
import { MediaAsset } from "@/models/MediaAsset";
import { imagekit } from "@/lib/imagekit";
import { PERMISSIONS } from "@/lib/rbac";

// PATCH /api/admin/media/[id]
export const PATCH = withAuth(
  async (req, { params }) => {
    const { id } = params;
    const body = await req.json();

    const updated = await MediaAsset.findByIdAndUpdate(
      id,
      { $set: body },
      { new: true }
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

```

#### File: `app/api/admin/seo/route.ts`

```typescript
import { NextRequest, NextResponse } from "next/server";
import { withAuth } from "@/lib/api-guard";
import { SEOMetadata } from "@/models/SEOMetadata";
import { PERMISSIONS } from "@/lib/rbac";
import { revalidatePath } from "next/cache";

// GET /api/admin/seo
export const GET = withAuth(
  async (req) => {
    const { searchParams } = new URL(req.url);
    const locale = searchParams.get("locale");
    const search = searchParams.get("search");

    const query: any = {};
    if (locale && locale !== "all") query.locale = locale;
    if (search) {
      query.$or = [
        { path: { $regex: search, $options: "i" } },
        { title: { $regex: search, $options: "i" } },
        { description: { $regex: search, $options: "i" } },
        { keywords: { $in: [new RegExp(search, "i")] } },
      ];
    }

    const records = await SEOMetadata.find(query)
      .sort({ updatedAt: -1 })
      .lean();

    const stats = {
      total: await SEOMetadata.countDocuments(),
      en: await SEOMetadata.countDocuments({ locale: "en" }),
      hi: await SEOMetadata.countDocuments({ locale: "hi" }),
    };

    return NextResponse.json({ records, stats });
  },
  { requiredPermission: PERMISSIONS.SEO_VIEW }
);

// POST /api/admin/seo - Upsert SEO metadata
export const POST = withAuth(
  async (req, { user }) => {
    const body = await req.json();
    const {
      path,
      locale = "en",
      title,
      description,
      keywords = [],
      ogImage = "",
      canonicalUrl = "",
      structuredData = "",
    } = body;

    if (!path || !title || !description) {
      return NextResponse.json(
        { error: "Page path, title, and description are required." },
        { status: 400 }
      );
    }

    const normalizedPath = path.startsWith("/") ? path : `/${path}`;

    const record = await SEOMetadata.findOneAndUpdate(
      { path: normalizedPath, locale },
      {
        path: normalizedPath,
        locale,
        title: title.trim(),
        description: description.trim(),
        keywords: Array.isArray(keywords)
          ? keywords
          : String(keywords)
              .split(",")
              .map((k) => k.trim())
              .filter(Boolean),
        ogImage,
        canonicalUrl,
        structuredData,
        updatedBy: user.name,
      },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    );

    // Revalidate public page cache
    try {
      revalidatePath(`/${locale}${normalizedPath}`);
      revalidatePath(normalizedPath);
    } catch (e) {
      // Ignored
    }

    return NextResponse.json({
      success: true,
      record,
      message: "SEO metadata saved and page revalidated",
    });
  },
  { requiredPermission: PERMISSIONS.SEO_EDIT }
);

```

#### File: `app/api/admin/seo/[id]/route.ts`

```typescript
import { NextRequest, NextResponse } from "next/server";
import { withAuth } from "@/lib/api-guard";
import { SEOMetadata } from "@/models/SEOMetadata";
import { PERMISSIONS } from "@/lib/rbac";

// DELETE /api/admin/seo/[id]
export const DELETE = withAuth(
  async (req, { params }) => {
    const { id } = params;
    const deleted = await SEOMetadata.findByIdAndDelete(id);

    if (!deleted) {
      return NextResponse.json({ error: "SEO record not found" }, { status: 404 });
    }

    return NextResponse.json({ success: true, message: "SEO record deleted" });
  },
  { requiredPermission: PERMISSIONS.SEO_EDIT }
);

```

#### File: `app/api/admin/testimonials/route.ts`

```typescript
import { NextRequest, NextResponse } from "next/server";
import { withAuth } from "@/lib/api-guard";
import { PERMISSIONS } from "@/lib/rbac";
import { connectDB } from "@/lib/mongodb";
import { Testimonial } from "@/models/Testimonial";
import { revalidatePath } from "next/cache";

const DEFAULT_TESTIMONIALS = [
  {
    type: "written",
    patientNameEn: "Mohammad Waris Ali",
    patientNameHi: "मोहम्मद वारिस अली",
    storyEn: "I was diagnosed with advanced stage gastrointestinal cancer. The surgical team at Synergy performed a successful complex surgery and guided our family with utmost patience and empathy.",
    storyHi: "मुझे उन्नत चरण के गैस्ट्रोइंटेस्टाइनल कैंसर का पता चला था। सिनर्जी की सर्जिकल टीम ने सफल सर्जरी की और हमारे परिवार को बहुत धैर्य और संवेदनशीलता के साथ मार्गदर्शन दिया।",
    image: "/patients/anita.jpeg",
    rating: 5,
    treatmentEn: "Gastrointestinal Onco-Surgery",
    treatmentHi: "गैस्ट्रोइंटेस्टाइनल ऑनको-सर्जरी",
    locationEn: "Gorakhpur",
    locationHi: "गोरखपुर",
    order: 1,
    isFeatured: true,
    isActive: true,
  },
  {
    type: "video",
    patientNameEn: "Mrs. Saroj Devi",
    patientNameHi: "श्रीमती सरोज देवी",
    videoTitleEn: "Saroj Devi's Triumphant Recovery from Breast Cancer",
    videoTitleHi: "स्तन कैंसर से श्रीमती सरोज देवी का सफल उपचार",
    image: "/patients/mrs-saroj-devi.png",
    videoUrl: "/videos/testimonials/mrs-saroj-devi.mp4",
    rating: 5,
    treatmentEn: "Breast Cancer Care & Radiotherapy",
    treatmentHi: "स्तन कैंसर उपचार एवं रेडियोथेरेपी",
    locationEn: "Deoria",
    locationHi: "देवरिया",
    order: 2,
    isFeatured: true,
    isActive: true,
  },
  {
    type: "written",
    patientNameEn: "Parmatma Mishra",
    patientNameHi: "परमात्मा मिश्रा",
    storyEn: "Under Ayushman Bharat, I received completely cashless and world-class radiation therapy. The doctors and nursing staff treated me like family.",
    storyHi: "आयुष्मान भारत के तहत मुझे पूरी तरह से कैशलेस और विश्वस्तरीय रेडिएशन थेरेपी मिली। डॉक्टरों और नर्सिंग स्टाफ ने मुझे अपने परिवार की तरह माना।",
    image: "/patients/suresh.jpeg",
    rating: 5,
    treatmentEn: "Cashless Radiation Therapy (PM-JAY)",
    treatmentHi: "कैशलेस रेडिएशन थेरेपी (पीएम-जय)",
    locationEn: "Kushinagar",
    locationHi: "कुशीनगर",
    order: 3,
    isFeatured: true,
    isActive: true,
  },
  {
    type: "video",
    patientNameEn: "Mr. Mahaveeram",
    patientNameHi: "श्री महावीराम",
    videoTitleEn: "Overcoming Head & Neck Cancer: Mahaveeram's Story",
    videoTitleHi: "सिर और गर्दन के कैंसर पर विजय: महावीराम की कहानी",
    image: "/patients/mahaveeram.png",
    videoUrl: "/videos/testimonials/mahaveeram.mp4",
    rating: 5,
    treatmentEn: "Head & Neck Surgical Oncology",
    treatmentHi: "सिर एवं गर्दन की सर्जिकल ऑन्कोलॉजी",
    locationEn: "Maharajganj",
    locationHi: "महराजगंज",
    order: 4,
    isFeatured: true,
    isActive: true,
  },
  {
    type: "video",
    patientNameEn: "Mrs. Neetu",
    patientNameHi: "श्रीमती नीतू",
    videoTitleEn: "Daycare Chemotherapy Experience: Neetu's Healing Journey",
    videoTitleHi: "डेकेयर कीमोथेरेपी का सुखद अनुभव: नीतू का स्वास्थ्य लाभ",
    image: "/patients/mrs-neetu.png",
    videoUrl: "/videos/testimonials/mrs-neetu.mp4",
    rating: 5,
    treatmentEn: "Medical Oncology & Chemotherapy",
    treatmentHi: "मेडिकल ऑन्कोलॉजी एवं कीमोथेरेपी",
    locationEn: "Gorakhpur",
    locationHi: "गोरखपुर",
    order: 5,
    isFeatured: true,
    isActive: true,
  },
  {
    type: "written",
    patientNameEn: "Sohan Paswan",
    patientNameHi: "सोहन पासवान",
    storyEn: "The clean environment, prompt diagnostic tests, and transparent counseling made all the difference in my cancer journey. Highly recommend Synergy Hospital.",
    storyHi: "अस्पताल की स्वच्छता, शीघ्र जांच और पारदर्शी परामर्श ने मेरी कैंसर उपचार यात्रा को बहुत आसान बना दिया। सिनर्जी अस्पताल वास्तव में पूर्वांचल के लिए वरदान है।",
    image: "/patients/suresh.jpeg",
    rating: 5,
    treatmentEn: "Oncology Diagnostics & Supportive Care",
    treatmentHi: "ऑन्कोलॉजी डायग्नोस्टिक्स एवं सहायक देखभाल",
    locationEn: "Basti",
    locationHi: "बस्ती",
    order: 6,
    isFeatured: true,
    isActive: true,
  },
];

// GET /api/admin/testimonials - List all testimonials
export const GET = withAuth(
  async () => {
    try {
      await connectDB();
      let list = await Testimonial.find().sort({ order: 1, createdAt: -1 }).lean();

      // Seed if empty
      if (!list || list.length === 0) {
        await Testimonial.insertMany(DEFAULT_TESTIMONIALS);
        list = await Testimonial.find().sort({ order: 1, createdAt: -1 }).lean();
      }

      return NextResponse.json({ testimonials: list });
    } catch (err: any) {
      console.error("Error fetching testimonials:", err);
      return NextResponse.json({ error: err.message || "Failed to fetch testimonials" }, { status: 500 });
    }
  },
  { requiredPermission: PERMISSIONS.CONTENT_VIEW }
);

// POST /api/admin/testimonials - Create or update a testimonial
export const POST = withAuth(
  async (req: NextRequest, { user }) => {
    try {
      await connectDB();
      const body = await req.json();
      const { _id, ...rest } = body;

      if (!rest.patientNameEn || !rest.patientNameHi || !rest.image) {
        return NextResponse.json(
          { error: "Patient name (English & Hindi) and media image are required." },
          { status: 400 }
        );
      }

      let savedTestimonial;
      if (_id) {
        savedTestimonial = await Testimonial.findByIdAndUpdate(
          _id,
          { ...rest, updatedBy: user.name },
          { new: true, runValidators: true }
        );
      } else {
        savedTestimonial = await Testimonial.create({
          ...rest,
          createdBy: user.name,
          updatedBy: user.name,
        });
      }

      revalidatePath("/");
      return NextResponse.json({ success: true, testimonial: savedTestimonial });
    } catch (err: any) {
      console.error("Error saving testimonial:", err);
      return NextResponse.json({ error: err.message || "Failed to save testimonial" }, { status: 500 });
    }
  },
  { requiredPermission: PERMISSIONS.CONTENT_EDIT }
);

// DELETE /api/admin/testimonials - Delete a testimonial
export const DELETE = withAuth(
  async (req: NextRequest) => {
    try {
      await connectDB();
      const { searchParams } = new URL(req.url);
      const id = searchParams.get("id");

      if (!id) {
        return NextResponse.json({ error: "Testimonial ID is required" }, { status: 400 });
      }

      await Testimonial.findByIdAndDelete(id);
      revalidatePath("/");
      return NextResponse.json({ success: true });
    } catch (err: any) {
      return NextResponse.json({ error: err.message || "Failed to delete testimonial" }, { status: 500 });
    }
  },
  { requiredPermission: PERMISSIONS.CONTENT_EDIT }
);

```

#### File: `app/api/admin/leadership/route.ts`

```typescript
import { NextRequest, NextResponse } from "next/server";
import { withAuth } from "@/lib/api-guard";
import { PERMISSIONS } from "@/lib/rbac";
import { connectDB } from "@/lib/mongodb";
import { Leader } from "@/models/Leader";
import { revalidatePath } from "next/cache";
import fs from "fs";
import path from "path";

const MESSAGES_DIR = path.join(process.cwd(), "data", "messages");

function readJsonFile(filename: string): Record<string, any> {
  const filePath = path.join(MESSAGES_DIR, filename);
  if (!fs.existsSync(filePath)) return {};
  try {
    return JSON.parse(fs.readFileSync(filePath, "utf-8"));
  } catch {
    return {};
  }
}

function writeJsonFile(filename: string, data: Record<string, any>): void {
  const filePath = path.join(MESSAGES_DIR, filename);
  fs.writeFileSync(filePath, JSON.stringify(data, null, 4), "utf-8");
}

const DEFAULT_LEADERS = [
  {
    slug: "Dr-Alok-Tiwari",
    nameEn: "Dr. Alok Tiwari",
    nameHi: "डॉ. आलोक तिवारी",
    roleEn: "Managing Director & Senior Surgical Oncologist",
    roleHi: "प्रबंध निदेशक एवं वरिष्ठ सर्जिकल ऑन्कोलॉजिस्ट",
    qualificationEn: "Chief Surgical Oncologist, MBBS (Gold Medalist), MS (Gen Surgery) KGMU Lucknow, DNB, Dip MAS, daVinciXi Certified Robotic Onco Surgeon, Surgical Oncology, ESSO (Breast Oncoplasty), FMAS, FALS (Colorectal)",
    qualificationHi: "चीफ सर्जिकल ऑन्कोलॉजिस्ट, एमबीबीएस (स्वर्ण पदक विजेता), एमएस (जनरल सर्जरी) केजीएमयू लखनऊ, डीएनबी, डिप एमएएस, दाविंची एक्सआई प्रमाणित रोबोटिक ऑन्को सर्जन, सर्जिकल ऑन्कोलॉजी, ईएसएसओ (ब्रेस्ट ऑन्कोप्लास्टी), एफएमएएस, एफएएलएस (कोलोरेक्टल)",
    shortBioEn: "MBBS (Gold Medalist), MS (Gen Surgery), KGMU Lucknow, DNB Superspeciality (Surgical Oncology), ESSO (Breast Oncoplasty), FMAS, FALS (Colorectal), Dip MAS, daVinciXi Certified Robotic Onco Surgeon",
    shortBioHi: "एमबीबीएस (गोल्ड मेडलिस्ट), एमएस (जनरल सर्जरी), केजीएमयू लखनऊ, डीएनबी सुपरस्पेशलिटी (सर्जिकल ऑन्कोलॉजी), ईएसएसओ (ब्रेस्ट ऑन्कोप्लास्टी), एफएमएएस, एफएएलएस (कोलोरेक्टल), डिप एमएएस, डा विंचीएक्सआई प्रमाणित रोबोटिक ऑन्को सर्जन",
    image: "/leaders/doc-alok-tiwari-card.webp",
    fullImage: "/leaders/doc-alok-tiwari.webp",
    greetingEn: "Welcome to Synergy Super Speciality Hospital & Cancer Institute.",
    greetingHi: "सिनर्जी सुपर स्पेशलिटी अस्पताल और कैंसर संस्थान में आपका स्वागत है।",
    messageEn: [
      "Healthcare is not merely about treating diseases—it is about restoring hope, protecting dignity, and transforming lives. Every patient who walks through our doors entrusts us with something invaluable: their faith. At Synergy, we consider that trust our greatest responsibility.",
      "When we established Synergy in 2023, our vision extended far beyond building another hospital. We envisioned creating a centre of excellence where advanced technology, clinical expertise, ethical medical practice, and compassionate care work together to provide the best possible outcomes for every patient. Today, that vision continues to guide every decision we make.",
      "As a Surgical Oncologist, I have witnessed the emotional, physical, and financial challenges that cancer brings to patients and their families. These experiences strengthened my belief that no patient should lose hope because of cancer, and no family should be denied quality treatment because of financial limitations.",
      "At Synergy, we have built an integrated ecosystem of care that combines Surgical Oncology, Medical Oncology, Radiation Oncology, Pediatric Oncology, Critical Care, Trauma Services, and multiple super-specialty departments under one roof. Our multidisciplinary approach ensures that every patient receives personalized, evidence-based treatment supported by the latest medical technology and internationally accepted clinical protocols.",
      "Our aspiration goes beyond the walls of our hospital. We are committed to making quality healthcare accessible across Eastern Uttar Pradesh, Western Bihar, and Southern Nepal through our expanding network of peripheral centres, community outreach programs, cancer awareness initiatives, early detection services, and preventive healthcare campaigns. We firmly believe that early diagnosis, timely intervention, and patient education can save thousands of lives."
    ],
    messageHi: [
      "स्वास्थ्य सेवा केवल बीमारियों के इलाज के बारे में नहीं है—यह आशा को पुनर्स्थापित करने, गरिमा की रक्षा करने और जीवन को बदलने के बारे में है। हमारे दरवाजों से प्रवेश करने वाला प्रत्येक मरीज हमें एक अमूल्य चीज सौंपता है: उनका विश्वास। सिनर्जी में, हम उस विश्वास को अपनी सबसे बड़ी जिम्मेदारी मानते हैं।",
      "जब हमने 2023 में सिनर्जी की स्थापना की, तो हमारा दृष्टिकोण केवल एक और अस्पताल बनाने से कहीं आगे था। हमने एक ऐसा उत्कृष्टता केंद्र बनाने की कल्पना की थी जहां उन्नत तकनीक, नैदानिक ​​विशेषज्ञता, नैतिक चिकित्सा पद्धति और करुणामय देखभाल मिलकर प्रत्येक मरीज के लिए सर्वोत्तम संभव परिणाम प्रदान करें। आज भी वह दृष्टिकोण हमारे हर निर्णय का मार्गदर्शन करता है।",
      "एक सर्जिकल ऑन्कोलॉजिस्ट के रूप में, मैंने उन भावनात्मक, शारीरिक और वित्तीय चुनौतियों को देखा है जो कैंसर रोगियों और उनके परिवारों के सामने लाता है। इन अनुभवों ने मेरे इस विश्वास को मजबूत किया कि कैंसर के कारण किसी भी मरीज को आशा नहीं खोनी चाहिए, और वित्तीय सीमाओं के कारण किसी भी परिवार को गुणवत्तापूर्ण उपचार से वंचित नहीं किया जाना चाहिए।",
      "सिनर्जी में, हमने देखभाल का एक एकीकृत पारिस्थितिकी तंत्र बनाया है जो एक ही छत के नीचे सर्जिकल ऑन्कोलॉजी, मेडिकल ऑन्कोलॉजी, रेडिएशन ऑन्कोलॉजी, बाल रोग ऑन्कोलॉजी, क्रिटिकल केयर, ट्रॉमा सेवाओं और कई सुपर-स्पेशियलिटी विभागों को जोड़ता है। हमारा बहु-विषयक दृष्टिकोण यह सुनिश्चित करता है कि प्रत्येक मरीज को नवीनतम चिकित्सा तकनीक और अंतरराष्ट्रीय स्तर पर स्वीकृत क्लिनिकल प्रोटोकॉल द्वारा समर्थित व्यक्तिगत, साक्ष्य-आधारित उपचार प्राप्त हो।",
      "हमारी आकांक्षा हमारे अस्पताल की दीवारों से परे है। हम अपने बढ़ते पेरिफेरल केंद्रों, सामुदायिक आउटरीच कार्यक्रमों, कैंसर जागरूकता पहलों, शीघ्र पहचान सेवाओं और निवारक स्वास्थ्य देखभाल अभियानों के माध्यम से पूर्वी उत्तर प्रदेश, पश्चिमी बिहार और दक्षिणी नेपाल में गुणवत्तापूर्ण स्वास्थ्य सेवा को सुलभ बनाने के लिए प्रतिबद्ध हैं। हमारा दृढ़ विश्वास है कि शीघ्र निदान, समय पर हस्तक्षेप और रोगी शिक्षा से हजारों जीवन बचाए जा सकते हैं।"
    ],
    visionTitleEn: "My Dream",
    visionTitleHi: "मेरा सपना",
    visionTextEn: "To build a future where no family in Purvanchal, Western Bihar, or Southern Nepal loses a loved one because cancer was diagnosed too late, quality treatment was inaccessible, or financial hardship became a barrier to care.",
    visionTextHi: "एक ऐसा भविष्य बनाना जहां पूर्वांचल, पश्चिमी बिहार या दक्षिणी नेपाल में कोई भी परिवार अपने प्रियजन को इसलिए न खोए क्योंकि कैंसर का निदान बहुत देर से हुआ था, गुणवत्तापूर्ण उपचार दुर्गम था, या वित्तीय कठिनाई देखभाल में बाधा बन गई थी।",
    commitmentEn: [
      "This mission inspires every member of the Synergy family to work with compassion, integrity, innovation, and excellence every single day.",
      "The journey of healthcare never stands still. We will continue investing in advanced technologies, robotic surgery, radiation oncology, academic excellence, research, digital healthcare, and highly skilled professionals so that our patients receive treatment comparable to the finest healthcare institutions in the country.",
      "On behalf of our entire team, I sincerely thank every patient, family member, healthcare professional, and well-wisher for placing their trust in Synergy. Your confidence motivates us to continuously raise the standards of healthcare and pursue excellence without compromise.",
      "Together, let us build a healthier future—where hope triumphs over fear, compassion overcomes suffering, and quality healthcare reaches every individual who needs it."
    ],
    commitmentHi: [
      "यह मिशन सिनर्जी परिवार के प्रत्येक सदस्य को हर दिन करुणा, अखंडता, नवाचार और उत्कृष्टता के साथ काम करने के लिए प्रेरित करता है।",
      "स्वास्थ्य सेवा की यात्रा कभी स्थिर नहीं रहती। हम उन्नत तकनीकों, रोबोटिक सर्जरी, रेडिएशन ऑन्कोलॉजी, शैक्षणिक उत्कृष्टता, अनुसंधान, डिजिटल स्वास्थ्य सेवा और अत्यधिक कुशल पेशेवरों में निवेश करना जारी रखेंगे ताकि हमारे मरीजों को देश के बेहतरीन स्वास्थ्य संस्थानों के बराबर उपचार मिल सके।",
      "हमारी पूरी टीम की ओर से, मैं सिनर्जी में अपना विश्वास रखने के लिए प्रत्येक मरीज, परिवार के सदस्य, स्वास्थ्य सेवा पेशेवर और शुभचिंतक का दिल से आभार व्यक्त करता हूं। आपका विश्वास हमें स्वास्थ्य सेवा के मानकों को लगातार बढ़ाने और बिना किसी समझौते के उत्कृष्टता हासिल करने के लिए प्रेरित करता है।",
      "आइए, मिलकर एक स्वस्थ भविष्य का निर्माण करें—जहां आशा भय पर विजय प्राप्त करे, करुणा पीड़ा पर विजय प्राप्त करे, और गुणवत्तापूर्ण स्वास्थ्य सेवा हर उस व्यक्ति तक पहुंचे जिसे इसकी आवश्यकता है।"
    ],
    closingEn: "With warm regards,",
    closingHi: "सस्नेह अभिवादन सहित,",
    organizationEn: "Synergy Super Speciality Hospital & Cancer Institute",
    organizationHi: "सिनर्जी सुपर स्पेशलिटी अस्पताल और कैंसर संस्थान",
    order: 1,
    isActive: true,
  },
  {
    slug: "Dr-Saurabh-Mishra",
    nameEn: "Dr. Saurabh Mishra",
    nameHi: "डॉ. सौरभ मिश्रा",
    roleEn: "Medical Director & CEO | Senior Medical Oncologist",
    roleHi: "चिकित्सा निदेशक एवं सीईओ | वरिष्ठ मेडिकल ऑन्कोलॉजिस्ट",
    qualificationEn: "Medical Oncologist & Haemat Oncologist, Director Synergy Super Speciality Hospital & Cancer Institute, MBBS (KGMU), MD (Internal Medicine), ECMO, DNB",
    qualificationHi: "मेडिकल ऑन्कोलॉजिस्ट एवं हेमेटो ऑन्कोलॉजिस्ट, निदेशक सिनर्जी सुपर स्पेशलिटी अस्पताल और कैंसर संस्थान, एमबीबीएस (केजीएमयू), एमडी (इंटरनल मेडिसिन), ईसीएमओ, डीएनबी",
    shortBioEn: "Director – Synergy Superspeciality Hospital and Cancer Institute. M.B.B.S. (KGMU), M.D. (Internal Medicine), ECMO, D.N.B. Superspeciality (Medical Oncology).",
    shortBioHi: "निदेशक – सिनर्जी सुपरस्पेशलिटी हॉस्पिटल और कैंसर इंस्टिट्यूट। एम.बी.बी.एस. (केजीएमयू), एम.डी. (इंटरनल मेडिसिन), ईसीएमओ, ड.एन.बी. सुपरस्पेशलिटी (मेडिकल ऑन्कोलॉजी)।",
    image: "/leaders/doc-saurabh-mishra-card.webp",
    fullImage: "/leaders/doc-saurabh-mishra.webp",
    greetingEn: "Welcome to Synergy Super Speciality Hospital & Cancer Institute.",
    greetingHi: "सिनर्जी सुपर स्पेशलिटी अस्पताल और कैंसर संस्थान में आपका स्वागत है।",
    messageEn: [
      "Healthcare is not only about curing illnesses—it is about delivering care with compassion, ensuring patient safety, and building trust through clinical excellence. Every patient who comes to Synergy places immense faith in us, and we consider it our responsibility to honour that trust with the highest standards of medical care.",
      "At Synergy, our vision has always been to create a healthcare institution where quality, innovation, ethics, and compassion come together to provide exceptional patient outcomes. As Medical Director & CEO, my commitment is to ensure that every department, every healthcare professional, and every process works together with one common purpose—to place the patient at the centre of everything we do.",
      "We continuously invest in advanced medical technology, highly skilled professionals, evidence-based clinical practices, and internationally recognized quality standards to ensure that our patients receive safe, effective, and personalized treatment. Every milestone we achieve reflects our unwavering commitment to excellence and continuous improvement.",
      "Our responsibility extends beyond the hospital campus. We are dedicated to expanding access to advanced healthcare across Purvanchal, Western Bihar, and Southern Nepal through specialized services, peripheral centres, preventive healthcare initiatives, early diagnosis programs, and community outreach. We believe that quality healthcare should be accessible to every individual, regardless of geography or socioeconomic status."
    ],
    messageHi: [
      "स्वास्थ्य सेवा केवल बीमारियों को ठीक करने के बारे में नहीं है—यह करुणा के साथ देखभाल प्रदान करने, रोगी सुरक्षा सुनिश्चित करने और क्लिनिकल उत्कृष्टता के माध्यम से विश्वास का निर्माण करने के बारे में है। सिनर्जी में आने वाला प्रत्येक मरीज हम पर अत्यधिक विश्वास रखता है, और हम चिकित्सा देखभाल के उच्चतम मानकों के साथ उस विश्वास का सम्मान करना अपनी जिम्मेदारी मानते हैं।",
      "सिनर्जी में, हमारा दृष्टिकोण हमेशा से एक ऐसा स्वास्थ्य संस्थान बनाने का रहा है जहां गुणवत्ता, नवाचार, नैतिकता और करुणा एक साथ मिलकर असाधारण रोगी परिणाम प्रदान करें। मेडिकल डायरेक्टर और सीईओ के रूप में, मेरी प्रतिबद्धता यह सुनिश्चित करने की है कि हर विभाग, हर स्वास्थ्य सेवा पेशेवर और हर प्रक्रिया एक साझा उद्देश्य के साथ काम करे—रोगी को हमारे हर काम के केंद्र में रखना।",
      "हम उन्नत चिकित्सा तकनीक, अत्यधिक कुशल पेशेवरों, साक्ष्य-आधारित नैदानिक ​​पद्धतियों और अंतरराष्ट्रीय स्तर पर मान्यता प्राप्त गुणवत्ता मानकों में लगातार निवेश करते हैं ताकि यह सुनिश्चित हो सके कि हमारे मरीजों को सुरक्षित, प्रभावी और व्यक्तिगत उपचार मिले। हमारे द्वारा हासिल किया गया हर मील का पत्थर उत्कृष्टता और निरंतर सुधार के प्रति हमारी अटूट प्रतिबद्धता को दर्शाता है।",
      "हमारी जिम्मेदारी अस्पताल परिसर से परे फैली हुई है। हम विशेष सेवाओं, पेरिफेरल केंद्रों, निवारक स्वास्थ्य देखभाल पहलों, शीघ्र निदान कार्यक्रमों और सामुदायिक आउटरीच के माध्यम से पूर्वांचल, पश्चिमी बिहार और दक्षिणी नेपाल में उन्नत स्वास्थ्य सेवा तक पहुंच का विस्तार करने के लिए समर्पित हैं। हमारा मानना ​​है कि भूगोल या सामाजिक-आर्थिक स्थिति की परवाह किए बिना प्रत्येक व्यक्ति के लिए गुणवत्तापूर्ण स्वास्थ्य सेवा सुलभ होनी चाहिए।"
    ],
    visionTitleEn: "My Vision",
    visionTitleHi: "मेरा दृष्टिकोण",
    visionTextEn: "To build a healthcare ecosystem where every patient receives timely, world-class treatment with dignity, where innovation drives better outcomes, and where no life is compromised due to delayed or inaccessible healthcare.",
    visionTextHi: "एक ऐसा स्वास्थ्य सेवा पारिस्थितिकी तंत्र बनाना जहां प्रत्येक रोगी को गरिमा के साथ समय पर, विश्व स्तरीय उपचार मिले, जहां नवाचार बेहतर परिणामों को प्रेरित करे, और जहां विलंबित या दुर्गम स्वास्थ्य सेवा के कारण किसी भी जीवन से समझौता न हो।",
    commitmentEn: [
      "This vision inspires every member of the Synergy family to uphold the values of compassion, integrity, accountability, and excellence in every interaction and every decision.",
      "Healthcare is constantly evolving, and so are we. We remain committed to embracing innovation, strengthening our clinical services, enhancing patient experience, and setting new benchmarks in quality healthcare for the communities we proudly serve.",
      "On behalf of our entire team, I sincerely thank our patients, their families, our dedicated healthcare professionals, and our well-wishers for their continued trust and confidence.",
      "Together, we will continue building a healthier future founded on excellence, compassion, and hope."
    ],
    commitmentHi: [
      "यह दृष्टिकोण सिनर्जी परिवार के प्रत्येक सदस्य को हर बातचीत और हर निर्णय में करुणा, अखंडता, जवाबदेही और उत्कृष्टता के मूल्यों को बनाए रखने के लिए प्रेरित करता है।",
      "स्वास्थ्य सेवा लगातार विकसित हो रही है, और हम भी। हम नवाचार को अपनाने, अपनी नैदानिक ​​सेवाओं को मजबूत करने, रोगी के अनुभव को बढ़ाने और उन समुदायों के लिए गुणवत्तापूर्ण स्वास्थ्य सेवा में नए मानक स्थापित करने के लिए प्रतिबद्ध हैं जिनकी हम गर्व से सेवा करते हैं।",
      "हमारी पूरी टीम की ओर से, मैं अपने मरीजों, उनके परिवारों, हमारे समर्पित स्वास्थ्य सेवा पेशेवरों और हमारे शुभचिंतकों के निरंतर विश्वास और भरोसे के लिए उनका दिल से आभार व्यक्त करता हूं।",
      "हम मिलकर उत्कृष्टता, करुणा और आशा पर आधारित एक स्वस्थ भविष्य का निर्माण जारी रखेंगे।"
    ],
    closingEn: "With warm regards,",
    closingHi: "सस्नेह अभिवादन सहित,",
    organizationEn: "Synergy Super Speciality Hospital & Cancer Institute",
    organizationHi: "सिनर्जी सुपर स्पेशलिटी अस्पताल और कैंसर संस्थान",
    order: 2,
    isActive: true,
  },
  {
    slug: "Dr-Anjali-Jain",
    nameEn: "Dr. Anjali Jain",
    nameHi: "डॉ. अंजलि जैन",
    roleEn: "Administrative Director | Senior Gynaecologic Oncologist",
    roleHi: "प्रशासनिक निदेशक | वरिष्ठ स्त्री रोग ऑन्कोलॉजिस्ट",
    qualificationEn: "MBBS, DGO, DNB, FMAS, FARIS, Fellowship in Advanced Robotic and Innovative Surgery Royal College of Surgeons of Edinburgh, Fellowship in Gynae Oncology (ESGO Certified Gynae Oncologist), C.O.: Massachusetts General Hospital, Boston, U.S., C.O.: Gemelli Hospital, Rome, Italy",
    qualificationHi: "एमबीबीएस, डीजीओ, डीएनबी, एफएमएएस, एफएआरआईएस, रॉयल कॉलेज ऑफ सर्जन्स ऑफ एडिनबर्ग से उन्नत रोबोटिक और इनोवेटिव सर्जरी में फेलोशिप, गाइनी ऑन्कोलॉजी में फेलोशिप (ईएसजीओ प्रमाणित गाइनी ऑन्कोलॉजिस्ट)",
    shortBioEn: "Dr. Anjali Jain Director and Head, Department of Gynae & Oncology. Dr. Anjali Jain is a renowned gynae oncologist, laparoscopic and robotic surgeon, presently working at Synergy Super Speciality Hospital & Cancer Institute.",
    shortBioHi: "डॉ. अंजलि जैन निदेशक और प्रमुख, गाइन और ऑन्कोलॉजी विभाग। डॉ. अंजलि जैन एक प्रसिद्ध गाइन ऑन्कोलॉजिस्ट, लैप्रोस्कोपिक और रोबोटिक सर्जन हैं, वर्तमान में सिनर्जी सुपरस्पेशलिटी हॉस्पिटल और कैंसर इंस्टिट्यूट में कार्यरत हैं।",
    image: "/leaders/doc-anjali-jain-card.webp",
    fullImage: "/leaders/doc-anjali-jain.webp",
    greetingEn: "Welcome to Synergy Super Speciality Hospital & Cancer Institute.",
    greetingHi: "सिनर्जी सुपर स्पेशलिटी अस्पताल और कैंसर संस्थान में आपका स्वागत है।",
    messageEn: [
      "At Synergy, we believe that exceptional healthcare is built not only on medical expertise but also on compassion, efficiency, transparency, and a seamless patient experience. Every patient who enters our hospital deserves to feel safe, respected, and cared for from the very first interaction until complete recovery.",
      "As the Administrative Director, my responsibility is to ensure that every aspect of our hospital—from patient services and infrastructure to clinical coordination and support systems—works together with excellence and efficiency. Our goal is to create an environment where patients and their families receive not only outstanding medical treatment but also comfort, confidence, and compassionate support throughout their healthcare journey.",
      "As a Gynaecologic Oncologist, I understand that healing extends beyond treatment. It requires empathy, dignity, clear communication, and a dedicated team working together for the well-being of every patient. These values form the foundation of our organizational culture.",
      "Our commitment extends beyond the hospital walls. We are continuously strengthening healthcare services across Eastern U.P, Western Bihar, and Southern Nepal by enhancing accessibility, improving patient care systems, embracing innovation, and maintaining the highest standards of quality and safety."
    ],
    messageHi: [
      "सिनर्जी में, हमारा मानना ​​है कि असाधारण स्वास्थ्य सेवा न केवल चिकित्सा विशेषज्ञता पर बनाई जाती है, बल्कि करुणा, दक्षता, पारदर्शिता और एक सहज रोगी अनुभव पर भी बनाई जाती है। हमारे अस्पताल में प्रवेश करने वाला प्रत्येक मरीज पहली बातचीत से लेकर पूरी तरह ठीक होने तक सुरक्षित, सम्मानित और देखभाल महसूस करने का हकदार है।",
      "प्रशासनिक निदेशक के रूप में, मेरी जिम्मेदारी यह सुनिश्चित करना है कि हमारे अस्पताल का प्रत्येक पहलू—रोगी सेवाओं और बुनियादी ढांचे से लेकर क्लिनिकल समन्वय और सहायता प्रणालियों तक—उत्कृष्टता और दक्षता के साथ काम करे। हमारा लक्ष्य एक ऐसा वातावरण बनाना है जहां मरीजों और उनके परिवारों को न केवल उत्कृष्ट चिकित्सा उपचार मिले बल्कि उनकी स्वास्थ्य यात्रा के दौरान आराम, विश्वास और करुणामय सहयोग भी मिले।",
      "एक स्त्री रोग विशेषज्ञ के रूप में, मैं समझती हूं कि उपचार केवल दवाओं तक सीमित नहीं है। इसके लिए सहानुभूति, गरिमा, स्पष्ट संचार और प्रत्येक रोगी की भलाई के लिए मिलकर काम करने वाली एक समर्पित टीम की आवश्यकता होती है। ये मूल्य हमारी संगठनात्मक संस्कृति की नींव बनाते हैं।",
      "हमारी प्रतिबद्धता अस्पताल की दीवारों से परे फैली हुई है। हम पहुंच बढ़ाकर, रोगी देखभाल प्रणालियों में सुधार करके, नवाचार को अपनाकर और गुणवत्ता और सुरक्षा के उच्चतम मानकों को बनाए रखकर पूर्वी यूपी, पश्चिमी बिहार और दक्षिणी नेपाल में स्वास्थ्य सेवाओं को लगातार मजबूत कर रहे हैं।"
    ],
    visionTitleEn: "My Vision",
    visionTitleHi: "मेरा दृष्टिकोण",
    visionTextEn: "To build a patient-centric healthcare environment where every individual experiences compassion, every woman receives timely and specialized care, and every family finds confidence in the quality of healthcare we provide.",
    visionTextHi: "एक मरीज-केंद्रित स्वास्थ्य सेवा वातावरण का निर्माण करना जहां प्रत्येक व्यक्ति करुणा का अनुभव करे, प्रत्येक महिला को समय पर और विशेष देखभाल मिले, और प्रत्येक परिवार को हमारे द्वारा प्रदान की जाने वाली स्वास्थ्य सेवा की गुणवत्ता पर विश्वास हो।",
    commitmentEn: [
      "This vision guides every operational and clinical initiative at Synergy, inspiring us to continuously innovate, improve, and elevate the standards of healthcare administration.",
      "We will continue investing in modern patient amenities, advanced healthcare technologies, enhanced patient safety systems, and continuous staff development to provide an unmatched healing experience.",
      "On behalf of the administration and management team, I express my sincere gratitude to our patients and their families for entrusting us with their healthcare needs.",
      "Together, let us build a healthier tomorrow defined by dignity, compassionate service, and excellence in care."
    ],
    commitmentHi: [
      "यह दृष्टिकोण सिनर्जी में प्रत्येक परिचालन और क्लिनिकल पहल का मार्गदर्शन करता है, जो हमें स्वास्थ्य सेवा प्रशासन के मानकों को लगातार नया रूप देने, सुधारने और ऊंचा उठाने के लिए प्रेरित करता है।",
      "हम एक बेजोड़ उपचार अनुभव प्रदान करने के लिए आधुनिक रोगी सुविधाओं, उन्नत स्वास्थ्य तकनीकों, बढ़ी हुई रोगी सुरक्षा प्रणालियों और निरंतर कर्मचारी विकास में निवेश करना जारी रखेंगे।",
      "प्रशासन और प्रबंधन टीम की ओर से, मैं अपने मरीजों और उनके परिवारों को उनकी स्वास्थ्य संबंधी जरूरतों के लिए हम पर भरोसा करने के लिए हार्दिक आभार व्यक्त करती हूं।",
      "आइए मिलकर गरिमा, करुणामय सेवा और देखभाल में उत्कृष्टता द्वारा परिभाषित एक स्वस्थ कल का निर्माण करें।"
    ],
    closingEn: "With warm regards,",
    closingHi: "सस्नेह अभिवादन सहित,",
    organizationEn: "Synergy Super Speciality Hospital & Cancer Institute",
    organizationHi: "सिनर्जी सुपर स्पेशलिटी अस्पताल और कैंसर संस्थान",
    order: 3,
    isActive: true,
  },
];

// GET /api/admin/leadership - List all leadership doctors
export const GET = withAuth(
  async () => {
    try {
      await connectDB();
      let leaders = await Leader.find().sort({ order: 1, createdAt: 1 }).lean();

      // Seed if empty, or sync if existing data has stub content (< 3 paragraphs)
      if (!leaders || leaders.length === 0) {
        await Leader.insertMany(DEFAULT_LEADERS);
        leaders = await Leader.find().sort({ order: 1, createdAt: 1 }).lean();
      } else {
        // Check if any default leader has stub content
        const needsUpdate = leaders.some(
          (l) => !l.messageEn || l.messageEn.length < 3 || !l.organizationEn
        );
        if (needsUpdate) {
          for (const def of DEFAULT_LEADERS) {
            await Leader.findOneAndUpdate(
              { slug: def.slug },
              { $set: def },
              { upsert: true }
            );
          }
          leaders = await Leader.find().sort({ order: 1, createdAt: 1 }).lean();
        }
      }

      return NextResponse.json({ leaders });
    } catch (err: any) {
      console.error("Error fetching leadership list:", err);
      return NextResponse.json({ error: err.message || "Failed to fetch leadership" }, { status: 500 });
    }
  },
  { requiredPermission: PERMISSIONS.CONTENT_VIEW }
);

// POST /api/admin/leadership - Create or update a leader
export const POST = withAuth(
  async (req: NextRequest, { user }) => {
    try {
      await connectDB();
      const body = await req.json();
      const { _id, slug, ...rest } = body;

      if (!slug || !rest.nameEn || !rest.nameHi) {
        return NextResponse.json(
          { error: "Doctor slug, English name, and Hindi name are required." },
          { status: 400 }
        );
      }

      let savedLeader;
      if (_id) {
        savedLeader = await Leader.findByIdAndUpdate(
          _id,
          { ...rest, slug, updatedBy: user.name },
          { new: true, runValidators: true }
        );
      } else {
        savedLeader = await Leader.findOneAndUpdate(
          { slug },
          { ...rest, slug, createdBy: user.name, updatedBy: user.name },
          { upsert: true, new: true, setDefaultsOnInsert: true }
        );
      }

      // Sync with data/messages/en.json and hi.json
      try {
        const enFull = readJsonFile("en.json");
        const hiFull = readJsonFile("hi.json");

        // Map slug to leader key (e.g. Dr-Alok-Tiwari -> alok / drAlokTiwari)
        const keyMap: Record<string, { leadKey: string; doctorKey: string }> = {
          "Dr-Alok-Tiwari": { leadKey: "alok", doctorKey: "drAlokTiwari" },
          "Dr-Saurabh-Mishra": { leadKey: "saurabh", doctorKey: "drSaurabhMishra" },
          "Dr-Anjali-Jain": { leadKey: "anjali", doctorKey: "drAnjaliJain" },
        };

        const mapped = keyMap[slug];
        if (mapped) {
          // Update leadershipData
          if (!enFull.leadershipData) enFull.leadershipData = {};
          if (!hiFull.leadershipData) hiFull.leadershipData = {};

          enFull.leadershipData[mapped.leadKey] = {
            name: rest.nameEn,
            designation: rest.roleEn,
            qualification: rest.qualificationEn,
            image: rest.fullImage || rest.image,
            greeting: rest.greetingEn || "Namaste and Warm Greetings,",
            message: Array.isArray(rest.messageEn) ? rest.messageEn : [rest.messageEn].filter(Boolean),
            vision: {
              title: rest.visionTitleEn || "Our Vision for Care",
              text: rest.visionTextEn || "",
            },
            commitment: Array.isArray(rest.commitmentEn) ? rest.commitmentEn : [rest.commitmentEn].filter(Boolean),
            closing: rest.closingEn || "With Warm Regards,",
            organization: rest.organizationEn || "Synergy Super Speciality Hospital & Cancer Institute",
          };

          hiFull.leadershipData[mapped.leadKey] = {
            name: rest.nameHi,
            designation: rest.roleHi,
            qualification: rest.qualificationHi,
            image: rest.fullImage || rest.image,
            greeting: rest.greetingHi || "नमस्ते एवं सादर अभिवादन,",
            message: Array.isArray(rest.messageHi) ? rest.messageHi : [rest.messageHi].filter(Boolean),
            vision: {
              title: rest.visionTitleHi || "स्वास्थ्य सेवा के लिए हमारा दृष्टिकोण",
              text: rest.visionTextHi || "",
            },
            commitment: Array.isArray(rest.commitmentHi) ? rest.commitmentHi : [rest.commitmentHi].filter(Boolean),
            closing: rest.closingHi || "सादर शुभकामनाओं सहित,",
            organization: rest.organizationHi || "सिनर्जी सुपर-स्पेशलिटी हॉस्पिटल एवं कैंसर संस्थान",
          };

          // Update leaders for Homepage cards
          if (!enFull.leaders) enFull.leaders = {};
          if (!hiFull.leaders) hiFull.leaders = {};

          enFull.leaders[mapped.doctorKey] = {
            name: rest.nameEn,
            role: rest.roleEn,
            description: rest.shortBioEn || rest.qualificationEn || "",
            image: rest.image,
            onDownload: rest.fullImage || rest.image,
            onReadMore: `/leadership/${slug}`,
          };

          hiFull.leaders[mapped.doctorKey] = {
            name: rest.nameHi,
            role: rest.roleHi,
            description: rest.shortBioHi || rest.qualificationHi || "",
            image: rest.image,
            onDownload: rest.fullImage || rest.image,
            onReadMore: `/leadership/${slug}`,
          };

          writeJsonFile("en.json", enFull);
          writeJsonFile("hi.json", hiFull);
        }
      } catch (syncErr) {
        console.warn("Could not sync leader to JSON files:", syncErr);
      }

      revalidatePath("/");
      revalidatePath("/the-synergy-story");
      revalidatePath(`/leadership/${slug}`);

      return NextResponse.json({ success: true, leader: savedLeader });
    } catch (err: any) {
      console.error("Error saving leader:", err);
      return NextResponse.json({ error: err.message || "Failed to save leader" }, { status: 500 });
    }
  },
  { requiredPermission: PERMISSIONS.CONTENT_EDIT }
);

// DELETE /api/admin/leadership - Delete a leader
export const DELETE = withAuth(
  async (req: NextRequest) => {
    try {
      await connectDB();
      const { searchParams } = new URL(req.url);
      const id = searchParams.get("id");

      if (!id) {
        return NextResponse.json({ error: "Leader ID is required" }, { status: 400 });
      }

      await Leader.findByIdAndDelete(id);
      revalidatePath("/");
      return NextResponse.json({ success: true });
    } catch (err: any) {
      return NextResponse.json({ error: err.message || "Failed to delete leader" }, { status: 500 });
    }
  },
  { requiredPermission: PERMISSIONS.CONTENT_EDIT }
);

```

### 0.5. Main CMS Editor & Admin Shell Components

#### File: `app/admin/(dashboard)/cms/page.tsx`

```tsx
"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { toast } from "sonner";
import {
  Globe,
  Film,
  Sparkles,
  Users as UsersIcon,
  ShieldCheck,
  ImageIcon,
  BarChart3,
  Newspaper,
  MessageSquare,
  HelpCircle,
  Building,
  Award,
  Save,
  ExternalLink,
  Plus,
  Trash2,
  RefreshCw,
  Loader2,
  CheckCircle2,
  Info,
  ChevronRight,
  Layers,
} from "lucide-react";
import Image from "next/image";
import ImageKitUploader, { isVideoAsset } from "@/components/admin/ImageKitUploader";

export default function CMSStudioPage() {
  const [selectedPage, setSelectedPage] = useState<string>("homepage");
  const [activeTab, setActiveTab] = useState<string>("seo");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  // SEO Form State (English & Hindi)
  const [seoEn, setSeoEn] = useState({
    title: "",
    description: "",
    keywords: [] as string[],
    ogImage: "",
    canonicalUrl: "",
  });
  const [seoHi, setSeoHi] = useState({
    title: "",
    description: "",
    keywords: [] as string[],
    ogImage: "",
    canonicalUrl: "",
  });

  // Homepage Sections State (English & Hindi)
  const [homepageEn, setHomepageEn] = useState<any>({});
  const [homepageHi, setHomepageHi] = useState<any>({});

  const [highlightsEn, setHighlightsEn] = useState<any>({});
  const [highlightsHi, setHighlightsHi] = useState<any>({});

  const [ayushmanEn, setAyushmanEn] = useState<any>({});
  const [ayushmanHi, setAyushmanHi] = useState<any>({});

  const [leadershipEn, setLeadershipEn] = useState<any>({});
  const [leadershipHi, setLeadershipHi] = useState<any>({});

  const [insuranceEn, setInsuranceEn] = useState<any>({});
  const [insuranceHi, setInsuranceHi] = useState<any>({});

  const [faqsEn, setFaqsEn] = useState<any>({});
  const [faqsHi, setFaqsHi] = useState<any>({});

  // Gallery items array parsed from homepage.Gallery.items
  // Gallery items array (only image/video URLs are needed)
  const [galleryItems, setGalleryItems] = useState<{ id: string; image: string }[]>([]);
  // News Video items array (direct video upload, thumbnail, title, channel, date, tag)
  const [newsVideos, setNewsVideos] = useState<any[]>([]);

  // Load Homepage CMS Data
  const loadHomepageData = async () => {
    try {
      setLoading(true);
      const res = await fetch("/api/admin/cms/homepage");
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);

      if (data.seo) {
        setSeoEn(data.seo.en || {});
        setSeoHi(data.seo.hi || {});
      }

      if (data.sections) {
        const hp = data.sections.homepage || {};
        setHomepageEn(hp.en || {});
        setHomepageHi(hp.hi || {});

        // Parse gallery items (only image is rendered in marquee)
        const rawGalleryEn = hp.en?.Gallery?.items || {};
        const parsedGallery = Object.keys(rawGalleryEn).map((id) => ({
          id,
          image:
            rawGalleryEn[id]?.image ||
            (typeof rawGalleryEn[id] === "string" ? rawGalleryEn[id] : `/media/media_g_${(parseInt(id) - 1) % 6}.jpg`),
        }));
        setGalleryItems(
          parsedGallery.length > 0
            ? parsedGallery
            : [
                { id: "1", image: "/media/media_g_0.jpg" },
                { id: "2", image: "/media/media_g_1.jpg" },
                { id: "3", image: "/media/media_g_2.jpg" },
                { id: "4", image: "/media/media_g_3.jpg" },
                { id: "5", image: "/media/media_g_4.jpg" },
                { id: "6", image: "/media/media_g_5.jpg" },
              ]
        );

        // Parse News Videos from CMS
        const rawVideosEn = hp.en?.NewsSlider?.videoItems || [];
        const rawVideosHi = hp.hi?.NewsSlider?.videoItems || [];
        if (Array.isArray(rawVideosEn) && rawVideosEn.length > 0) {
          setNewsVideos(
            rawVideosEn.map((v: any, idx: number) => {
              const vHi = rawVideosHi[idx] || {};
              return {
                id: v.id || `news-${idx + 1}`,
                titleEn: v.title || "",
                titleHi: vHi.title || "",
                channelEn: v.channel || "",
                channelHi: vHi.channel || "",
                date: v.date || "2024-04-12",
                thumbnail: v.thumbnail || "/department/radiation-oncology-banner.png",
                videoUrl: v.videoUrl || "/videos/homepage-main/m1v.mp4",
                tagEn: v.tag || "Cancer Breakthrough",
                tagHi: vHi.tag || "कैंसर उपचार",
              };
            })
          );
        } else {
          setNewsVideos([
            {
              id: "news-1",
              titleEn: "Purvaanchal's First Advanced Linear Accelerator Inaugurated at Synergy Hospital",
              titleHi: "सिनर्जी अस्पताल में पूर्वांचल के पहले उन्नत लीनियर एक्सेलेरेटर का उद्घाटन",
              channelEn: "Dainik Jagran & Doordarshan UP",
              channelHi: "दैनिक जागरण एवं दूरदर्शन यूपी",
              date: "2024-04-12",
              thumbnail: "/department/radiation-oncology-banner.png",
              videoUrl: "/videos/homepage-main/m1v.mp4",
              tagEn: "Cancer Breakthrough",
              tagHi: "कैंसर उपचार",
            },
            {
              id: "news-2",
              titleEn: "Synergy Doctors Successfully Perform Complex Minimally Invasive Onco-Surgery",
              titleHi: "सिनर्जी के डॉक्टरों ने की जटिल मिनिमली इनवेसिव कैंसर सर्जरी",
              channelEn: "Amar Ujala Health Desk",
              channelHi: "अमर उजाला हेल्थ डेस्क",
              date: "2024-03-28",
              thumbnail: "/department/surgical-oncology-facilities.webp",
              videoUrl: "/videos/testimonials/mahaveeram.mp4",
              tagEn: "Surgical Excellence",
              tagHi: "शल्य चिकित्सा",
            },
          ]);
        }

        setHighlightsEn(data.sections.hospitalHighlights?.en || {});
        setHighlightsHi(data.sections.hospitalHighlights?.hi || {});

        setAyushmanEn(data.sections.ayushmaanBharat?.en || {});
        setAyushmanHi(data.sections.ayushmaanBharat?.hi || {});

        setLeadershipEn(data.sections.leadershipData?.en || {});
        setLeadershipHi(data.sections.leadershipData?.hi || {});

        setInsuranceEn(data.sections.insurancePartners?.en || {});
        setInsuranceHi(data.sections.insurancePartners?.hi || {});

        setFaqsEn(data.sections.faqs?.en || {});
        setFaqsHi(data.sections.faqs?.hi || {});
      }
    } catch (err: any) {
      toast.error(err.message || "Failed to load homepage content");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadHomepageData();
  }, []);

  // Save all homepage changes in one atomic call
  const handleSaveHomepage = async () => {
    try {
      setSaving(true);

      // Reconstruct gallery items object (only images)
      const formattedGalleryEn: Record<string, any> = {};
      const formattedGalleryHi: Record<string, any> = {};
      galleryItems.forEach((item, index) => {
        const idKey = (index + 1).toString();
        formattedGalleryEn[idKey] = {
          image: item.image,
        };
        formattedGalleryHi[idKey] = {
          image: item.image,
        };
      });

      // Format News Videos
      const formattedVideosEn = newsVideos.map((v) => ({
        id: v.id,
        title: v.titleEn,
        channel: v.channelEn,
        date: v.date,
        thumbnail: v.thumbnail,
        videoUrl: v.videoUrl,
        tag: v.tagEn,
      }));
      const formattedVideosHi = newsVideos.map((v) => ({
        id: v.id,
        title: v.titleHi,
        channel: v.channelHi,
        date: v.date,
        thumbnail: v.thumbnail,
        videoUrl: v.videoUrl,
        tag: v.tagHi,
      }));

      const updatedHomepageEn = {
        ...homepageEn,
        Gallery: {
          ...homepageEn.Gallery,
          items: formattedGalleryEn,
        },
        NewsSlider: {
          ...homepageEn.NewsSlider,
          videoItems: formattedVideosEn,
        },
      };

      const updatedHomepageHi = {
        ...homepageHi,
        Gallery: {
          ...homepageHi.Gallery,
          items: formattedGalleryHi,
        },
        NewsSlider: {
          ...homepageHi.NewsSlider,
          videoItems: formattedVideosHi,
        },
      };

      const payload = {
        seo: {
          en: seoEn,
          hi: seoHi,
        },
        sections: {
          homepage: {
            en: updatedHomepageEn,
            hi: updatedHomepageHi,
          },
          hospitalHighlights: {
            en: highlightsEn,
            hi: highlightsHi,
          },
          ayushmaanBharat: {
            en: ayushmanEn,
            hi: ayushmanHi,
          },
          leadershipData: {
            en: leadershipEn,
            hi: leadershipHi,
          },
          insurancePartners: {
            en: insuranceEn,
            hi: insuranceHi,
          },
          faqs: {
            en: faqsEn,
            hi: faqsHi,
          },
        },
      };

      const res = await fetch("/api/admin/cms/homepage", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error);

      toast.success("Changes Published Successfully!", {
        description: "Homepage SEO and all 10 sections updated live across English & Hindi.",
      });
    } catch (err: any) {
      toast.error(err.message || "Failed to save changes");
    } finally {
      setSaving(false);
    }
  };

  // Keyboard shortcut Ctrl+S
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === "s") {
        e.preventDefault();
        handleSaveHomepage();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [
    seoEn,
    seoHi,
    homepageEn,
    homepageHi,
    galleryItems,
    newsVideos,
    highlightsEn,
    highlightsHi,
    ayushmanEn,
    ayushmanHi,
    leadershipEn,
    leadershipHi,
    insuranceEn,
    insuranceHi,
    faqsEn,
    faqsHi,
  ]);

  // Gallery item operations (only images/videos needed for marquee)
  const addGalleryItem = () => {
    const newId = (galleryItems.length + 1).toString();
    setGalleryItems([
      ...galleryItems,
      {
        id: newId,
        image: "/media/media_g_1.jpg",
      },
    ]);
  };

  const removeGalleryItem = (index: number) => {
    if (galleryItems.length <= 1) {
      toast.error("At least one gallery marquee item is required.");
      return;
    }
    const updated = [...galleryItems];
    updated.splice(index, 1);
    setGalleryItems(updated);
  };

  // News Video operations
  const addNewsVideo = () => {
    const newId = `news-${Date.now()}`;
    setNewsVideos([
      ...newsVideos,
      {
        id: newId,
        titleEn: "New Hospital Event or Breakthrough",
        titleHi: "नया अस्पताल समाचार एवं उपलब्धि",
        channelEn: "Synergy Media",
        channelHi: "सिनर्जी मीडिया",
        date: new Date().toISOString().split("T")[0],
        thumbnail: "/department/radiation-oncology-banner.png",
        videoUrl: "/videos/homepage-main/m1v.mp4",
        tagEn: "Special Feature",
        tagHi: "विशेष कवरेज",
      },
    ]);
  };

  const removeNewsVideo = (index: number) => {
    if (newsVideos.length <= 1) {
      toast.error("At least one news video is required.");
      return;
    }
    const updated = [...newsVideos];
    updated.splice(index, 1);
    setNewsVideos(updated);
  };

  // FAQ Question operations (Homepage General FAQs)
  const addFaqQuestion = () => {
    const key = `faq_${Date.now()}`;
    const enObj = faqsEn.generalQuestions || {};
    const hiObj = faqsHi.generalQuestions || {};

    setFaqsEn({
      ...faqsEn,
      generalQuestions: {
        ...enObj,
        [key]: {
          question: "New FAQ Question?",
          answer: "Answer to this question goes here.",
        },
      },
    });

    setFaqsHi({
      ...faqsHi,
      generalQuestions: {
        ...hiObj,
        [key]: {
          question: "नया प्रश्न यहाँ लिखें?",
          answer: "इस प्रश्न का उत्तर यहाँ लिखें।",
        },
      },
    });
    toast.success("New FAQ Question added. You can now edit its text.");
  };

  const removeFaqQuestion = (key: string) => {
    const updatedEn = { ...(faqsEn.generalQuestions || {}) };
    delete updatedEn[key];
    setFaqsEn({ ...faqsEn, generalQuestions: updatedEn });

    const updatedHi = { ...(faqsHi.generalQuestions || {}) };
    delete updatedHi[key];
    setFaqsHi({ ...faqsHi, generalQuestions: updatedHi });
    toast.info("FAQ question removed");
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] space-y-3">
        <Loader2 className="w-8 h-8 animate-spin text-[#0f5c68]" />
        <p className="text-xs text-slate-500 font-medium">
          Loading Bilingual CMS Studio...
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-16">
      {/* Top Header & Page Selector Bar */}
      <div className="bg-white p-4 sm:p-5 rounded-2xl border border-slate-200 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4 sticky top-16 z-20 backdrop-blur-md bg-white/95">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-purple-50 text-purple-700 flex items-center justify-center font-bold">
            <Layers className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-base sm:text-lg font-bold text-slate-900">
                Bilingual CMS Content Studio
              </h1>
              <Badge className="bg-teal-50 text-teal-800 border-teal-200 text-[10px]">
                Live Sync Enabled
              </Badge>
            </div>
            <div className="flex items-center gap-2 text-xs text-slate-500 mt-0.5">
              <span>Managing:</span>
              <select
                value={selectedPage}
                onChange={(e) => {
                  setSelectedPage(e.target.value);
                  if (e.target.value !== "homepage") {
                    toast.info(`Switched page view to: ${e.target.value}`);
                  }
                }}
                className="bg-slate-100 hover:bg-slate-200/80 text-slate-800 font-semibold px-2 py-0.5 rounded border border-slate-200 cursor-pointer text-xs"
              >
                <option value="homepage">🏠 Homepage (/)</option>
                <option value="doctors">👨‍⚕️ Doctors Directory (/doctors)</option>
                <option value="departments">🏥 Centres &amp; Departments (/departments)</option>
                <option value="story">📖 The Synergy Story (/the-synergy-story)</option>
                <option value="media">📰 Media Center (/media-center)</option>
                <option value="opd">📍 Peripheral OPD (/peripheral-opd)</option>
                <option value="contact">📞 Contact Us (/contact)</option>
                <option value="careers">💼 Careers Page (/careers)</option>
              </select>
            </div>
          </div>
        </div>

        {/* Global Save Actions */}
        <div className="flex items-center gap-2.5">
          <a
            href="/"
            target="_blank"
            rel="noopener noreferrer"
            className="px-3 py-2 rounded-lg border border-slate-200 hover:bg-slate-50 text-xs font-semibold text-slate-700 flex items-center gap-1.5 transition-colors"
          >
            <ExternalLink className="w-3.5 h-3.5" />
            Preview Website
          </a>

          <Button
            onClick={handleSaveHomepage}
            disabled={saving}
            className="bg-[#0f5c68] hover:bg-[#0c4b55] text-white text-xs font-semibold gap-2 shadow-sm px-4"
          >
            {saving ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Save className="w-4 h-4" />
            )}
            {saving ? "Publishing Changes..." : "Save to Live Website"}
          </Button>
        </div>
      </div>

      {/* Notice Banner */}
      <div className="bg-amber-50/70 border border-amber-200/80 rounded-xl p-3 flex items-center justify-between text-xs text-amber-900">
        <div className="flex items-center gap-2">
          <Info className="w-4 h-4 text-amber-600 shrink-0" />
          <span>
            <strong>Bilingual Editor Mode:</strong> Edit English and Hindi side-by-side. All changes save directly to site translations and revalidate instantly.
          </span>
        </div>
        <span className="text-[11px] text-amber-700 font-mono hidden sm:inline">
          Shortcut: Ctrl+S to save
        </span>
      </div>

      {/* Main Tabbed Interface: SEO + 10 Homepage Sections */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
        {/* Horizontal Navigation Tabs */}
        <div className="overflow-x-auto pb-2 scrollbar-thin">
          <TabsList className="bg-slate-100 p-1 rounded-xl inline-flex h-auto gap-1 border border-slate-200/60">
            <TabsTrigger
              value="seo"
              className="text-xs px-3 py-2 rounded-lg data-[state=active]:bg-white data-[state=active]:text-[#0f5c68] data-[state=active]:shadow-xs font-medium gap-1.5"
            >
              <Globe className="w-3.5 h-3.5 text-teal-600" />
              1. Page SEO &amp; Meta
            </TabsTrigger>

            <TabsTrigger
              value="hero"
              className="text-xs px-3 py-2 rounded-lg data-[state=active]:bg-white data-[state=active]:text-[#0f5c68] data-[state=active]:shadow-xs font-medium gap-1.5"
            >
              <Film className="w-3.5 h-3.5 text-blue-600" />
              2. Hero &amp; Banner
            </TabsTrigger>

            <TabsTrigger
              value="specialties"
              className="text-xs px-3 py-2 rounded-lg data-[state=active]:bg-white data-[state=active]:text-[#0f5c68] data-[state=active]:shadow-xs font-medium gap-1.5"
            >
              <Sparkles className="w-3.5 h-3.5 text-purple-600" />
              3. Specialties
            </TabsTrigger>

            <TabsTrigger
              value="leadership"
              className="text-xs px-3 py-2 rounded-lg data-[state=active]:bg-white data-[state=active]:text-[#0f5c68] data-[state=active]:shadow-xs font-medium gap-1.5"
            >
              <UsersIcon className="w-3.5 h-3.5 text-indigo-600" />
              4. Leadership Team
            </TabsTrigger>

            <TabsTrigger
              value="ayushman"
              className="text-xs px-3 py-2 rounded-lg data-[state=active]:bg-white data-[state=active]:text-[#0f5c68] data-[state=active]:shadow-xs font-medium gap-1.5"
            >
              <ShieldCheck className="w-3.5 h-3.5 text-orange-600" />
              5. Ayushman Bharat
            </TabsTrigger>

            <TabsTrigger
              value="gallery"
              className="text-xs px-3 py-2 rounded-lg data-[state=active]:bg-white data-[state=active]:text-[#0f5c68] data-[state=active]:shadow-xs font-medium gap-1.5"
            >
              <ImageIcon className="w-3.5 h-3.5 text-rose-600" />
              6. Gallery Marquee
            </TabsTrigger>

            <TabsTrigger
              value="highlights"
              className="text-xs px-3 py-2 rounded-lg data-[state=active]:bg-white data-[state=active]:text-[#0f5c68] data-[state=active]:shadow-xs font-medium gap-1.5"
            >
              <BarChart3 className="w-3.5 h-3.5 text-emerald-600" />
              7. Highlights &amp; Stats
            </TabsTrigger>

            <TabsTrigger
              value="news"
              className="text-xs px-3 py-2 rounded-lg data-[state=active]:bg-white data-[state=active]:text-[#0f5c68] data-[state=active]:shadow-xs font-medium gap-1.5"
            >
              <Newspaper className="w-3.5 h-3.5 text-amber-600" />
              8. What&apos;s New News
            </TabsTrigger>

            <TabsTrigger
              value="testimonials"
              className="text-xs px-3 py-2 rounded-lg data-[state=active]:bg-white data-[state=active]:text-[#0f5c68] data-[state=active]:shadow-xs font-medium gap-1.5"
            >
              <MessageSquare className="w-3.5 h-3.5 text-cyan-600" />
              9. Patient Speaks
            </TabsTrigger>

            <TabsTrigger
              value="faqs"
              className="text-xs px-3 py-2 rounded-lg data-[state=active]:bg-white data-[state=active]:text-[#0f5c68] data-[state=active]:shadow-xs font-medium gap-1.5"
            >
              <HelpCircle className="w-3.5 h-3.5 text-violet-600" />
              10. FAQs
            </TabsTrigger>

            <TabsTrigger
              value="insurance"
              className="text-xs px-3 py-2 rounded-lg data-[state=active]:bg-white data-[state=active]:text-[#0f5c68] data-[state=active]:shadow-xs font-medium gap-1.5"
            >
              <Building className="w-3.5 h-3.5 text-teal-700" />
              11. Insurance &amp; TPAs
            </TabsTrigger>
          </TabsList>
        </div>

        {/* ============================================================== */}
        {/* TAB 1: SEO & METADATA                                          */}
        {/* ============================================================== */}
        <TabsContent value="seo" className="space-y-6">
          <Card className="rounded-2xl border-slate-200/90 shadow-xs">
            <CardHeader className="border-b border-slate-100 pb-4">
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="text-base font-bold text-slate-900">
                    Tab 1: Homepage SEO &amp; Social Metadata
                  </CardTitle>
                  <CardDescription className="text-xs text-slate-500 mt-1">
                    Configure search engine title, meta descriptions, target keywords, and OpenGraph social preview images for Google.
                  </CardDescription>
                </div>
                <Badge variant="outline" className="text-teal-700 bg-teal-50 border-teal-200 text-xs">
                  Route: /
                </Badge>
              </div>
            </CardHeader>
            <CardContent className="p-6 space-y-6">
              {/* Meta Titles */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <div className="flex justify-between items-center">
                    <Label className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                      <span>🇬🇧</span> Meta Title (English)
                    </Label>
                    <span className={`text-[10px] font-mono ${seoEn.title.length > 60 ? "text-rose-500 font-bold" : "text-slate-400"}`}>
                      {seoEn.title.length}/60 chars
                    </span>
                  </div>
                  <Input
                    value={seoEn.title}
                    onChange={(e) => setSeoEn({ ...seoEn, title: e.target.value })}
                    placeholder="Synergy Super Speciality Hospital - Best Cancer Treatment in Gorakhpur"
                    className="text-xs"
                  />
                </div>

                <div className="space-y-2">
                  <div className="flex justify-between items-center">
                    <Label className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                      <span>🇮🇳</span> Meta Title (Hindi)
                    </Label>
                    <span className="text-[10px] font-mono text-slate-400">
                      {seoHi.title.length}/60 chars
                    </span>
                  </div>
                  <Input
                    value={seoHi.title}
                    onChange={(e) => setSeoHi({ ...seoHi, title: e.target.value })}
                    placeholder="सिनर्जी सुपर स्पेशलिटी अस्पताल - गोरखपुर में सर्वश्रेष्ठ कैंसर उपचार"
                    className="text-xs"
                  />
                </div>
              </div>

              {/* Meta Descriptions */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <div className="flex justify-between items-center">
                    <Label className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                      <span>🇬🇧</span> Meta Description (English)
                    </Label>
                    <span className={`text-[10px] font-mono ${seoEn.description.length > 160 ? "text-rose-500 font-bold" : "text-slate-400"}`}>
                      {seoEn.description.length}/160 chars
                    </span>
                  </div>
                  <Textarea
                    rows={3}
                    value={seoEn.description}
                    onChange={(e) => setSeoEn({ ...seoEn, description: e.target.value })}
                    placeholder="Brief description for Google search results..."
                    className="text-xs leading-relaxed"
                  />
                </div>

                <div className="space-y-2">
                  <div className="flex justify-between items-center">
                    <Label className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                      <span>🇮🇳</span> Meta Description (Hindi)
                    </Label>
                    <span className="text-[10px] font-mono text-slate-400">
                      {seoHi.description.length}/160 chars
                    </span>
                  </div>
                  <Textarea
                    rows={3}
                    value={seoHi.description}
                    onChange={(e) => setSeoHi({ ...seoHi, description: e.target.value })}
                    placeholder="गूगल सर्च के लिए संक्षिप्त विवरण..."
                    className="text-xs leading-relaxed"
                  />
                </div>
              </div>

              {/* Keywords */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                    <span>🇬🇧</span> Keywords (Comma separated)
                  </Label>
                  <Input
                    value={Array.isArray(seoEn.keywords) ? seoEn.keywords.join(", ") : seoEn.keywords}
                    onChange={(e) =>
                      setSeoEn({
                        ...seoEn,
                        keywords: e.target.value.split(",").map((s) => s.trim()),
                      })
                    }
                    placeholder="Cancer hospital Gorakhpur, Best oncology UP, Surgery..."
                    className="text-xs"
                  />
                </div>

                <div className="space-y-2">
                  <Label className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                    <span>🇮🇳</span> Keywords (Hindi)
                  </Label>
                  <Input
                    value={Array.isArray(seoHi.keywords) ? seoHi.keywords.join(", ") : seoHi.keywords}
                    onChange={(e) =>
                      setSeoHi({
                        ...seoHi,
                        keywords: e.target.value.split(",").map((s) => s.trim()),
                      })
                    }
                    placeholder="कैंसर अस्पताल गोरखपुर, सर्वश्रेष्ठ कैंसर विशेषज्ञ..."
                    className="text-xs"
                  />
                </div>
              </div>

              {/* OG Image & Canonical URL */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2 border-t border-slate-100">
                <div className="space-y-2">
                  <ImageKitUploader
                    label="OpenGraph Social Image"
                    value={seoEn.ogImage}
                    onChange={(val) => {
                      const url = typeof val === "string" ? val : val?.url || "";
                      setSeoEn({ ...seoEn, ogImage: url });
                      setSeoHi({ ...seoHi, ogImage: url });
                    }}
                    folder="/hospital-cms/seo"
                    accept="image/*"
                    helperText="Image displayed when sharing on WhatsApp, Facebook, LinkedIn (1200x630 recommended)."
                    compact={true}
                  />
                </div>

                <div className="space-y-2">
                  <Label className="text-xs font-bold text-slate-800">
                    Canonical URL
                  </Label>
                  <Input
                    value={seoEn.canonicalUrl}
                    onChange={(e) => setSeoEn({ ...seoEn, canonicalUrl: e.target.value })}
                    placeholder="https://synergycancer.com/"
                    className="text-xs font-mono"
                  />
                  <p className="text-[11px] text-slate-400">
                    Official canonical URL for search engine indexing authority.
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* ============================================================== */}
        {/* TAB 2: HERO & VIDEO BANNER                                     */}
        {/* ============================================================== */}
        <TabsContent value="hero" className="space-y-6">
          <Card className="rounded-2xl border-slate-200/90 shadow-xs">
            <CardHeader className="border-b border-slate-100 pb-4">
              <CardTitle className="text-base font-bold text-slate-900">
                Tab 2: Hero Section &amp; Video Banner
              </CardTitle>
              <CardDescription className="text-xs text-slate-500">
                Manage the main entrance hero banner text, CTA explore button, and floating quick bar.
              </CardDescription>
            </CardHeader>
            <CardContent className="p-6 space-y-6">
              {/* CTA Explore Button Text */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label className="text-xs font-bold text-slate-800">
                    <span>🇬🇧</span> Explore Button Text (English)
                  </Label>
                  <Input
                    value={homepageEn.exploreMore || ""}
                    onChange={(e) =>
                      setHomepageEn({ ...homepageEn, exploreMore: e.target.value })
                    }
                    placeholder="Explore More"
                    className="text-xs"
                  />
                </div>
                <div className="space-y-2">
                  <Label className="text-xs font-bold text-slate-800">
                    <span>🇮🇳</span> Explore Button Text (Hindi)
                  </Label>
                  <Input
                    value={homepageHi.exploreMore || ""}
                    onChange={(e) =>
                      setHomepageHi({ ...homepageHi, exploreMore: e.target.value })
                    }
                    placeholder="और जानें"
                    className="text-xs"
                  />
                </div>
              </div>

              {/* Section One Main Heading */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4 border-t border-slate-100">
                <div className="space-y-2">
                  <Label className="text-xs font-bold text-slate-800">
                    <span>🇬🇧</span> Hero Main Headline (English)
                  </Label>
                  <Input
                    value={homepageEn.sectionOne?.["main-h1"] || ""}
                    onChange={(e) =>
                      setHomepageEn({
                        ...homepageEn,
                        sectionOne: {
                          ...homepageEn.sectionOne,
                          "main-h1": e.target.value,
                        },
                      })
                    }
                    placeholder="Discover Our Centres of Clinical Excellence"
                    className="text-xs"
                  />
                </div>
                <div className="space-y-2">
                  <Label className="text-xs font-bold text-slate-800">
                    <span>🇮🇳</span> Hero Main Headline (Hindi)
                  </Label>
                  <Input
                    value={homepageHi.sectionOne?.["main-h1"] || ""}
                    onChange={(e) =>
                      setHomepageHi({
                        ...homepageHi,
                        sectionOne: {
                          ...homepageHi.sectionOne,
                          "main-h1": e.target.value,
                        },
                      })
                    }
                    placeholder="हमारे नैदानिक उत्कृष्टता केंद्रों की खोज करें"
                    className="text-xs"
                  />
                </div>
              </div>

              {/* Subtext */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label className="text-xs font-bold text-slate-800">
                    <span>🇬🇧</span> Hero Subtext (English)
                  </Label>
                  <Textarea
                    rows={3}
                    value={homepageEn.sectionOne?.subtext || ""}
                    onChange={(e) =>
                      setHomepageEn({
                        ...homepageEn,
                        sectionOne: {
                          ...homepageEn.sectionOne,
                          subtext: e.target.value,
                        },
                      })
                    }
                    placeholder="At Synergy Superspecialty Hospital and Cancer Institute..."
                    className="text-xs leading-relaxed"
                  />
                </div>
                <div className="space-y-2">
                  <Label className="text-xs font-bold text-slate-800">
                    <span>🇮🇳</span> Hero Subtext (Hindi)
                  </Label>
                  <Textarea
                    rows={3}
                    value={homepageHi.sectionOne?.subtext || ""}
                    onChange={(e) =>
                      setHomepageHi({
                        ...homepageHi,
                        sectionOne: {
                          ...homepageHi.sectionOne,
                          subtext: e.target.value,
                        },
                      })
                    }
                    placeholder="सिनर्जी सुपरस्पेशियलिटी अस्पताल और कैंसर संस्थान में..."
                    className="text-xs leading-relaxed"
                  />
                </div>
              </div>

              {/* Hero Banner Video or Image */}
              <div className="pt-4 border-t border-slate-100 space-y-2">
                <ImageKitUploader
                  label="Hero Background Video or Banner Image"
                  value={homepageEn.HeroBannerMedia || "/videos/homepage-main/m1v.mp4"}
                  onChange={(val) => {
                    const url = typeof val === "string" ? val : val?.url || "";
                    setHomepageEn({ ...homepageEn, HeroBannerMedia: url });
                    setHomepageHi({ ...homepageHi, HeroBannerMedia: url });
                  }}
                  folder="/hospital-cms/hero"
                  accept="image/*,video/*"
                  helperText="Upload the main hero background MP4 video or high-res JPG/WEBP banner."
                  compact={true}
                />
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* ============================================================== */}
        {/* TAB 3: CLINICAL SPECIALTIES                                    */}
        {/* ============================================================== */}
        <TabsContent value="specialties" className="space-y-6">
          <Card className="rounded-2xl border-slate-200/90 shadow-xs">
            <CardHeader className="border-b border-slate-100 pb-4">
              <CardTitle className="text-base font-bold text-slate-900">
                Tab 3: Centres of Clinical Excellence (Specialties)
              </CardTitle>
              <CardDescription className="text-xs text-slate-500">
                Manage the clinical specialties section heading and overview introduction.
              </CardDescription>
            </CardHeader>
            <CardContent className="p-6 space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label className="text-xs font-bold text-slate-800">
                    <span>🇬🇧</span> Section Title (English)
                  </Label>
                  <Input
                    value={homepageEn.specialties?.title || ""}
                    onChange={(e) =>
                      setHomepageEn({
                        ...homepageEn,
                        specialties: {
                          ...homepageEn.specialties,
                          title: e.target.value,
                        },
                      })
                    }
                    className="text-xs"
                  />
                </div>
                <div className="space-y-2">
                  <Label className="text-xs font-bold text-slate-800">
                    <span>🇮🇳</span> Section Title (Hindi)
                  </Label>
                  <Input
                    value={homepageHi.specialties?.title || ""}
                    onChange={(e) =>
                      setHomepageHi({
                        ...homepageHi,
                        specialties: {
                          ...homepageHi.specialties,
                          title: e.target.value,
                        },
                      })
                    }
                    className="text-xs"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label className="text-xs font-bold text-slate-800">
                    <span>🇬🇧</span> Section Description (English)
                  </Label>
                  <Textarea
                    rows={3}
                    value={homepageEn.specialties?.description || ""}
                    onChange={(e) =>
                      setHomepageEn({
                        ...homepageEn,
                        specialties: {
                          ...homepageEn.specialties,
                          description: e.target.value,
                        },
                      })
                    }
                    className="text-xs leading-relaxed"
                  />
                </div>
                <div className="space-y-2">
                  <Label className="text-xs font-bold text-slate-800">
                    <span>🇮🇳</span> Section Description (Hindi)
                  </Label>
                  <Textarea
                    rows={3}
                    value={homepageHi.specialties?.description || ""}
                    onChange={(e) =>
                      setHomepageHi({
                        ...homepageHi,
                        specialties: {
                          ...homepageHi.specialties,
                          description: e.target.value,
                        },
                      })
                    }
                    className="text-xs leading-relaxed"
                  />
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* ============================================================== */}
        {/* TAB 4: LEADERSHIP TEAM HEADING                                 */}
        {/* ============================================================== */}
        <TabsContent value="leadership" className="space-y-6">
          <Card className="rounded-2xl border-slate-200/90 shadow-xs">
            <CardHeader className="border-b border-slate-100 pb-4">
              <CardTitle className="text-base font-bold text-slate-900">
                Tab 4: Meet Our Leaders (Leadership Section Heading)
              </CardTitle>
              <CardDescription className="text-xs text-slate-500">
                Manage the leadership section title and intro on the homepage.
              </CardDescription>
            </CardHeader>
            <CardContent className="p-6 space-y-6">
              {/* Heading */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label className="text-xs font-bold text-slate-800">
                    <span>🇬🇧</span> Section Title (English)
                  </Label>
                  <Input
                    value={homepageEn.meetOurLeaders || "Meet Our Leaders"}
                    onChange={(e) =>
                      setHomepageEn({ ...homepageEn, meetOurLeaders: e.target.value })
                    }
                    placeholder="Meet Our Leaders"
                    className="text-xs"
                  />
                </div>
                <div className="space-y-2">
                  <Label className="text-xs font-bold text-slate-800">
                    <span>🇮🇳</span> Section Title (Hindi)
                  </Label>
                  <Input
                    value={homepageHi.meetOurLeaders || "हमारे नेतृत्व से मिलें"}
                    onChange={(e) =>
                      setHomepageHi({ ...homepageHi, meetOurLeaders: e.target.value })
                    }
                    placeholder="हमारे नेतृत्व से मिलें"
                    className="text-xs"
                  />
                </div>
              </div>

              {/* Notice regarding separate module */}
              <div className="p-4 rounded-xl border border-indigo-200 bg-indigo-50/50 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-start gap-3">
                  <UsersIcon className="w-5 h-5 text-indigo-700 shrink-0 mt-0.5" />
                  <div className="space-y-1">
                    <h4 className="text-xs font-bold text-indigo-950">
                      Dedicated Leadership Management Module
                    </h4>
                    <p className="text-[11px] text-indigo-800 leading-relaxed">
                      Doctor leadership profiles, portraits (4:3 card &amp; 4:5 portrait), degrees, speeches, and vision statements are maintained in the dedicated Leadership Module.
                    </p>
                  </div>
                </div>

                <a
                  href="/admin/leadership"
                  className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-indigo-700 hover:bg-indigo-800 text-white text-xs font-semibold shadow-xs transition-colors shrink-0"
                >
                  <Award className="w-4 h-4" /> Manage Leadership Doctors &rarr;
                </a>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* ============================================================== */}
        {/* TAB 5: AYUSHMAN BHARAT SCHEME                                   */}
        {/* ============================================================== */}
        {/* ============================================================== */}
        {/* TAB 5: AYUSHMAN BHARAT SCHEME (PM-JAY)                         */}
        {/* ============================================================== */}
        <TabsContent value="ayushman" className="space-y-6">
          <Card className="rounded-2xl border-slate-200/90 shadow-xs">
            <CardHeader className="border-b border-slate-100 pb-4">
              <CardTitle className="text-base font-bold text-slate-900">
                Tab 5: Pradhan Mantri Ayushman Bharat Yojana (PM-JAY)
              </CardTitle>
              <CardDescription className="text-xs text-slate-500">
                Manage government cashless health scheme card title, dignitary logos, benefits pillars, main overview text, and cashless banner.
              </CardDescription>
            </CardHeader>
            <CardContent className="p-6 space-y-8">
              {/* 1. Section Main Heading */}
              <div className="space-y-4">
                <div className="flex items-center gap-2 pb-2 border-b border-slate-100">
                  <Badge className="bg-[#005670] text-white text-[10px]">1. Main Card Title</Badge>
                  <span className="text-xs text-slate-500 font-medium">Header Title displayed at top center</span>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <Label className="text-xs font-bold text-slate-800">
                      <span>🇬🇧</span> Header Title (English)
                    </Label>
                    <Input
                      value={ayushmanEn.title || ""}
                      onChange={(e) =>
                        setAyushmanEn({ ...ayushmanEn, title: e.target.value })
                      }
                      placeholder="e.g. Ayushman Bharat - PM-JAY Scheme"
                      className="text-xs"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label className="text-xs font-bold text-slate-800">
                      <span>🇮🇳</span> Header Title (Hindi)
                    </Label>
                    <Input
                      value={ayushmanHi.title || ""}
                      onChange={(e) =>
                        setAyushmanHi({ ...ayushmanHi, title: e.target.value })
                      }
                      placeholder="e.g. आयुष्मान भारत - प्रधानमंत्री जन आरोग्य योजना (PM-JAY)"
                      className="text-xs"
                    />
                  </div>
                </div>
              </div>

              {/* 2. Dignitary Photos & Scheme Logos */}
              <div className="space-y-4">
                <div className="flex items-center gap-2 pb-2 border-b border-slate-100">
                  <Badge className="bg-[#007b9c] text-white text-[10px]">2. Dignitary Portraits &amp; Government Logos</Badge>
                  <span className="text-xs text-slate-500 font-medium">Rendered circular in header bar</span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
                  <div className="p-4 rounded-xl border border-slate-200 bg-slate-50/50 space-y-2">
                    <ImageKitUploader
                      label="PM-JAY Scheme Logo (Left 1)"
                      value={ayushmanEn.images?.pmjay || "/insurance-companies/PMJAY.png"}
                      onChange={(val) => {
                        const url = typeof val === "string" ? val : val?.url || "";
                        setAyushmanEn({
                          ...ayushmanEn,
                          images: { ...(ayushmanEn.images || {}), pmjay: url },
                        });
                        setAyushmanHi({
                          ...ayushmanHi,
                          images: { ...(ayushmanHi.images || {}), pmjay: url },
                        });
                      }}
                      folder="/hospital-cms/schemes"
                      accept="image/*"
                      helperText="Official PM-JAY seal logo"
                      compact={true}
                    />
                  </div>

                  <div className="p-4 rounded-xl border border-slate-200 bg-slate-50/50 space-y-2">
                    <ImageKitUploader
                      label="Prime Minister Photo (Left 2)"
                      value={ayushmanEn.images?.modi || "/MODI.png"}
                      onChange={(val) => {
                        const url = typeof val === "string" ? val : val?.url || "";
                        setAyushmanEn({
                          ...ayushmanEn,
                          images: { ...(ayushmanEn.images || {}), modi: url },
                        });
                        setAyushmanHi({
                          ...ayushmanHi,
                          images: { ...(ayushmanHi.images || {}), modi: url },
                        });
                      }}
                      folder="/hospital-cms/schemes"
                      accept="image/*"
                      helperText="Hon'ble PM Narendra Modi portrait"
                      compact={true}
                    />
                  </div>

                  <div className="p-4 rounded-xl border border-slate-200 bg-slate-50/50 space-y-2">
                    <ImageKitUploader
                      label="Chief Minister Photo (Right)"
                      value={ayushmanEn.images?.yogi || "/Oggy.jpg"}
                      onChange={(val) => {
                        const url = typeof val === "string" ? val : val?.url || "";
                        setAyushmanEn({
                          ...ayushmanEn,
                          images: { ...(ayushmanEn.images || {}), yogi: url },
                        });
                        setAyushmanHi({
                          ...ayushmanHi,
                          images: { ...(ayushmanHi.images || {}), yogi: url },
                        });
                      }}
                      folder="/hospital-cms/schemes"
                      accept="image/*"
                      helperText="Hon'ble CM Yogi Adityanath portrait"
                      compact={true}
                    />
                  </div>
                </div>
              </div>

              {/* 3. Ayushman Golden Card Showcase Image */}
              <div className="space-y-4">
                <div className="flex items-center gap-2 pb-2 border-b border-slate-100">
                  <Badge className="bg-emerald-700 text-white text-[10px]">3. Ayushman Golden Card Image</Badge>
                  <span className="text-xs text-slate-500 font-medium">Displayed prominently on the left column</span>
                </div>
                <div className="p-4 rounded-xl border border-slate-200 bg-slate-50/50 max-w-xl">
                  <ImageKitUploader
                    label="Ayushman Golden Card Graphic"
                    value={ayushmanEn.images?.cardImage || "/Ayushman-Card.jpg"}
                    onChange={(val) => {
                      const url = typeof val === "string" ? val : val?.url || "";
                      setAyushmanEn({
                        ...ayushmanEn,
                        images: { ...(ayushmanEn.images || {}), cardImage: url },
                      });
                      setAyushmanHi({
                        ...ayushmanHi,
                        images: { ...(ayushmanHi.images || {}), cardImage: url },
                      });
                    }}
                    folder="/hospital-cms/schemes"
                    accept="image/*"
                    helperText="High-res graphic of the Ayushman Golden Card"
                    compact={true}
                  />
                </div>
              </div>

              {/* 4. Benefits Section (Two Key Pillars) */}
              <div className="space-y-4">
                <div className="flex items-center gap-2 pb-2 border-b border-slate-100">
                  <Badge className="bg-indigo-700 text-white text-[10px]">4. Scheme Benefits (Pillars)</Badge>
                  <span className="text-xs text-slate-500 font-medium">Two key benefit cards next to card image</span>
                </div>

                {/* Benefits Main Title */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pb-2">
                  <div className="space-y-2">
                    <Label className="text-xs font-bold text-slate-800">
                      <span>🇬🇧</span> Benefits Heading (English)
                    </Label>
                    <Input
                      value={ayushmanEn.benefits?.title || ""}
                      onChange={(e) =>
                        setAyushmanEn({
                          ...ayushmanEn,
                          benefits: { ...(ayushmanEn.benefits || {}), title: e.target.value },
                        })
                      }
                      placeholder="e.g. Benefits of Ayushman Bharat"
                      className="text-xs"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label className="text-xs font-bold text-slate-800">
                      <span>🇮🇳</span> Benefits Heading (Hindi)
                    </Label>
                    <Input
                      value={ayushmanHi.benefits?.title || ""}
                      onChange={(e) =>
                        setAyushmanHi({
                          ...ayushmanHi,
                          benefits: { ...(ayushmanHi.benefits || {}), title: e.target.value },
                        })
                      }
                      placeholder="e.g. आयुष्मान भारत योजना के लाभ"
                      className="text-xs"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Pillar 1: What is Ayushman Bharat */}
                  <div className="p-4 rounded-xl border border-slate-200 bg-slate-50/50 space-y-3">
                    <span className="text-xs font-bold text-slate-700">Pillar 1: What Is Ayushman Bharat?</span>
                    <div className="space-y-1">
                      <Label className="text-[11px] font-semibold text-slate-600">🇬🇧 Title (EN)</Label>
                      <Input
                        value={ayushmanEn.benefits?.whatIs?.title || ""}
                        onChange={(e) =>
                          setAyushmanEn({
                            ...ayushmanEn,
                            benefits: {
                              ...(ayushmanEn.benefits || {}),
                              whatIs: { ...(ayushmanEn.benefits?.whatIs || {}), title: e.target.value },
                            },
                          })
                        }
                        className="text-xs bg-white"
                      />
                    </div>
                    <div className="space-y-1">
                      <Label className="text-[11px] font-semibold text-slate-600">🇬🇧 Description (EN)</Label>
                      <Textarea
                        rows={3}
                        value={ayushmanEn.benefits?.whatIs?.description || ""}
                        onChange={(e) =>
                          setAyushmanEn({
                            ...ayushmanEn,
                            benefits: {
                              ...(ayushmanEn.benefits || {}),
                              whatIs: { ...(ayushmanEn.benefits?.whatIs || {}), description: e.target.value },
                            },
                          })
                        }
                        className="text-xs bg-white"
                      />
                    </div>
                    <div className="space-y-1 pt-2 border-t border-slate-200">
                      <Label className="text-[11px] font-semibold text-slate-600">🇮🇳 Title (HI)</Label>
                      <Input
                        value={ayushmanHi.benefits?.whatIs?.title || ""}
                        onChange={(e) =>
                          setAyushmanHi({
                            ...ayushmanHi,
                            benefits: {
                              ...(ayushmanHi.benefits || {}),
                              whatIs: { ...(ayushmanHi.benefits?.whatIs || {}), title: e.target.value },
                            },
                          })
                        }
                        className="text-xs bg-white"
                      />
                    </div>
                    <div className="space-y-1">
                      <Label className="text-[11px] font-semibold text-slate-600">🇮🇳 Description (HI)</Label>
                      <Textarea
                        rows={3}
                        value={ayushmanHi.benefits?.whatIs?.description || ""}
                        onChange={(e) =>
                          setAyushmanHi({
                            ...ayushmanHi,
                            benefits: {
                              ...(ayushmanHi.benefits || {}),
                              whatIs: { ...(ayushmanHi.benefits?.whatIs || {}), description: e.target.value },
                            },
                          })
                        }
                        className="text-xs bg-white"
                      />
                    </div>
                  </div>

                  {/* Pillar 2: Availing Benefits */}
                  <div className="p-4 rounded-xl border border-slate-200 bg-slate-50/50 space-y-3">
                    <span className="text-xs font-bold text-slate-700">Pillar 2: How to Avail Benefits</span>
                    <div className="space-y-1">
                      <Label className="text-[11px] font-semibold text-slate-600">🇬🇧 Title (EN)</Label>
                      <Input
                        value={ayushmanEn.benefits?.availing?.title || ""}
                        onChange={(e) =>
                          setAyushmanEn({
                            ...ayushmanEn,
                            benefits: {
                              ...(ayushmanEn.benefits || {}),
                              availing: { ...(ayushmanEn.benefits?.availing || {}), title: e.target.value },
                            },
                          })
                        }
                        className="text-xs bg-white"
                      />
                    </div>
                    <div className="space-y-1">
                      <Label className="text-[11px] font-semibold text-slate-600">🇬🇧 Description (EN)</Label>
                      <Textarea
                        rows={3}
                        value={ayushmanEn.benefits?.availing?.description || ""}
                        onChange={(e) =>
                          setAyushmanEn({
                            ...ayushmanEn,
                            benefits: {
                              ...(ayushmanEn.benefits || {}),
                              availing: { ...(ayushmanEn.benefits?.availing || {}), description: e.target.value },
                            },
                          })
                        }
                        className="text-xs bg-white"
                      />
                    </div>
                    <div className="space-y-1 pt-2 border-t border-slate-200">
                      <Label className="text-[11px] font-semibold text-slate-600">🇮🇳 Title (HI)</Label>
                      <Input
                        value={ayushmanHi.benefits?.availing?.title || ""}
                        onChange={(e) =>
                          setAyushmanHi({
                            ...ayushmanHi,
                            benefits: {
                              ...(ayushmanHi.benefits || {}),
                              availing: { ...(ayushmanHi.benefits?.availing || {}), title: e.target.value },
                            },
                          })
                        }
                        className="text-xs bg-white"
                      />
                    </div>
                    <div className="space-y-1">
                      <Label className="text-[11px] font-semibold text-slate-600">🇮🇳 Description (HI)</Label>
                      <Textarea
                        rows={3}
                        value={ayushmanHi.benefits?.availing?.description || ""}
                        onChange={(e) =>
                          setAyushmanHi({
                            ...ayushmanHi,
                            benefits: {
                              ...(ayushmanHi.benefits || {}),
                              availing: { ...(ayushmanHi.benefits?.availing || {}), description: e.target.value },
                            },
                          })
                        }
                        className="text-xs bg-white"
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* 5. Full Width Comprehensive Paragraph */}
              <div className="space-y-4">
                <div className="flex items-center gap-2 pb-2 border-b border-slate-100">
                  <Badge className="bg-slate-700 text-white text-[10px]">5. Main Comprehensive Paragraph</Badge>
                  <span className="text-xs text-slate-500 font-medium">Rendered as full width justified text</span>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <Label className="text-xs font-bold text-slate-800">
                      <span>🇬🇧</span> Full Scheme Paragraph (English)
                    </Label>
                    <Textarea
                      rows={5}
                      value={ayushmanEn.description || ""}
                      onChange={(e) =>
                        setAyushmanEn({ ...ayushmanEn, description: e.target.value })
                      }
                      placeholder="Detailed explanation of cashless coverage and treatments under PM-JAY at Synergy Hospital..."
                      className="text-xs leading-relaxed"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label className="text-xs font-bold text-slate-800">
                      <span>🇮🇳</span> Full Scheme Paragraph (Hindi)
                    </Label>
                    <Textarea
                      rows={5}
                      value={ayushmanHi.description || ""}
                      onChange={(e) =>
                        setAyushmanHi({ ...ayushmanHi, description: e.target.value })
                      }
                      placeholder="सिनर्जी अस्पताल में आयुष्मान भारत योजना के अंतर्गत कैशलेस इलाज का विस्तृत विवरण..."
                      className="text-xs leading-relaxed"
                    />
                  </div>
                </div>
              </div>

              {/* 6. Cashless Banner (Get Covered) */}
              <div className="space-y-4">
                <div className="flex items-center gap-2 pb-2 border-b border-slate-100">
                  <Badge className="bg-blue-800 text-white text-[10px]">6. Bottom Cashless CTA Banner</Badge>
                  <span className="text-xs text-slate-500 font-medium">Dark blue gradient banner at card footer</span>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="p-4 rounded-xl border border-slate-200 bg-blue-50/20 space-y-3">
                    <span className="text-xs font-bold text-blue-900">🇬🇧 English Banner Text</span>
                    <div className="space-y-1">
                      <Label className="text-[11px] font-semibold text-slate-600">Banner Heading</Label>
                      <Input
                        value={ayushmanEn.getCovered?.title || ""}
                        onChange={(e) =>
                          setAyushmanEn({
                            ...ayushmanEn,
                            getCovered: { ...(ayushmanEn.getCovered || {}), title: e.target.value },
                          })
                        }
                        placeholder="e.g. Get 100% Cashless Treatment"
                        className="text-xs bg-white"
                      />
                    </div>
                    <div className="space-y-1">
                      <Label className="text-[11px] font-semibold text-slate-600">Banner Subtitle / Description</Label>
                      <Textarea
                        rows={3}
                        value={ayushmanEn.getCovered?.description || ""}
                        onChange={(e) =>
                          setAyushmanEn({
                            ...ayushmanEn,
                            getCovered: { ...(ayushmanEn.getCovered || {}), description: e.target.value },
                          })
                        }
                        placeholder="e.g. Bring your Ayushman Golden Card and Aadhaar card to the Ayushman Helpdesk..."
                        className="text-xs bg-white"
                      />
                    </div>
                  </div>

                  <div className="p-4 rounded-xl border border-slate-200 bg-blue-50/20 space-y-3">
                    <span className="text-xs font-bold text-blue-900">🇮🇳 Hindi Banner Text</span>
                    <div className="space-y-1">
                      <Label className="text-[11px] font-semibold text-slate-600">Banner Heading</Label>
                      <Input
                        value={ayushmanHi.getCovered?.title || ""}
                        onChange={(e) =>
                          setAyushmanHi({
                            ...ayushmanHi,
                            getCovered: { ...(ayushmanHi.getCovered || {}), title: e.target.value },
                          })
                        }
                        placeholder="e.g. 100% कैशलेस इलाज प्राप्त करें"
                        className="text-xs bg-white"
                      />
                    </div>
                    <div className="space-y-1">
                      <Label className="text-[11px] font-semibold text-slate-600">Banner Subtitle / Description</Label>
                      <Textarea
                        rows={3}
                        value={ayushmanHi.getCovered?.description || ""}
                        onChange={(e) =>
                          setAyushmanHi({
                            ...ayushmanHi,
                            getCovered: { ...(ayushmanHi.getCovered || {}), description: e.target.value },
                          })
                        }
                        placeholder="e.g. अपना आयुष्मान गोल्डन कार्ड और आधार कार्ड सिनर्जी हेल्पडेस्क पर लाएं..."
                        className="text-xs bg-white"
                      />
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* ============================================================== */}
        {/* TAB 6: MEDIA GALLERY MARQUEE                                   */}
        {/* ============================================================== */}
        <TabsContent value="gallery" className="space-y-6">
          <Card className="rounded-2xl border-slate-200/90 shadow-xs">
            <CardHeader className="border-b border-slate-100 pb-4">
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="text-base font-bold text-slate-900">
                    Tab 6: Media Gallery Marquee
                  </CardTitle>
                  <CardDescription className="text-xs text-slate-500 mt-0.5">
                    Manage the continuous sliding marquee. Only media images/videos are rendered on cards.
                  </CardDescription>
                </div>
                <Button
                  onClick={addGalleryItem}
                  className="bg-teal-700 hover:bg-teal-800 text-white text-xs gap-1.5"
                >
                  <Plus className="w-4 h-4" /> Add Gallery Image
                </Button>
              </div>
            </CardHeader>
            <CardContent className="p-6 space-y-6">
              {/* Headings */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pb-4 border-b border-slate-100">
                <div className="space-y-2">
                  <Label className="text-xs font-bold text-slate-800">
                    <span>🇬🇧</span> Gallery Heading (English)
                  </Label>
                  <Input
                    value={homepageEn.GalleryMarquee?.mediaGallery || ""}
                    onChange={(e) =>
                      setHomepageEn({
                        ...homepageEn,
                        GalleryMarquee: {
                          ...homepageEn.GalleryMarquee,
                          mediaGallery: e.target.value,
                        },
                      })
                    }
                    className="text-xs"
                  />
                </div>
                <div className="space-y-2">
                  <Label className="text-xs font-bold text-slate-800">
                    <span>🇮🇳</span> Gallery Heading (Hindi)
                  </Label>
                  <Input
                    value={homepageHi.GalleryMarquee?.mediaGallery || ""}
                    onChange={(e) =>
                      setHomepageHi({
                        ...homepageHi,
                        GalleryMarquee: {
                          ...homepageHi.GalleryMarquee,
                          mediaGallery: e.target.value,
                        },
                      })
                    }
                    className="text-xs"
                  />
                </div>
              </div>

              {/* Subtitle */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pb-4 border-b border-slate-100">
                <div className="space-y-2">
                  <Label className="text-xs font-bold text-slate-800">
                    <span>🇬🇧</span> Subtitle (English)
                  </Label>
                  <Textarea
                    rows={2}
                    value={homepageEn.GalleryMarquee?.subtitle || ""}
                    onChange={(e) =>
                      setHomepageEn({
                        ...homepageEn,
                        GalleryMarquee: {
                          ...homepageEn.GalleryMarquee,
                          subtitle: e.target.value,
                        },
                      })
                    }
                    className="text-xs"
                  />
                </div>
                <div className="space-y-2">
                  <Label className="text-xs font-bold text-slate-800">
                    <span>🇮🇳</span> Subtitle (Hindi)
                  </Label>
                  <Textarea
                    rows={2}
                    value={homepageHi.GalleryMarquee?.subtitle || ""}
                    onChange={(e) =>
                      setHomepageHi({
                        ...homepageHi,
                        GalleryMarquee: {
                          ...homepageHi.GalleryMarquee,
                          subtitle: e.target.value,
                        },
                      })
                    }
                    className="text-xs"
                  />
                </div>
              </div>

              {/* Gallery Items Grid (Images Only) */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-600">
                    Active Sliding Marquee Cards ({galleryItems.length})
                  </h3>
                  <span className="text-[11px] text-slate-400">
                    Only media is rendered on the marquee reel (titles &amp; categories are omitted for clean presentation)
                  </span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                  {galleryItems.map((item, idx) => (
                    <div
                      key={idx}
                      className="p-4 rounded-xl border border-slate-200 bg-white shadow-xs space-y-3 relative group hover:border-teal-400 transition-all"
                    >
                      <div className="flex items-center justify-between">
                        <Badge variant="outline" className="text-[10px] bg-slate-50 font-mono">
                          Card #{idx + 1}
                        </Badge>
                        <button
                          onClick={() => removeGalleryItem(idx)}
                          className="text-rose-500 hover:text-rose-700 p-1 rounded hover:bg-rose-50 transition-colors"
                          title="Delete marquee card"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      {/* Image / Video Media Uploader */}
                      <ImageKitUploader
                        label="Marquee Media"
                        value={item.image}
                        onChange={(val) => {
                          const updated = [...galleryItems];
                          updated[idx].image = typeof val === "string" ? val : val?.url || "";
                          setGalleryItems(updated);
                        }}
                        folder="/hospital-cms/gallery"
                        accept="image/*,video/*"
                        helperText="Aspect 4:5 image or short video"
                        compact={true}
                      />
                    </div>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* ============================================================== */}
        {/* TAB 7: HOSPITAL HIGHLIGHTS & STATS                             */}
        {/* ============================================================== */}
        <TabsContent value="highlights" className="space-y-6">
          <Card className="rounded-2xl border-slate-200/90 shadow-xs">
            <CardHeader className="border-b border-slate-100 pb-4">
              <CardTitle className="text-base font-bold text-slate-900">
                Tab 7: Hospital Highlights &amp; Clinical Impact Metrics
              </CardTitle>
              <CardDescription className="text-xs text-slate-500">
                Manage the section title, overview description, and all 6 key clinical impact cards in both English and Hindi.
              </CardDescription>
            </CardHeader>
            <CardContent className="p-6 space-y-8">
              {/* 1. Section Title & Description */}
              <div className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pb-4 border-b border-slate-100">
                  <div className="space-y-2">
                    <Label className="text-xs font-bold text-slate-800">
                      <span>🇬🇧</span> Section Title (English)
                    </Label>
                    <Input
                      value={homepageEn.TestimonialCards?.title || ""}
                      onChange={(e) =>
                        setHomepageEn({
                          ...homepageEn,
                          TestimonialCards: {
                            ...homepageEn.TestimonialCards,
                            title: e.target.value,
                          },
                        })
                      }
                      placeholder="e.g. Transforming Lives Through Healthcare Excellence"
                      className="text-xs"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label className="text-xs font-bold text-slate-800">
                      <span>🇮🇳</span> Section Title (Hindi)
                    </Label>
                    <Input
                      value={homepageHi.TestimonialCards?.title || ""}
                      onChange={(e) =>
                        setHomepageHi({
                          ...homepageHi,
                          TestimonialCards: {
                            ...homepageHi.TestimonialCards,
                            title: e.target.value,
                          },
                        })
                      }
                      placeholder="e.g. स्वास्थ्य सेवा उत्कृष्टता के माध्यम से जीवन में सकारात्मक बदलाव"
                      className="text-xs"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pb-4 border-b border-slate-100">
                  <div className="space-y-2">
                    <Label className="text-xs font-bold text-slate-800">
                      <span>🇬🇧</span> Section Description (English)
                    </Label>
                    <Textarea
                      rows={3}
                      value={homepageEn.TestimonialCards?.description || ""}
                      onChange={(e) =>
                        setHomepageEn({
                          ...homepageEn,
                          TestimonialCards: {
                            ...homepageEn.TestimonialCards,
                            description: e.target.value,
                          },
                        })
                      }
                      placeholder="Synergy Super-specialty Hospital and Cancer Institute is committed to delivering exceptional healthcare..."
                      className="text-xs leading-relaxed"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label className="text-xs font-bold text-slate-800">
                      <span>🇮🇳</span> Section Description (Hindi)
                    </Label>
                    <Textarea
                      rows={3}
                      value={homepageHi.TestimonialCards?.description || ""}
                      onChange={(e) =>
                        setHomepageHi({
                          ...homepageHi,
                          TestimonialCards: {
                            ...homepageHi.TestimonialCards,
                            description: e.target.value,
                          },
                        })
                      }
                      placeholder="सिनर्जी सुपर-स्पेशलिटी हॉस्पिटल एवं कैंसर संस्थान विश्वस्तरीय स्वास्थ्य सेवाएं प्रदान करने के लिए प्रतिबद्ध है..."
                      className="text-xs leading-relaxed"
                    />
                  </div>
                </div>
              </div>

              {/* 2. All 6 Stat Highlights Cards */}
              <div className="space-y-4">
                <div className="flex items-center justify-between pb-2 border-b border-slate-100">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700">
                    6 Clinical Impact Cards (Number, Title &amp; Description)
                  </h3>
                  <span className="text-[11px] text-slate-400">
                    Feed directly into TestimonialCards &amp; hospitalHighlights hook
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Card 1: Patients Treated */}
                  <div className="p-4 rounded-xl border border-slate-200 bg-teal-50/20 space-y-3">
                    <div className="flex items-center justify-between">
                      <Badge className="bg-teal-700 text-white text-[10px]">1. 👩🏻‍⚕️ Patients Treated</Badge>
                      <span className="text-[10px] text-slate-400 font-mono">patientsTreated</span>
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <Label className="text-[10px] font-semibold text-slate-600">🇬🇧 Number</Label>
                        <Input
                          value={highlightsEn.patientsTreated?.number || "1,00,000+"}
                          onChange={(e) =>
                            setHighlightsEn({
                              ...highlightsEn,
                              patientsTreated: { ...(highlightsEn.patientsTreated || {}), number: e.target.value },
                            })
                          }
                          className="text-xs font-bold bg-white h-8"
                        />
                      </div>
                      <div>
                        <Label className="text-[10px] font-semibold text-slate-600">🇮🇳 Number (HI)</Label>
                        <Input
                          value={highlightsHi.patientsTreated?.number || highlightsEn.patientsTreated?.number || "1,00,000+"}
                          onChange={(e) =>
                            setHighlightsHi({
                              ...highlightsHi,
                              patientsTreated: { ...(highlightsHi.patientsTreated || {}), number: e.target.value },
                            })
                          }
                          className="text-xs font-bold bg-white h-8"
                        />
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <Label className="text-[10px] font-semibold text-slate-600">🇬🇧 Title (EN)</Label>
                        <Input
                          value={highlightsEn.patientsTreated?.title || ""}
                          onChange={(e) =>
                            setHighlightsEn({
                              ...highlightsEn,
                              patientsTreated: { ...(highlightsEn.patientsTreated || {}), title: e.target.value },
                            })
                          }
                          className="text-xs bg-white h-8"
                        />
                      </div>
                      <div>
                        <Label className="text-[10px] font-semibold text-slate-600">🇮🇳 Title (HI)</Label>
                        <Input
                          value={highlightsHi.patientsTreated?.title || ""}
                          onChange={(e) =>
                            setHighlightsHi({
                              ...highlightsHi,
                              patientsTreated: { ...(highlightsHi.patientsTreated || {}), title: e.target.value },
                            })
                          }
                          className="text-xs bg-white h-8"
                        />
                      </div>
                    </div>
                    <div className="space-y-1">
                      <Label className="text-[10px] font-semibold text-slate-600">🇬🇧 Description (EN)</Label>
                      <Textarea
                        rows={2}
                        value={highlightsEn.patientsTreated?.description || ""}
                        onChange={(e) =>
                          setHighlightsEn({
                            ...highlightsEn,
                            patientsTreated: { ...(highlightsEn.patientsTreated || {}), description: e.target.value },
                          })
                        }
                        className="text-xs bg-white"
                      />
                    </div>
                    <div className="space-y-1">
                      <Label className="text-[10px] font-semibold text-slate-600">🇮🇳 Description (HI)</Label>
                      <Textarea
                        rows={2}
                        value={highlightsHi.patientsTreated?.description || ""}
                        onChange={(e) =>
                          setHighlightsHi({
                            ...highlightsHi,
                            patientsTreated: { ...(highlightsHi.patientsTreated || {}), description: e.target.value },
                          })
                        }
                        className="text-xs bg-white"
                      />
                    </div>
                  </div>

                  {/* Card 2: Successful Surgeries */}
                  <div className="p-4 rounded-xl border border-slate-200 bg-blue-50/20 space-y-3">
                    <div className="flex items-center justify-between">
                      <Badge className="bg-blue-700 text-white text-[10px]">2. 🪡 Successful Surgeries</Badge>
                      <span className="text-[10px] text-slate-400 font-mono">successfulSurgeries</span>
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <Label className="text-[10px] font-semibold text-slate-600">🇬🇧 Number</Label>
                        <Input
                          value={highlightsEn.successfulSurgeries?.number || "15,000+"}
                          onChange={(e) =>
                            setHighlightsEn({
                              ...highlightsEn,
                              successfulSurgeries: { ...(highlightsEn.successfulSurgeries || {}), number: e.target.value },
                            })
                          }
                          className="text-xs font-bold bg-white h-8"
                        />
                      </div>
                      <div>
                        <Label className="text-[10px] font-semibold text-slate-600">🇮🇳 Number (HI)</Label>
                        <Input
                          value={highlightsHi.successfulSurgeries?.number || highlightsEn.successfulSurgeries?.number || "15,000+"}
                          onChange={(e) =>
                            setHighlightsHi({
                              ...highlightsHi,
                              successfulSurgeries: { ...(highlightsHi.successfulSurgeries || {}), number: e.target.value },
                            })
                          }
                          className="text-xs font-bold bg-white h-8"
                        />
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <Label className="text-[10px] font-semibold text-slate-600">🇬🇧 Title (EN)</Label>
                        <Input
                          value={highlightsEn.successfulSurgeries?.title || ""}
                          onChange={(e) =>
                            setHighlightsEn({
                              ...highlightsEn,
                              successfulSurgeries: { ...(highlightsEn.successfulSurgeries || {}), title: e.target.value },
                            })
                          }
                          className="text-xs bg-white h-8"
                        />
                      </div>
                      <div>
                        <Label className="text-[10px] font-semibold text-slate-600">🇮🇳 Title (HI)</Label>
                        <Input
                          value={highlightsHi.successfulSurgeries?.title || ""}
                          onChange={(e) =>
                            setHighlightsHi({
                              ...highlightsHi,
                              successfulSurgeries: { ...(highlightsHi.successfulSurgeries || {}), title: e.target.value },
                            })
                          }
                          className="text-xs bg-white h-8"
                        />
                      </div>
                    </div>
                    <div className="space-y-1">
                      <Label className="text-[10px] font-semibold text-slate-600">🇬🇧 Description (EN)</Label>
                      <Textarea
                        rows={2}
                        value={highlightsEn.successfulSurgeries?.description || ""}
                        onChange={(e) =>
                          setHighlightsEn({
                            ...highlightsEn,
                            successfulSurgeries: { ...(highlightsEn.successfulSurgeries || {}), description: e.target.value },
                          })
                        }
                        className="text-xs bg-white"
                      />
                    </div>
                    <div className="space-y-1">
                      <Label className="text-[10px] font-semibold text-slate-600">🇮🇳 Description (HI)</Label>
                      <Textarea
                        rows={2}
                        value={highlightsHi.successfulSurgeries?.description || ""}
                        onChange={(e) =>
                          setHighlightsHi({
                            ...highlightsHi,
                            successfulSurgeries: { ...(highlightsHi.successfulSurgeries || {}), description: e.target.value },
                          })
                        }
                        className="text-xs bg-white"
                      />
                    </div>
                  </div>

                  {/* Card 3: Centres of Excellence */}
                  <div className="p-4 rounded-xl border border-slate-200 bg-purple-50/20 space-y-3">
                    <div className="flex items-center justify-between">
                      <Badge className="bg-purple-700 text-white text-[10px]">3. 🏥 Departments of Excellence</Badge>
                      <span className="text-[10px] text-slate-400 font-mono">departmentsOfExcellence</span>
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <Label className="text-[10px] font-semibold text-slate-600">🇬🇧 Number</Label>
                        <Input
                          value={highlightsEn.departmentsOfExcellence?.number || "25+"}
                          onChange={(e) =>
                            setHighlightsEn({
                              ...highlightsEn,
                              departmentsOfExcellence: { ...(highlightsEn.departmentsOfExcellence || {}), number: e.target.value },
                            })
                          }
                          className="text-xs font-bold bg-white h-8"
                        />
                      </div>
                      <div>
                        <Label className="text-[10px] font-semibold text-slate-600">🇮🇳 Number (HI)</Label>
                        <Input
                          value={highlightsHi.departmentsOfExcellence?.number || highlightsEn.departmentsOfExcellence?.number || "25+"}
                          onChange={(e) =>
                            setHighlightsHi({
                              ...highlightsHi,
                              departmentsOfExcellence: { ...(highlightsHi.departmentsOfExcellence || {}), number: e.target.value },
                            })
                          }
                          className="text-xs font-bold bg-white h-8"
                        />
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <Label className="text-[10px] font-semibold text-slate-600">🇬🇧 Title (EN)</Label>
                        <Input
                          value={highlightsEn.departmentsOfExcellence?.title || ""}
                          onChange={(e) =>
                            setHighlightsEn({
                              ...highlightsEn,
                              departmentsOfExcellence: { ...(highlightsEn.departmentsOfExcellence || {}), title: e.target.value },
                            })
                          }
                          className="text-xs bg-white h-8"
                        />
                      </div>
                      <div>
                        <Label className="text-[10px] font-semibold text-slate-600">🇮🇳 Title (HI)</Label>
                        <Input
                          value={highlightsHi.departmentsOfExcellence?.title || ""}
                          onChange={(e) =>
                            setHighlightsHi({
                              ...highlightsHi,
                              departmentsOfExcellence: { ...(highlightsHi.departmentsOfExcellence || {}), title: e.target.value },
                            })
                          }
                          className="text-xs bg-white h-8"
                        />
                      </div>
                    </div>
                    <div className="space-y-1">
                      <Label className="text-[10px] font-semibold text-slate-600">🇬🇧 Description (EN)</Label>
                      <Textarea
                        rows={2}
                        value={highlightsEn.departmentsOfExcellence?.description || ""}
                        onChange={(e) =>
                          setHighlightsEn({
                            ...highlightsEn,
                            departmentsOfExcellence: { ...(highlightsEn.departmentsOfExcellence || {}), description: e.target.value },
                          })
                        }
                        className="text-xs bg-white"
                      />
                    </div>
                    <div className="space-y-1">
                      <Label className="text-[10px] font-semibold text-slate-600">🇮🇳 Description (HI)</Label>
                      <Textarea
                        rows={2}
                        value={highlightsHi.departmentsOfExcellence?.description || ""}
                        onChange={(e) =>
                          setHighlightsHi({
                            ...highlightsHi,
                            departmentsOfExcellence: { ...(highlightsHi.departmentsOfExcellence || {}), description: e.target.value },
                          })
                        }
                        className="text-xs bg-white"
                      />
                    </div>
                  </div>

                  {/* Card 4: Cancer Cases Treated */}
                  <div className="p-4 rounded-xl border border-slate-200 bg-rose-50/20 space-y-3">
                    <div className="flex items-center justify-between">
                      <Badge className="bg-rose-700 text-white text-[10px]">4. 🎗️ Cancer Cases Treated</Badge>
                      <span className="text-[10px] text-slate-400 font-mono">cancerCasesTreated</span>
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <Label className="text-[10px] font-semibold text-slate-600">🇬🇧 Number</Label>
                        <Input
                          value={highlightsEn.cancerCasesTreated?.number || "8,000+"}
                          onChange={(e) =>
                            setHighlightsEn({
                              ...highlightsEn,
                              cancerCasesTreated: { ...(highlightsEn.cancerCasesTreated || {}), number: e.target.value },
                            })
                          }
                          className="text-xs font-bold bg-white h-8"
                        />
                      </div>
                      <div>
                        <Label className="text-[10px] font-semibold text-slate-600">🇮🇳 Number (HI)</Label>
                        <Input
                          value={highlightsHi.cancerCasesTreated?.number || highlightsEn.cancerCasesTreated?.number || "8,000+"}
                          onChange={(e) =>
                            setHighlightsHi({
                              ...highlightsHi,
                              cancerCasesTreated: { ...(highlightsHi.cancerCasesTreated || {}), number: e.target.value },
                            })
                          }
                          className="text-xs font-bold bg-white h-8"
                        />
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <Label className="text-[10px] font-semibold text-slate-600">🇬🇧 Title (EN)</Label>
                        <Input
                          value={highlightsEn.cancerCasesTreated?.title || ""}
                          onChange={(e) =>
                            setHighlightsEn({
                              ...highlightsEn,
                              cancerCasesTreated: { ...(highlightsEn.cancerCasesTreated || {}), title: e.target.value },
                            })
                          }
                          className="text-xs bg-white h-8"
                        />
                      </div>
                      <div>
                        <Label className="text-[10px] font-semibold text-slate-600">🇮🇳 Title (HI)</Label>
                        <Input
                          value={highlightsHi.cancerCasesTreated?.title || ""}
                          onChange={(e) =>
                            setHighlightsHi({
                              ...highlightsHi,
                              cancerCasesTreated: { ...(highlightsHi.cancerCasesTreated || {}), title: e.target.value },
                            })
                          }
                          className="text-xs bg-white h-8"
                        />
                      </div>
                    </div>
                    <div className="space-y-1">
                      <Label className="text-[10px] font-semibold text-slate-600">🇬🇧 Description (EN)</Label>
                      <Textarea
                        rows={2}
                        value={highlightsEn.cancerCasesTreated?.description || ""}
                        onChange={(e) =>
                          setHighlightsEn({
                            ...highlightsEn,
                            cancerCasesTreated: { ...(highlightsEn.cancerCasesTreated || {}), description: e.target.value },
                          })
                        }
                        className="text-xs bg-white"
                      />
                    </div>
                    <div className="space-y-1">
                      <Label className="text-[10px] font-semibold text-slate-600">🇮🇳 Description (HI)</Label>
                      <Textarea
                        rows={2}
                        value={highlightsHi.cancerCasesTreated?.description || ""}
                        onChange={(e) =>
                          setHighlightsHi({
                            ...highlightsHi,
                            cancerCasesTreated: { ...(highlightsHi.cancerCasesTreated || {}), description: e.target.value },
                          })
                        }
                        className="text-xs bg-white"
                      />
                    </div>
                  </div>

                  {/* Card 5: Diagnoses Performed */}
                  <div className="p-4 rounded-xl border border-slate-200 bg-amber-50/20 space-y-3">
                    <div className="flex items-center justify-between">
                      <Badge className="bg-amber-700 text-white text-[10px]">5. 🩺 Diagnoses Performed</Badge>
                      <span className="text-[10px] text-slate-400 font-mono">diagnosesPerformed</span>
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <Label className="text-[10px] font-semibold text-slate-600">🇬🇧 Number</Label>
                        <Input
                          value={highlightsEn.diagnosesPerformed?.number || "50,000+"}
                          onChange={(e) =>
                            setHighlightsEn({
                              ...highlightsEn,
                              diagnosesPerformed: { ...(highlightsEn.diagnosesPerformed || {}), number: e.target.value },
                            })
                          }
                          className="text-xs font-bold bg-white h-8"
                        />
                      </div>
                      <div>
                        <Label className="text-[10px] font-semibold text-slate-600">🇮🇳 Number (HI)</Label>
                        <Input
                          value={highlightsHi.diagnosesPerformed?.number || highlightsEn.diagnosesPerformed?.number || "50,000+"}
                          onChange={(e) =>
                            setHighlightsHi({
                              ...highlightsHi,
                              diagnosesPerformed: { ...(highlightsHi.diagnosesPerformed || {}), number: e.target.value },
                            })
                          }
                          className="text-xs font-bold bg-white h-8"
                        />
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <Label className="text-[10px] font-semibold text-slate-600">🇬🇧 Title (EN)</Label>
                        <Input
                          value={highlightsEn.diagnosesPerformed?.title || ""}
                          onChange={(e) =>
                            setHighlightsEn({
                              ...highlightsEn,
                              diagnosesPerformed: { ...(highlightsEn.diagnosesPerformed || {}), title: e.target.value },
                            })
                          }
                          className="text-xs bg-white h-8"
                        />
                      </div>
                      <div>
                        <Label className="text-[10px] font-semibold text-slate-600">🇮🇳 Title (HI)</Label>
                        <Input
                          value={highlightsHi.diagnosesPerformed?.title || ""}
                          onChange={(e) =>
                            setHighlightsHi({
                              ...highlightsHi,
                              diagnosesPerformed: { ...(highlightsHi.diagnosesPerformed || {}), title: e.target.value },
                            })
                          }
                          className="text-xs bg-white h-8"
                        />
                      </div>
                    </div>
                    <div className="space-y-1">
                      <Label className="text-[10px] font-semibold text-slate-600">🇬🇧 Description (EN)</Label>
                      <Textarea
                        rows={2}
                        value={highlightsEn.diagnosesPerformed?.description || ""}
                        onChange={(e) =>
                          setHighlightsEn({
                            ...highlightsEn,
                            diagnosesPerformed: { ...(highlightsEn.diagnosesPerformed || {}), description: e.target.value },
                          })
                        }
                        className="text-xs bg-white"
                      />
                    </div>
                    <div className="space-y-1">
                      <Label className="text-[10px] font-semibold text-slate-600">🇮🇳 Description (HI)</Label>
                      <Textarea
                        rows={2}
                        value={highlightsHi.diagnosesPerformed?.description || ""}
                        onChange={(e) =>
                          setHighlightsHi({
                            ...highlightsHi,
                            diagnosesPerformed: { ...(highlightsHi.diagnosesPerformed || {}), description: e.target.value },
                          })
                        }
                        className="text-xs bg-white"
                      />
                    </div>
                  </div>

                  {/* Card 6: Lives Saved */}
                  <div className="p-4 rounded-xl border border-slate-200 bg-emerald-50/20 space-y-3">
                    <div className="flex items-center justify-between">
                      <Badge className="bg-emerald-700 text-white text-[10px]">6. ❤️ Lives Saved</Badge>
                      <span className="text-[10px] text-slate-400 font-mono">livesSaved</span>
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <Label className="text-[10px] font-semibold text-slate-600">🇬🇧 Number</Label>
                        <Input
                          value={highlightsEn.livesSaved?.number || "Countless"}
                          onChange={(e) =>
                            setHighlightsEn({
                              ...highlightsEn,
                              livesSaved: { ...(highlightsEn.livesSaved || {}), number: e.target.value },
                            })
                          }
                          className="text-xs font-bold bg-white h-8"
                        />
                      </div>
                      <div>
                        <Label className="text-[10px] font-semibold text-slate-600">🇮🇳 Number (HI)</Label>
                        <Input
                          value={highlightsHi.livesSaved?.number || highlightsEn.livesSaved?.number || "अनगिनत"}
                          onChange={(e) =>
                            setHighlightsHi({
                              ...highlightsHi,
                              livesSaved: { ...(highlightsHi.livesSaved || {}), number: e.target.value },
                            })
                          }
                          className="text-xs font-bold bg-white h-8"
                        />
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <Label className="text-[10px] font-semibold text-slate-600">🇬🇧 Title (EN)</Label>
                        <Input
                          value={highlightsEn.livesSaved?.title || ""}
                          onChange={(e) =>
                            setHighlightsEn({
                              ...highlightsEn,
                              livesSaved: { ...(highlightsEn.livesSaved || {}), title: e.target.value },
                            })
                          }
                          className="text-xs bg-white h-8"
                        />
                      </div>
                      <div>
                        <Label className="text-[10px] font-semibold text-slate-600">🇮🇳 Title (HI)</Label>
                        <Input
                          value={highlightsHi.livesSaved?.title || ""}
                          onChange={(e) =>
                            setHighlightsHi({
                              ...highlightsHi,
                              livesSaved: { ...(highlightsHi.livesSaved || {}), title: e.target.value },
                            })
                          }
                          className="text-xs bg-white h-8"
                        />
                      </div>
                    </div>
                    <div className="space-y-1">
                      <Label className="text-[10px] font-semibold text-slate-600">🇬🇧 Description (EN)</Label>
                      <Textarea
                        rows={2}
                        value={highlightsEn.livesSaved?.description || ""}
                        onChange={(e) =>
                          setHighlightsEn({
                            ...highlightsEn,
                            livesSaved: { ...(highlightsEn.livesSaved || {}), description: e.target.value },
                          })
                        }
                        className="text-xs bg-white"
                      />
                    </div>
                    <div className="space-y-1">
                      <Label className="text-[10px] font-semibold text-slate-600">🇮🇳 Description (HI)</Label>
                      <Textarea
                        rows={2}
                        value={highlightsHi.livesSaved?.description || ""}
                        onChange={(e) =>
                          setHighlightsHi({
                            ...highlightsHi,
                            livesSaved: { ...(highlightsHi.livesSaved || {}), description: e.target.value },
                          })
                        }
                        className="text-xs bg-white"
                      />
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* ============================================================== */}
        {/* TAB 8: WHAT'S NEW AT SYNERGY (VIDEO NEWS SLIDER)               */}
        {/* ============================================================== */}
        <TabsContent value="news" className="space-y-6">
          <Card className="rounded-2xl border-slate-200/90 shadow-xs">
            <CardHeader className="border-b border-slate-100 pb-4">
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="text-base font-bold text-slate-900">
                    Tab 8: What&apos;s New At Synergy (Video News Slider)
                  </CardTitle>
                  <CardDescription className="text-xs text-slate-500 mt-0.5">
                    Direct video upload &amp; media cards. Only inputs that are actually rendered on the slider are shown.
                  </CardDescription>
                </div>
                <Button
                  onClick={addNewsVideo}
                  className="bg-teal-700 hover:bg-teal-800 text-white text-xs gap-1.5"
                >
                  <Plus className="w-4 h-4" /> Add Video News
                </Button>
              </div>
            </CardHeader>
            <CardContent className="p-6 space-y-6">
              {/* Heading */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pb-4 border-b border-slate-100">
                <div className="space-y-2">
                  <Label className="text-xs font-bold text-slate-800">
                    <span>🇬🇧</span> Section Heading (English)
                  </Label>
                  <Input
                    value={homepageEn.NewsSlider?.heading || ""}
                    onChange={(e) =>
                      setHomepageEn({
                        ...homepageEn,
                        NewsSlider: {
                          ...homepageEn.NewsSlider,
                          heading: e.target.value,
                        },
                      })
                    }
                    placeholder="e.g. What's New At Synergy"
                    className="text-xs"
                  />
                </div>
                <div className="space-y-2">
                  <Label className="text-xs font-bold text-slate-800">
                    <span>🇮🇳</span> Section Heading (Hindi)
                  </Label>
                  <Input
                    value={homepageHi.NewsSlider?.heading || ""}
                    onChange={(e) =>
                      setHomepageHi({
                        ...homepageHi,
                        NewsSlider: {
                          ...homepageHi.NewsSlider,
                          heading: e.target.value,
                        },
                      })
                    }
                    placeholder="e.g. सिनर्जी में क्या नया है"
                    className="text-xs"
                  />
                </div>
              </div>

              {/* Video News Cards List */}
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h4 className="text-xs font-bold text-slate-700 uppercase tracking-wider">
                    Active Video News Cards ({newsVideos.length})
                  </h4>
                  <span className="text-[11px] text-slate-400">
                    Upload direct video files (.mp4/.mov) and high-res poster thumbnails
                  </span>
                </div>

                {newsVideos.map((video, index) => (
                  <div
                    key={video.id || index}
                    className="p-5 rounded-2xl border border-slate-200 bg-white shadow-xs space-y-4 relative hover:border-teal-400 transition-all"
                  >
                    {/* Header with Card Number & Delete */}
                    <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                      <div className="flex items-center gap-2">
                        <Badge className="bg-slate-900 text-white text-[11px] font-mono">
                          Video News #{index + 1}
                        </Badge>
                        <span className="text-xs font-semibold text-slate-800 line-clamp-1 max-w-md">
                          {video.titleEn || "Untitled Video"}
                        </span>
                      </div>
                      <button
                        onClick={() => removeNewsVideo(index)}
                        className="text-rose-500 hover:text-rose-700 p-1.5 rounded-lg hover:bg-rose-50 transition-colors"
                        title="Delete video news card"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>

                    {/* Media Uploaders: Video & Poster */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 p-3.5 bg-slate-50/70 rounded-xl border border-slate-100">
                      <div>
                        <ImageKitUploader
                          label="Direct Video File (Plays in Modal)"
                          value={video.videoUrl}
                          onChange={(val) => {
                            const updated = [...newsVideos];
                            updated[index].videoUrl = typeof val === "string" ? val : val?.url || "";
                            setNewsVideos(updated);
                          }}
                          folder="/hospital-cms/news-videos"
                          accept="video/*"
                          helperText="Upload .mp4 / .webm video file or paste video URL"
                          compact={true}
                        />
                      </div>

                      <div>
                        <ImageKitUploader
                          label="Video Poster / Thumbnail"
                          value={video.thumbnail}
                          onChange={(val) => {
                            const updated = [...newsVideos];
                            updated[index].thumbnail = typeof val === "string" ? val : val?.url || "";
                            setNewsVideos(updated);
                          }}
                          folder="/hospital-cms/news-thumbnails"
                          accept="image/*"
                          helperText="Aspect 4:5 card banner image"
                          compact={true}
                        />
                      </div>
                    </div>

                    {/* News Details: Date, Channel, Tag */}
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <div className="space-y-1">
                        <Label className="text-[11px] font-semibold text-slate-600">Publication Date</Label>
                        <Input
                          type="date"
                          value={video.date || ""}
                          onChange={(e) => {
                            const updated = [...newsVideos];
                            updated[index].date = e.target.value;
                            setNewsVideos(updated);
                          }}
                          className="text-xs bg-white h-8"
                        />
                      </div>

                      <div className="space-y-1">
                        <Label className="text-[11px] font-semibold text-slate-600">🇬🇧 Channel / Source (EN)</Label>
                        <Input
                          value={video.channelEn || ""}
                          onChange={(e) => {
                            const updated = [...newsVideos];
                            updated[index].channelEn = e.target.value;
                            setNewsVideos(updated);
                          }}
                          placeholder="e.g. Dainik Jagran"
                          className="text-xs bg-white h-8"
                        />
                      </div>

                      <div className="space-y-1">
                        <Label className="text-[11px] font-semibold text-slate-600">🇮🇳 Channel / Source (HI)</Label>
                        <Input
                          value={video.channelHi || ""}
                          onChange={(e) => {
                            const updated = [...newsVideos];
                            updated[index].channelHi = e.target.value;
                            setNewsVideos(updated);
                          }}
                          placeholder="e.g. दैनिक जागरण"
                          className="text-xs bg-white h-8"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div className="space-y-1">
                        <Label className="text-[11px] font-semibold text-slate-600">🇬🇧 Tag / Category (EN)</Label>
                        <Input
                          value={video.tagEn || ""}
                          onChange={(e) => {
                            const updated = [...newsVideos];
                            updated[index].tagEn = e.target.value;
                            setNewsVideos(updated);
                          }}
                          placeholder="e.g. Cancer Breakthrough"
                          className="text-xs bg-white h-8"
                        />
                      </div>

                      <div className="space-y-1">
                        <Label className="text-[11px] font-semibold text-slate-600">🇮🇳 Tag / Category (HI)</Label>
                        <Input
                          value={video.tagHi || ""}
                          onChange={(e) => {
                            const updated = [...newsVideos];
                            updated[index].tagHi = e.target.value;
                            setNewsVideos(updated);
                          }}
                          placeholder="e.g. कैंसर उपचार"
                          className="text-xs bg-white h-8"
                        />
                      </div>
                    </div>

                    {/* Headline / Title */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      <div className="space-y-1">
                        <Label className="text-[11px] font-semibold text-slate-600">🇬🇧 Headline / Title (EN)</Label>
                        <Input
                          value={video.titleEn || ""}
                          onChange={(e) => {
                            const updated = [...newsVideos];
                            updated[index].titleEn = e.target.value;
                            setNewsVideos(updated);
                          }}
                          placeholder="e.g. Purvaanchal's First Advanced Linear Accelerator Inaugurated"
                          className="text-xs bg-white h-8"
                        />
                      </div>

                      <div className="space-y-1">
                        <Label className="text-[11px] font-semibold text-slate-600">🇮🇳 Headline / Title (HI)</Label>
                        <Input
                          value={video.titleHi || ""}
                          onChange={(e) => {
                            const updated = [...newsVideos];
                            updated[index].titleHi = e.target.value;
                            setNewsVideos(updated);
                          }}
                          placeholder="e.g. सिनर्जी अस्पताल में पूर्वांचल के पहले उन्नत लीनियर एक्सेलेरेटर का उद्घाटन"
                          className="text-xs bg-white h-8"
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* ============================================================== */}
        {/* TAB 9: PATIENT SPEAKS (TESTIMONIALS)                           */}
        {/* ============================================================== */}
        <TabsContent value="testimonials" className="space-y-6">
          <Card className="rounded-2xl border-slate-200/90 shadow-xs">
            <CardHeader className="border-b border-slate-100 pb-4">
              <CardTitle className="text-base font-bold text-slate-900">
                Tab 9: Patient Speaks (Testimonials Section)
              </CardTitle>
              <CardDescription className="text-xs text-slate-500">
                Homepage patient feedback section title. Individual patient recovery stories and video reels are managed in the dedicated Testimonials Module.
              </CardDescription>
            </CardHeader>
            <CardContent className="p-6 space-y-6">
              {/* Section Titles */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pb-4 border-b border-slate-100">
                <div className="space-y-2">
                  <Label className="text-xs font-bold text-slate-800">
                    <span>🇬🇧</span> Section Title (English)
                  </Label>
                  <Input
                    value={homepageEn.PatientTestimonials || "Patient Speaks"}
                    onChange={(e) =>
                      setHomepageEn({
                        ...homepageEn,
                        PatientTestimonials: e.target.value,
                      })
                    }
                    className="text-xs"
                  />
                </div>
                <div className="space-y-2">
                  <Label className="text-xs font-bold text-slate-800">
                    <span>🇮🇳</span> Section Title (Hindi)
                  </Label>
                  <Input
                    value={homepageHi.PatientTestimonials || "मरीजों की जुबानी"}
                    onChange={(e) =>
                      setHomepageHi({
                        ...homepageHi,
                        PatientTestimonials: e.target.value,
                      })
                    }
                    className="text-xs"
                  />
                </div>
              </div>

              {/* Notice linking to Testimonials Module */}
              <div className="p-4 rounded-xl bg-teal-50/70 border border-teal-200 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <Badge className="bg-teal-700 text-white text-[10px]">Dedicated Module</Badge>
                    <h4 className="text-xs font-bold text-teal-900">Patient Testimonials &amp; Video Reels</h4>
                  </div>
                  <p className="text-[11px] text-teal-800 leading-relaxed max-w-2xl">
                    All patient written stories, 5-star reviews, and direct video testimonial reels are managed in the dedicated <strong>Patient Testimonials Module</strong> with drag-and-drop video uploads, ratings, and doctor attribution.
                  </p>
                </div>
                <a
                  href="/admin/testimonials"
                  className="shrink-0 inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-teal-700 hover:bg-teal-800 text-white text-xs font-medium shadow-xs transition-colors"
                >
                  Open Testimonials Module <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* ============================================================== */}
        {/* TAB 10: HOMEPAGE FAQS ACCORDION & Q&A BUILDER                  */}
        {/* ============================================================== */}
        <TabsContent value="faqs" className="space-y-6">
          <Card className="rounded-2xl border-slate-200/90 shadow-xs">
            <CardHeader className="border-b border-slate-100 pb-4">
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="text-base font-bold text-slate-900">
                    Tab 10: Frequently Asked Questions (Homepage FAQs)
                  </CardTitle>
                  <CardDescription className="text-xs text-slate-500 mt-0.5">
                    Manage patient FAQs section heading, subtitle, and individual bilingual questions &amp; answers.
                  </CardDescription>
                </div>
                <Button
                  onClick={addFaqQuestion}
                  className="bg-teal-700 hover:bg-teal-800 text-white text-xs gap-1.5 shadow-sm"
                >
                  <Plus className="w-4 h-4" /> Add FAQ Question
                </Button>
              </div>
            </CardHeader>
            <CardContent className="p-6 space-y-6">
              {/* Section Titles */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label className="text-xs font-bold text-slate-800">
                    <span>🇬🇧</span> FAQs Title (English)
                  </Label>
                  <Input
                    value={homepageEn.FaqsSection?.title || ""}
                    onChange={(e) =>
                      setHomepageEn({
                        ...homepageEn,
                        FaqsSection: {
                          ...homepageEn.FaqsSection,
                          title: e.target.value,
                        },
                      })
                    }
                    placeholder="e.g. Frequently Asked Questions"
                    className="text-xs"
                  />
                </div>
                <div className="space-y-2">
                  <Label className="text-xs font-bold text-slate-800">
                    <span>🇮🇳</span> FAQs Title (Hindi)
                  </Label>
                  <Input
                    value={homepageHi.FaqsSection?.title || ""}
                    onChange={(e) =>
                      setHomepageHi({
                        ...homepageHi,
                        FaqsSection: {
                          ...homepageHi.FaqsSection,
                          title: e.target.value,
                        },
                      })
                    }
                    placeholder="e.g. अक्सर पूछे जाने वाले प्रश्न"
                    className="text-xs"
                  />
                </div>
              </div>

              {/* Subtitles */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pb-4 border-b border-slate-100">
                <div className="space-y-2">
                  <Label className="text-xs font-bold text-slate-800">
                    <span>🇬🇧</span> FAQs Subtitle (English)
                  </Label>
                  <Textarea
                    rows={2}
                    value={homepageEn.FaqsSection?.subtitle || ""}
                    onChange={(e) =>
                      setHomepageEn({
                        ...homepageEn,
                        FaqsSection: {
                          ...homepageEn.FaqsSection,
                          subtitle: e.target.value,
                        },
                      })
                    }
                    placeholder="e.g. Find answers to common questions about our services..."
                    className="text-xs"
                  />
                </div>
                <div className="space-y-2">
                  <Label className="text-xs font-bold text-slate-800">
                    <span>🇮🇳</span> FAQs Subtitle (Hindi)
                  </Label>
                  <Textarea
                    rows={2}
                    value={homepageHi.FaqsSection?.subtitle || ""}
                    onChange={(e) =>
                      setHomepageHi({
                        ...homepageHi,
                        FaqsSection: {
                          ...homepageHi.FaqsSection,
                          subtitle: e.target.value,
                        },
                      })
                    }
                    placeholder="e.g. हमारी सेवाओं और उपचार के संबंध में सामान्य प्रश्नों के उत्तर..."
                    className="text-xs"
                  />
                </div>
              </div>

              {/* FAQ Questions & Answers List */}
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700">
                      Active Questions &amp; Answers ({Object.keys(faqsEn.generalQuestions || {}).length})
                    </h3>
                    <p className="text-[11px] text-slate-400">
                      These questions render in the Homepage FAQ Accordion in real time
                    </p>
                  </div>
                  <Button
                    onClick={addFaqQuestion}
                    variant="outline"
                    size="sm"
                    className="text-xs gap-1 h-8"
                  >
                    <Plus className="w-3.5 h-3.5" /> Add Question
                  </Button>
                </div>

                {Object.keys(faqsEn.generalQuestions || {}).length === 0 ? (
                  <div className="p-8 rounded-xl border border-dashed border-slate-200 text-center space-y-2">
                    <p className="text-xs text-slate-500">No FAQ questions found.</p>
                    <Button onClick={addFaqQuestion} size="sm" className="text-xs bg-teal-700 text-white">
                      <Plus className="w-3.5 h-3.5 mr-1" /> Add Your First FAQ Question
                    </Button>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {Object.keys(faqsEn.generalQuestions || {}).map((key, qIdx) => {
                      const qEn = faqsEn.generalQuestions?.[key] || {};
                      const qHi = faqsHi.generalQuestions?.[key] || {};

                      return (
                        <div
                          key={key}
                          className="p-4 rounded-xl border border-slate-200 bg-white shadow-xs space-y-3 relative hover:border-teal-300 transition-all"
                        >
                          {/* Item Header */}
                          <div className="flex items-center justify-between pb-2 border-b border-slate-100">
                            <div className="flex items-center gap-2">
                              <Badge className="bg-slate-900 text-white text-[10px] font-mono">
                                FAQ #{qIdx + 1}
                              </Badge>
                              <span className="text-[10px] text-slate-400 font-mono">
                                key: {key}
                              </span>
                            </div>
                            <button
                              type="button"
                              onClick={() => removeFaqQuestion(key)}
                              className="text-rose-500 hover:text-rose-700 p-1 rounded hover:bg-rose-50 transition-colors"
                              title="Delete this FAQ question"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>

                          {/* Questions Row */}
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="space-y-1">
                              <Label className="text-[11px] font-semibold text-slate-700">
                                🇬🇧 Question (English)
                              </Label>
                              <Input
                                value={qEn.question || ""}
                                onChange={(e) => {
                                  setFaqsEn({
                                    ...faqsEn,
                                    generalQuestions: {
                                      ...(faqsEn.generalQuestions || {}),
                                      [key]: { ...qEn, question: e.target.value },
                                    },
                                  });
                                }}
                                placeholder="e.g. Is Synergy Cancer Hospital open 24/7?"
                                className="text-xs h-8 bg-white"
                              />
                            </div>

                            <div className="space-y-1">
                              <Label className="text-[11px] font-semibold text-slate-700">
                                🇮🇳 Question (Hindi)
                              </Label>
                              <Input
                                value={qHi.question || ""}
                                onChange={(e) => {
                                  setFaqsHi({
                                    ...faqsHi,
                                    generalQuestions: {
                                      ...(faqsHi.generalQuestions || {}),
                                      [key]: { ...qHi, question: e.target.value },
                                    },
                                  });
                                }}
                                placeholder="e.g. क्या सिनर्जी कैंसर अस्पताल 24 घंटे खुला रहता है?"
                                className="text-xs h-8 bg-white"
                              />
                            </div>
                          </div>

                          {/* Answers Row */}
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="space-y-1">
                              <Label className="text-[11px] font-semibold text-slate-700">
                                🇬🇧 Answer (English)
                              </Label>
                              <Textarea
                                rows={3}
                                value={qEn.answer || ""}
                                onChange={(e) => {
                                  setFaqsEn({
                                    ...faqsEn,
                                    generalQuestions: {
                                      ...(faqsEn.generalQuestions || {}),
                                      [key]: { ...qEn, answer: e.target.value },
                                    },
                                  });
                                }}
                                placeholder="Detailed answer in English..."
                                className="text-xs bg-white"
                              />
                            </div>

                            <div className="space-y-1">
                              <Label className="text-[11px] font-semibold text-slate-700">
                                🇮🇳 Answer (Hindi)
                              </Label>
                              <Textarea
                                rows={3}
                                value={qHi.answer || ""}
                                onChange={(e) => {
                                  setFaqsHi({
                                    ...faqsHi,
                                    generalQuestions: {
                                      ...(faqsHi.generalQuestions || {}),
                                      [key]: { ...qHi, answer: e.target.value },
                                    },
                                  });
                                }}
                                placeholder="हिन्दी में उत्तर..."
                                className="text-xs bg-white"
                              />
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* ============================================================== */}
        {/* TAB 11: INSURANCE PARTNERS & TPAS                              */}
        {/* ============================================================== */}
        <TabsContent value="insurance" className="space-y-6">
          <Card className="rounded-2xl border-slate-200/90 shadow-xs">
            <CardHeader className="border-b border-slate-100 pb-4">
              <CardTitle className="text-base font-bold text-slate-900">
                Tab 11: Insurance Partners &amp; Cashless TPAs
              </CardTitle>
              <CardDescription className="text-xs text-slate-500">
                Manage cashless tie-up networks, corporate insurance banners, and partner headings.
              </CardDescription>
            </CardHeader>
            <CardContent className="p-6 space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label className="text-xs font-bold text-slate-800">
                    <span>🇬🇧</span> Section Title (English)
                  </Label>
                  <Input
                    value={insuranceEn.title || "Our Insurance Partners"}
                    onChange={(e) =>
                      setInsuranceEn({ ...insuranceEn, title: e.target.value })
                    }
                    className="text-xs"
                  />
                </div>
                <div className="space-y-2">
                  <Label className="text-xs font-bold text-slate-800">
                    <span>🇮🇳</span> Section Title (Hindi)
                  </Label>
                  <Input
                    value={insuranceHi.title || "हमारे बीमा भागीदार"}
                    onChange={(e) =>
                      setInsuranceHi({ ...insuranceHi, title: e.target.value })
                    }
                    className="text-xs"
                  />
                </div>
              </div>

              {/* Insurance Partner Logos */}
              <div className="pt-4 border-t border-slate-100 space-y-2">
                <ImageKitUploader
                  label="Insurance Partner & TPA Company Logos"
                  multiple={true}
                  value={insuranceEn.partnerLogos || []}
                  onChange={(val) => {
                    const urls = Array.isArray(val)
                      ? val.map((v) => (typeof v === "string" ? v : v?.url || "")).filter(Boolean)
                      : typeof val === "string" && val
                      ? [val]
                      : [];
                    setInsuranceEn({ ...insuranceEn, partnerLogos: urls });
                    setInsuranceHi({ ...insuranceHi, partnerLogos: urls });
                  }}
                  folder="/hospital-cms/insurance"
                  accept="image/*"
                  helperText="Upload official logos of cashless insurance companies and TPAs."
                  compact={true}
                />
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}

```

#### File: `components/admin/ImageKitUploader.tsx`

```tsx
"use client";

import { useState, useRef, DragEvent, ChangeEvent } from "react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";
import {
  UploadCloud,
  X,
  RefreshCw,
  Image as ImageIcon,
  Video,
  FileText,
  Loader2,
  Trash2,
  CheckCircle2,
  ExternalLink,
  Copy,
  Link2,
} from "lucide-react";
import Image from "next/image";

export interface ImageKitItem {
  url: string;
  fileId?: string;
  name?: string;
  size?: number;
  fileType?: "image" | "video";
}

export interface ImageKitUploaderProps {
  /** Single URL/Item or Array of URLs/Items */
  value?: string | string[] | ImageKitItem | ImageKitItem[] | null;
  /** Callback returning updated value */
  onChange?: (val: any) => void;
  /** Whether multiple files can be uploaded */
  multiple?: boolean;
  /** File accept types: "image/*", "video/*", or "image/*,video/*" */
  accept?: string;
  /** Target folder in ImageKit, defaults to "/hospital-cms" */
  folder?: string;
  /** Label above the uploader */
  label?: string;
  /** Helper text below */
  helperText?: string;
  /** Maximum number of files in multiple mode */
  maxFiles?: number;
  /** Maximum file size in MB (defaults to 50MB) */
  maxSizeMB?: number;
  /** Compact UI mode */
  compact?: boolean;
  className?: string;
}

// Utility: Check if an item represents a video
export function isVideoAsset(item: string | ImageKitItem | undefined | null): boolean {
  if (!item) return false;
  if (typeof item !== "string" && item.fileType) {
    return item.fileType === "video";
  }
  const rawUrl = typeof item === "string" ? item : item.url || "";
  const cleanUrl = rawUrl.split("?")[0].toLowerCase();
  return /\.(mp4|webm|ogg|mov|m4v|mkv|avi)$/i.test(cleanUrl);
}

export function ImageKitUploader({
  value,
  onChange,
  multiple = false,
  accept = "image/*,video/*",
  folder = "/hospital-cms",
  label,
  helperText,
  maxFiles = 10,
  maxSizeMB = 50,
  compact = false,
  className = "",
}: ImageKitUploaderProps) {
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [currentFileName, setCurrentFileName] = useState("");
  const [isDragging, setIsDragging] = useState(false);
  const [showManualUrlInput, setShowManualUrlInput] = useState(false);
  const [manualUrl, setManualUrl] = useState("");

  const fileInputRef = useRef<HTMLInputElement>(null);
  const replaceIndexRef = useRef<number | null>(null);

  // Normalize value to array of items
  const getNormalizedItems = (): ImageKitItem[] => {
    if (!value) return [];
    if (Array.isArray(value)) {
      return value
        .map((item) => {
          if (!item) return null;
          if (typeof item === "string") {
            return {
              url: item,
              fileType: isVideoAsset(item) ? "video" : "image",
            } as ImageKitItem;
          }
          return {
            ...item,
            fileType: item.fileType || (isVideoAsset(item.url) ? "video" : "image"),
          } as ImageKitItem;
        })
        .filter(Boolean) as ImageKitItem[];
    }
    if (typeof value === "string") {
      return [
        {
          url: value,
          fileType: isVideoAsset(value) ? "video" : "image",
        },
      ];
    }
    return [
      {
        ...value,
        fileType: value.fileType || (isVideoAsset(value.url) ? "video" : "image"),
      },
    ];
  };

  const items = getNormalizedItems();

  // Helper to delete from ImageKit backend
  const deleteFromImageKit = async (identifier: string, explicitFileId?: string): Promise<boolean> => {
    if (!identifier && !explicitFileId) return false;
    try {
      const param = explicitFileId
        ? `fileId=${encodeURIComponent(explicitFileId)}`
        : identifier.startsWith("file_") ||
          (identifier.length > 20 && !identifier.startsWith("http"))
        ? `fileId=${encodeURIComponent(identifier)}`
        : `url=${encodeURIComponent(identifier)}`;

      const res = await fetch(`/api/admin/media?${param}`, { method: "DELETE" });
      return res.ok;
    } catch (err) {
      console.warn("Failed to delete from ImageKit:", err);
      return false;
    }
  };

  // Upload a single file via XHR with real-time progress
  const uploadSingleFile = (
    file: File,
    onProgress: (pct: number) => void
  ): Promise<ImageKitItem> => {
    return new Promise(async (resolve, reject) => {
      try {
        // Validate file size
        const fileSizeMB = file.size / (1024 * 1024);
        if (fileSizeMB > maxSizeMB) {
          throw new Error(
            `File "${file.name}" is ${fileSizeMB.toFixed(1)}MB. Max allowed size is ${maxSizeMB}MB.`
          );
        }

        // 1. Get secure upload signature
        const authRes = await fetch("/api/admin/media/auth");
        const authData = await authRes.json();
        if (!authRes.ok) {
          throw new Error(authData.error || "Failed to get upload signature");
        }

        const formData = new FormData();
        formData.append("file", file);
        formData.append("fileName", file.name);
        formData.append("publicKey", authData.publicKey);
        formData.append("signature", authData.signature);
        formData.append("expire", authData.expire);
        formData.append("token", authData.token);
        formData.append("folder", folder);

        const xhr = new XMLHttpRequest();
        xhr.open("POST", "https://upload.imagekit.io/api/v1/files/upload");

        xhr.upload.onprogress = (event) => {
          if (event.lengthComputable) {
            const percent = Math.round((event.loaded / event.total) * 100);
            onProgress(percent);
          }
        };

        xhr.onload = async () => {
          if (xhr.status >= 200 && xhr.status < 300) {
            try {
              const ikData = JSON.parse(xhr.responseText);
              const isVideo = file.type.startsWith("video") || isVideoAsset(ikData.url);

              // Register in database in background
              try {
                await fetch("/api/admin/media", {
                  method: "POST",
                  headers: { "Content-Type": "application/json" },
                  body: JSON.stringify({
                    fileId: ikData.fileId,
                    name: ikData.name,
                    url: ikData.url,
                    thumbnailUrl: ikData.thumbnailUrl || ikData.url,
                    fileType: isVideo ? "video" : "image",
                    mimeType: file.type,
                    size: ikData.size,
                    width: ikData.width,
                    height: ikData.height,
                    tags: [isVideo ? "video" : "image", "cms-direct-upload"],
                  }),
                });
              } catch (dbErr) {
                console.warn("Database media registration error:", dbErr);
              }

              resolve({
                url: ikData.url,
                fileId: ikData.fileId,
                name: ikData.name,
                size: ikData.size,
                fileType: isVideo ? "video" : "image",
              });
            } catch (parseErr) {
              reject(new Error("Invalid response received from ImageKit"));
            }
          } else {
            try {
              const err = JSON.parse(xhr.responseText);
              reject(new Error(err.message || "Upload to ImageKit failed"));
            } catch {
              reject(new Error(`Upload failed with HTTP ${xhr.status}`));
            }
          }
        };

        xhr.onerror = () => reject(new Error("Network connection error to ImageKit CDN"));
        xhr.send(formData);
      } catch (err: any) {
        reject(err);
      }
    });
  };

  // Reusable file processing for input change or drag-and-drop
  const processFiles = async (files: FileList | File[]) => {
    const fileList = Array.from(files);
    if (fileList.length === 0) return;

    try {
      setUploading(true);

      // REPLACE MODE: If replacing a specific existing file
      if (replaceIndexRef.current !== null) {
        const replaceIdx = replaceIndexRef.current;
        const oldItem = items[replaceIdx];
        const newFile = fileList[0];

        setCurrentFileName(newFile.name);
        setProgress(0);

        // Delete old file from ImageKit in background if possible
        if (oldItem?.url || oldItem?.fileId) {
          deleteFromImageKit(oldItem.url, oldItem.fileId).catch(() => {});
        }

        const uploaded = await uploadSingleFile(newFile, (pct) => setProgress(pct));

        if (!multiple) {
          if (typeof value === "string") {
            onChange?.(uploaded.url);
          } else {
            onChange?.(uploaded);
          }
        } else {
          const updated = [...items];
          updated[replaceIdx] = uploaded;
          if (Array.isArray(value) && typeof value[0] === "string") {
            onChange?.(updated.map((i) => i.url));
          } else {
            onChange?.(updated);
          }
        }

        toast.success(`File replaced on ImageKit: ${newFile.name}`);
        replaceIndexRef.current = null;
      }
      // SINGLE MODE
      else if (!multiple) {
        const file = fileList[0];
        setCurrentFileName(file.name);
        setProgress(0);

        // If a previous single item exists, remove it from ImageKit
        if (items.length > 0 && (items[0]?.url || items[0]?.fileId)) {
          deleteFromImageKit(items[0].url, items[0].fileId).catch(() => {});
        }

        const uploaded = await uploadSingleFile(file, (pct) => setProgress(pct));

        if (typeof value === "string" || value === undefined || value === null) {
          onChange?.(uploaded.url);
        } else {
          onChange?.(uploaded);
        }

        toast.success(`Uploaded to ImageKit: ${file.name}`);
      }
      // MULTIPLE MODE
      else {
        const remainingCapacity = maxFiles - items.length;
        const filesToUpload = fileList.slice(0, remainingCapacity);

        if (filesToUpload.length < fileList.length) {
          toast.info(`Max limit is ${maxFiles} files. Uploading first ${filesToUpload.length}.`);
        }

        const newUploadedItems: ImageKitItem[] = [];

        for (let i = 0; i < filesToUpload.length; i++) {
          const file = filesToUpload[i];
          setCurrentFileName(`(${i + 1}/${filesToUpload.length}) ${file.name}`);
          setProgress(0);

          const uploaded = await uploadSingleFile(file, (pct) => setProgress(pct));
          newUploadedItems.push(uploaded);
        }

        const updated = [...items, ...newUploadedItems];
        if (Array.isArray(value) && typeof value[0] === "string") {
          onChange?.(updated.map((i) => i.url));
        } else {
          onChange?.(updated);
        }

        toast.success(`${newUploadedItems.length} file(s) uploaded to ImageKit!`);
      }
    } catch (err: any) {
      toast.error(err.message || "Failed to upload to ImageKit");
    } finally {
      setUploading(false);
      setProgress(0);
      setCurrentFileName("");
      replaceIndexRef.current = null;
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  const handleFilesSelected = (e: ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      processFiles(e.target.files);
    }
  };

  // Drag and Drop Handlers
  const handleDragOver = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    if (!uploading) setIsDragging(true);
  };

  const handleDragLeave = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  };

  const handleDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    if (!uploading && e.dataTransfer.files?.length) {
      processFiles(e.dataTransfer.files);
    }
  };

  // Trigger file replacement
  const handleTriggerReplace = (index: number) => {
    replaceIndexRef.current = index;
    fileInputRef.current?.click();
  };

  // Remove file from ImageKit and UI
  const handleRemove = async (index: number) => {
    const itemToRemove = items[index];
    if (!itemToRemove) return;

    try {
      toast.info("Deleting file from ImageKit...");
      await deleteFromImageKit(itemToRemove.url, itemToRemove.fileId);

      if (!multiple) {
        if (typeof value === "object" && value !== null && !Array.isArray(value)) {
          onChange?.(null);
        } else {
          onChange?.("");
        }
      } else {
        const updated = items.filter((_, idx) => idx !== index);
        if (Array.isArray(value) && typeof value[0] === "string") {
          onChange?.(updated.map((i) => i.url));
        } else {
          onChange?.(updated);
        }
      }

      toast.success("File deleted from ImageKit and database");
    } catch (err: any) {
      toast.error("Failed to delete file from ImageKit");
    }
  };

  const copyUrl = (url: string) => {
    navigator.clipboard.writeText(url);
    toast.success("ImageKit CDN URL copied to clipboard!");
  };

  // Handle manual URL addition
  const handleAddManualUrl = () => {
    if (!manualUrl.trim()) return;
    const isVid = isVideoAsset(manualUrl.trim());
    const newItem: ImageKitItem = {
      url: manualUrl.trim(),
      fileType: isVid ? "video" : "image",
      name: manualUrl.trim().split("/").pop() || "media-asset",
    };

    if (!multiple) {
      if (typeof value === "string" || value === undefined || value === null) {
        onChange?.(newItem.url);
      } else {
        onChange?.(newItem);
      }
    } else {
      const updated = [...items, newItem];
      if (Array.isArray(value) && typeof value[0] === "string") {
        onChange?.(updated.map((i) => i.url));
      } else {
        onChange?.(updated);
      }
    }

    setManualUrl("");
    setShowManualUrlInput(false);
    toast.success("Media URL linked successfully");
  };

  return (
    <div className={`space-y-2.5 ${className}`}>
      {/* Hidden File Input */}
      <input
        ref={fileInputRef}
        type="file"
        accept={accept}
        multiple={multiple && replaceIndexRef.current === null}
        onChange={handleFilesSelected}
        className="hidden"
      />

      {/* Header Label & Manual Link Toggle */}
      <div className="flex items-center justify-between">
        {label && <Label className="text-xs font-bold text-slate-800">{label}</Label>}
        <div className="flex items-center gap-2 ml-auto">
          {items.length > 0 && multiple && (
            <span className="text-[10px] text-slate-400 font-medium">
              {items.length}/{maxFiles} files
            </span>
          )}
          <button
            type="button"
            onClick={() => setShowManualUrlInput(!showManualUrlInput)}
            className="text-[11px] text-teal-700 hover:text-teal-800 flex items-center gap-1 font-medium transition-colors"
          >
            <Link2 className="w-3 h-3" />
            {showManualUrlInput ? "Hide Link" : "Paste URL"}
          </button>
        </div>
      </div>

      {/* Optional Manual URL Input */}
      {showManualUrlInput && (
        <div className="p-2.5 rounded-xl border border-teal-200 bg-teal-50/40 flex items-center gap-2">
          <Input
            placeholder="https://ik.imagekit.io/synergycancer/..."
            value={manualUrl}
            onChange={(e) => setManualUrl(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                handleAddManualUrl();
              }
            }}
            className="text-xs h-8 bg-white font-mono"
          />
          <Button
            type="button"
            size="sm"
            onClick={handleAddManualUrl}
            className="h-8 text-xs bg-[#0f5c68] hover:bg-[#0c4a54] text-white shrink-0"
          >
            Attach
          </Button>
        </div>
      )}

      {/* Uploader Dropzone */}
      {(!items.length || (multiple && items.length < maxFiles)) && (
        <div
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          onClick={() => {
            if (!uploading) {
              replaceIndexRef.current = null;
              fileInputRef.current?.click();
            }
          }}
          className={`border-2 border-dashed rounded-xl transition-all cursor-pointer text-center group ${
            isDragging
              ? "border-teal-500 bg-teal-50/60 scale-[0.99] shadow-inner"
              : "border-slate-200 hover:border-teal-500 hover:bg-teal-50/20"
          } ${compact ? "p-3" : "p-5"} ${
            uploading ? "opacity-60 pointer-events-none" : ""
          }`}
        >
          <div className="flex flex-col items-center justify-center space-y-2">
            <div
              className={`w-10 h-10 rounded-xl flex items-center justify-center group-hover:scale-110 transition-transform shadow-xs ${
                isDragging
                  ? "bg-teal-600 text-white"
                  : "bg-teal-50 text-[#0f5c68]"
              }`}
            >
              <UploadCloud className="w-5 h-5" />
            </div>
            <div className="space-y-0.5">
              <p className="text-xs font-semibold text-slate-800">
                {isDragging ? "Drop files here to upload" : `Click to browse or drag & drop ${multiple ? "files" : "file"}`}
              </p>
              <p className="text-[11px] text-slate-400">
                ImageKit CDN Direct Upload • {accept.includes("video") ? "Images & Videos" : "Images only"} (Max {maxSizeMB}MB)
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Live Upload Progress Bar */}
      {uploading && (
        <div className="p-3 rounded-xl border border-teal-200 bg-teal-50/50 space-y-2 animate-in fade-in">
          <div className="flex items-center justify-between text-xs font-semibold text-teal-900">
            <div className="flex items-center gap-2 truncate">
              <Loader2 className="w-3.5 h-3.5 animate-spin text-teal-700 shrink-0" />
              <span className="truncate">{currentFileName || "Uploading to ImageKit CDN..."}</span>
            </div>
            <span className="font-mono text-teal-800 shrink-0">{progress}%</span>
          </div>
          {/* Progress track */}
          <div className="w-full bg-teal-100 rounded-full h-1.5 overflow-hidden">
            <div
              className="bg-teal-600 h-1.5 rounded-full transition-all duration-150 ease-out"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>
      )}

      {/* Previews List / Grid */}
      {items.length > 0 && (
        <div
          className={
            multiple
              ? "grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3"
              : "space-y-2"
          }
        >
          {items.map((item, idx) => {
            const isVideo = isVideoAsset(item);

            return (
              <div
                key={idx}
                className="p-3 rounded-xl border border-slate-200 bg-white shadow-xs space-y-2.5 relative group hover:border-slate-300 transition-colors"
              >
                {/* Visual Media Container */}
                <div className="relative aspect-video rounded-lg overflow-hidden bg-slate-100 border border-slate-200/80 flex items-center justify-center">
                  {isVideo ? (
                    <video
                      src={item.url}
                      controls
                      preload="metadata"
                      className="w-full h-full object-contain bg-black"
                    />
                  ) : item.url ? (
                    <Image
                      src={item.url}
                      alt={item.name || "ImageKit asset"}
                      fill
                      unoptimized
                      sizes="320px"
                      className="object-cover"
                    />
                  ) : (
                    <ImageIcon className="w-8 h-8 text-slate-300" />
                  )}

                  {/* Badge */}
                  <div className="absolute top-1.5 left-1.5 flex items-center gap-1 pointer-events-none">
                    <Badge className="bg-slate-900/80 text-white backdrop-blur-xs text-[10px] px-1.5 py-0 uppercase">
                      {isVideo ? "VIDEO" : "IMAGE"}
                    </Badge>
                  </div>

                  {/* Direct external link */}
                  <a
                    href={item.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="absolute top-1.5 right-1.5 w-6 h-6 rounded-md bg-white/90 text-slate-700 hover:text-[#0f5c68] flex items-center justify-center shadow-xs transition-colors"
                    title="Open original file"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </div>

                {/* Info & URL Bar */}
                <div className="flex items-center justify-between gap-2 text-xs">
                  <div className="min-w-0 flex-1">
                    <p className="text-[11px] font-mono text-slate-600 truncate" title={item.url}>
                      {item.url}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => copyUrl(item.url)}
                    className="text-slate-400 hover:text-slate-600 p-1 rounded transition-colors"
                    title="Copy URL"
                  >
                    <Copy className="w-3.5 h-3.5" />
                  </button>
                </div>

                {/* Action Controls: Replace and Remove */}
                <div className="flex items-center gap-2 pt-1 border-t border-slate-100">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => handleTriggerReplace(idx)}
                    disabled={uploading}
                    className="flex-1 text-[11px] h-7 gap-1 text-slate-700 hover:text-[#0f5c68] border-slate-200"
                  >
                    <RefreshCw className="w-3 h-3" />
                    Replace
                  </Button>

                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => handleRemove(idx)}
                    disabled={uploading}
                    className="text-[11px] h-7 gap-1 text-rose-600 hover:text-rose-700 hover:bg-rose-50 border-rose-200"
                  >
                    <Trash2 className="w-3 h-3" />
                    Remove
                  </Button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Helper Text */}
      {helperText && <p className="text-[11px] text-slate-400">{helperText}</p>}
    </div>
  );
}

export default ImageKitUploader;

```

#### File: `app/admin/(dashboard)/admin-shell.tsx`

```tsx
"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import { SessionPayload } from "@/lib/auth";
import { canAccessModule } from "@/lib/rbac";
import {
  LayoutDashboard,
  CalendarCheck,
  PhoneCall,
  Briefcase,
  Image as ImageIcon,
  Search,
  FileText,
  Users,
  LogOut,
  ExternalLink,
  Menu,
  X,
  Hospital,
  Shield,
  ShieldAlert,
  Award,
  MessageSquareQuote,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";

interface AdminShellProps {
  user: SessionPayload;
  children: React.ReactNode;
}

export default function AdminShell({ user, children }: AdminShellProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);

  // Route module mapping for RBAC route protection
  const routeModuleMap: Record<string, string> = {
    "/admin/appointments": "appointments",
    "/admin/callbacks": "callbacks",
    "/admin/careers": "careers",
    "/admin/media": "media",
    "/admin/seo": "seo",
    "/admin/cms": "content",
    "/admin/leadership": "content",
    "/admin/testimonials": "content",
    "/admin/users": "users",
  };

  const matchedRoute = Object.keys(routeModuleMap).find(
    (route) => pathname === route || pathname.startsWith(`${route}/`)
  );
  const requiredModule = matchedRoute ? routeModuleMap[matchedRoute] : null;
  const isAuthorized = !requiredModule || canAccessModule(user, requiredModule);

  useEffect(() => {
    if (!isAuthorized) {
      toast.error("Access Restricted", {
        description: `Your role (${user.role}) does not have permission to view ${pathname}. Redirecting...`,
      });
      const timer = setTimeout(() => {
        router.replace("/admin");
      }, 1000);
      return () => clearTimeout(timer);
    }
  }, [isAuthorized, pathname, router, user.role]);

  const handleLogout = async () => {
    try {
      await fetch("/api/admin/auth/logout", { method: "POST" });
      toast.success("Logged out successfully");
      router.push("/admin/login");
      router.refresh();
    } catch (e) {
      router.push("/admin/login");
    }
  };

  const navItems = [
    {
      label: "Dashboard",
      href: "/admin",
      icon: LayoutDashboard,
      module: "always",
    },
    {
      label: "Appointments",
      href: "/admin/appointments",
      icon: CalendarCheck,
      module: "appointments",
    },
    {
      label: "Callback Requests",
      href: "/admin/callbacks",
      icon: PhoneCall,
      module: "callbacks",
    },
    {
      label: "Career Applications",
      href: "/admin/careers",
      icon: Briefcase,
      module: "careers",
    },
    {
      label: "ImageKit Media Vault",
      href: "/admin/media",
      icon: ImageIcon,
      module: "media",
    },
    {
      label: "SEO Management",
      href: "/admin/seo",
      icon: Search,
      module: "seo",
    },
    {
      label: "Bilingual CMS Content",
      href: "/admin/cms",
      icon: FileText,
      module: "content",
    },
    {
      label: "Leadership Module",
      href: "/admin/leadership",
      icon: Award,
      module: "content",
    },
    {
      label: "Patient Testimonials",
      href: "/admin/testimonials",
      icon: MessageSquareQuote,
      module: "content",
    },
    {
      label: "Staff & Candidates",
      href: "/admin/users",
      icon: Users,
      module: "users",
    },
  ];

  const allowedNavItems = navItems.filter(
    (item) => item.module === "always" || canAccessModule(user, item.module)
  );

  const getRoleBadgeColor = (role: string) => {
    switch (role) {
      case "super_admin":
        return "bg-purple-100 text-purple-800 border-purple-200";
      case "content_editor":
        return "bg-blue-100 text-blue-800 border-blue-200";
      case "reception":
        return "bg-emerald-100 text-emerald-800 border-emerald-200";
      case "seo_specialist":
        return "bg-amber-100 text-amber-800 border-amber-200";
      default:
        return "bg-slate-100 text-slate-800 border-slate-200";
    }
  };

  return (
    <div className="min-h-screen flex flex-col md:flex-row bg-slate-50">
      {/* Mobile Top Header */}
      <div className="md:hidden flex items-center justify-between bg-slate-900 text-white px-4 py-3 border-b border-slate-800 sticky top-0 z-40">
        <div className="flex items-center gap-2.5">
          <div className="p-1 rounded bg-white">
            <Image
              src="/LOGO.svg"
              alt="Synergy Logo"
              width={90}
              height={24}
              className="h-6 w-auto object-contain"
            />
          </div>
          <span className="font-semibold text-xs text-slate-200">Admin Portal</span>
        </div>
        <button
          onClick={() => setMobileOpen(!mobileOpen)}
          className="p-1.5 rounded-lg hover:bg-slate-800 text-slate-300"
        >
          {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {/* Sidebar Navigation */}
      <aside
        className={`fixed md:sticky top-0 left-0 h-screen w-64 bg-slate-900 text-slate-200 flex flex-col z-50 transition-transform duration-200 ${
          mobileOpen ? "translate-x-0" : "-translate-x-full md:translate-x-0"
        } border-r border-slate-800 shadow-xl`}
      >
        {/* Brand */}
        <div className="p-4 border-b border-slate-800 flex items-center gap-3">
          <div className="p-2 rounded-xl bg-white shadow-xs">
            <Image
              src="/LOGO.svg"
              alt="Synergy Hospital Logo"
              width={110}
              height={30}
              className="h-7 w-auto object-contain"
            />
          </div>
          <div>
            <h2 className="font-bold text-xs text-white leading-tight">
              Synergy Hospital
            </h2>
            <p className="text-[10px] text-teal-400 font-medium">
              CMS &amp; Admin Portal
            </p>
          </div>
        </div>

        {/* User Card */}
        <div className="p-4 mx-3 my-3 bg-slate-800/80 rounded-xl border border-slate-700/60">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-full bg-teal-700 text-white flex items-center justify-center text-xs font-bold uppercase shadow">
              {user.name.charAt(0)}
            </div>
            <div className="overflow-hidden flex-1">
              <div className="text-xs font-semibold text-white truncate">
                {user.name}
              </div>
              <div className="text-[10px] text-slate-400 truncate">
                {user.email}
              </div>
            </div>
          </div>
          <div className="mt-2.5 flex items-center justify-between">
            <span
              className={`text-[10px] font-semibold px-2 py-0.5 rounded-md border capitalize ${getRoleBadgeColor(
                user.role
              )}`}
            >
              {user.role.replace("_", " ")}
            </span>
            <span className="text-[10px] text-slate-400 flex items-center gap-1">
              <Shield className="w-3 h-3 text-teal-400" /> RBAC
            </span>
          </div>
        </div>

        {/* Nav Links */}
        <nav className="flex-1 px-3 space-y-1 overflow-y-auto py-2">
          {allowedNavItems.map((item) => {
            const Icon = item.icon;
            const isActive =
              item.href === "/admin"
                ? pathname === "/admin"
                : pathname.startsWith(item.href);

            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-medium transition-all ${
                  isActive
                    ? "bg-[#0f5c68] text-white shadow-md shadow-teal-950/30"
                    : "text-slate-400 hover:text-white hover:bg-slate-800/60"
                }`}
              >
                <Icon className={`w-4 h-4 ${isActive ? "text-teal-200" : "text-slate-400"}`} />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        {/* Sidebar Footer */}
        <div className="p-3 border-t border-slate-800 space-y-1">
          <a
            href="/"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center justify-between px-3 py-2 rounded-lg text-xs font-medium text-slate-400 hover:text-teal-300 hover:bg-slate-800/40 transition-colors"
          >
            <span className="flex items-center gap-2">
              <ExternalLink className="w-3.5 h-3.5" />
              Live Website
            </span>
            <Badge variant="outline" className="text-[9px] border-slate-700 text-slate-400">
              Preview
            </Badge>
          </a>

          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-medium text-rose-400 hover:text-rose-300 hover:bg-rose-950/30 transition-colors"
          >
            <LogOut className="w-3.5 h-3.5" />
            Sign Out
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col min-w-0">
        {/* Top Header Desktop */}
        <header className="hidden md:flex items-center justify-between bg-white px-8 py-3.5 border-b border-slate-200 sticky top-0 z-30 shadow-xs">
          <div className="flex items-center gap-2 text-xs text-slate-500">
            <span className="font-medium text-slate-400">Hospital Portal</span>
            <span>/</span>
            <span className="font-semibold text-slate-800 capitalize">
              {pathname === "/admin"
                ? "Overview"
                : pathname.replace("/admin/", "").replace("-", " ")}
            </span>
          </div>

          <div className="flex items-center gap-4">
            <a
              href="/"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-xs text-slate-600 hover:text-teal-700 font-medium transition-colors"
            >
              <ExternalLink className="w-3.5 h-3.5 text-slate-400" />
              View Live Website
            </a>
            <div className="h-4 w-px bg-slate-200" />
            <div className="flex items-center gap-2.5">
              <div className="w-7 h-7 rounded-full bg-[#0f5c68] text-white flex items-center justify-center text-xs font-bold uppercase shadow-sm">
                {user.name.charAt(0)}
              </div>
              <span className="text-xs font-medium text-slate-700">{user.name}</span>
            </div>
          </div>
        </header>

        {/* Page Children or Access Restricted State */}
        <div className="p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          {!isAuthorized ? (
            <div className="flex flex-col items-center justify-center min-h-[50vh] text-center p-8 space-y-4 bg-white rounded-2xl border border-rose-100 shadow-xs max-w-md mx-auto mt-12">
              <div className="w-14 h-14 rounded-2xl bg-rose-50 text-rose-600 flex items-center justify-center border border-rose-100 animate-pulse">
                <ShieldAlert className="w-7 h-7" />
              </div>
              <div className="space-y-1.5">
                <h2 className="text-lg font-bold text-slate-900">Access Restricted</h2>
                <p className="text-xs text-slate-500 leading-relaxed">
                  Your role (<span className="capitalize font-semibold text-slate-700">{user.role.replace("_", " ")}</span>) does not have authorization to access this module.
                </p>
                <p className="text-[11px] text-teal-700 font-medium">
                  Redirecting to your allowed dashboard...
                </p>
              </div>
              <Button
                onClick={() => router.replace("/admin")}
                className="bg-[#0f5c68] hover:bg-[#0c4b55] text-white text-xs font-semibold gap-1.5"
              >
                Return to Dashboard
              </Button>
            </div>
          ) : (
            children
          )}
        </div>
      </main>
    </div>
  );
}

```

---

## 1. Overview

### 1.1 Project Mission
The repository contains the complete web application for **Synergy Super Speciality Hospital and Cancer Institute**, Gorakhpur's premier tertiary oncology and super-speciality healthcare facility. The platform consists of two integrated components:
1. **Public-Facing Bilingual Web Portal:** Provides comprehensive information on oncology departments, medical specialists, diagnostic capabilities, PM-JAY Ayushman Bharat cashless schemes, dynamic search, and patient inquiry workflows in both English and Hindi.
2. **Hospital Administration & CMS Portal (`/admin`):** A custom-built dashboard offering staff access control, patient callback tracking, appointment requests, career recruitment, ImageKit media vault management, SEO metadata control, and content management.

### 1.2 Tech Stack & Exact Dependency Versions
The project is built on **Next.js 16 (App Router)** and **React 19**, configured in ES module mode (`"type": "module"` in [`package.json`](file:///d:/VIACAM-PRODUCTIONS/synergy-new-v3/package.json)).

| Layer | Technology | Version | Purpose / Config File |
| :--- | :--- | :--- | :--- |
| **Framework** | Next.js | `16.2.6` | App Router, SSR, Server Components, Route Handlers, Next 16 `proxy.ts` |
| **Runtime / UI** | React / React-DOM | `19.2.4` | Core view engine with React Server Components (RSC) |
| **Language** | TypeScript | `^5` | Strict typechecking enabled ([`tsconfig.json`](file:///d:/VIACAM-PRODUCTIONS/synergy-new-v3/tsconfig.json)) |
| **Styling** | Tailwind CSS | `^4.0.0` | Configured via `@tailwindcss/postcss` and [`app/globals.css`](file:///d:/VIACAM-PRODUCTIONS/synergy-new-v3/app/globals.css) |
| **Styling Helpers** | `clsx`, `tailwind-merge`, `cva` | `2.1.1`, `3.6.0`, `0.7.1` | Class composition utilities ([`lib/utils.ts`](file:///d:/VIACAM-PRODUCTIONS/synergy-new-v3/lib/utils.ts)) |
| **UI Components** | Radix UI Primitives | `^1.6.2` | Headless primitives for dialogs, popovers, select, tabs, sheets |
| **UI Library** | Base UI (`@base-ui/react`) | `^1.6.0` | Accessible headless UI components |
| **Design System** | Shadcn UI | `^4.13.0` | CLI and primitives defined in [`components.json`](file:///d:/VIACAM-PRODUCTIONS/synergy-new-v3/components.json) |
| **Icons** | Lucide React / React Icons | `^1.23.0` / `^5.7.0` | Iconography across public site and admin dashboards |
| **Animations** | Framer Motion / GSAP / Lenis | `12.42.2` / `3.15.0` / `1.3.26` | Page transitions, hero animations, and smooth scrolling |
| **Database & ORM** | MongoDB / Mongoose | `^9.7.4` | Database connectivity ([`lib/mongodb.ts`](file:///d:/VIACAM-PRODUCTIONS/synergy-new-v3/lib/mongodb.ts)) |
| **Authentication** | Jose / Bcryptjs | `^6.2.13` / `^3.0.3` | Custom JWT session signing and salt/hash passwords |
| **OAuth** | Google Identity Services | Client SDK | Google Sign-In script dynamically injected in admin login |
| **Internationalization** | `next-intl` | `^4.13.1` | Request configuration, locale routing, JSON dictionary loader |
| **Form Management** | React Hook Form | `^7.81.0` | Form state management, controller inputs |
| **Validation** | Zod | `^4.4.3` | Schema definition with `@hookform/resolvers/zod` (`^5.4.0`) |
| **Form Delivery** | Formspree | `^3.0.0` | External form handling (`@formspree/react`) |
| **Email Service** | Nodemailer | `^9.0.4` | Gmail SMTP transport for staff invites and resumes |
| **CDN & Media** | ImageKit SDK | `^6.0.0` | Direct client-to-CDN upload, token authentication, file deletion |
| **Alternative Media**| Next Cloudinary | `^6.17.5` | Installed dependency (secondary image provider) |
| **Charts** | Recharts | `^3.8.0` | Metric visualizations in dashboard |
| **Bundle Analyzer** | `@next/bundle-analyzer`| `^16.2.10` | Activated when `ANALYZE=true` in build scripts |

### 1.3 Local Execution & Operational Scripts
From [`package.json`](file:///d:/VIACAM-PRODUCTIONS/synergy-new-v3/package.json):

```bash
# Start Next.js development server (Turbopack supported)
npm run dev

# Compile production build
npm run build

# Start Next.js production server
npm run start

# Run ESLint validation
npm run lint

# Prettier format across all ts/tsx source files
npm run format

# Run TypeScript compile check without emitting files
npm run typecheck
```

---

## 2. Folder Structure

```
d:\VIACAM-PRODUCTIONS\synergy-new-v3
├── .env                               # Environment configurations (Credentials, DB, CDN keys)
├── AGENTS.md                          # Next.js 16 migration rule notes
├── README.md                          # Upstream template documentation
├── components.json                    # Shadcn UI configuration file (Slate theme, Lucide icons)
├── eslint.config.mjs                  # ESLint flat configuration extending next/core-web-vitals
├── next.config.ts                     # Next.js 16 configuration (remote patterns, security headers)
├── package.json                       # Dependency manifests and run scripts
├── postcss.config.mjs                 # PostCSS setup for Tailwind CSS v4
├── proxy.ts                           # Next.js 16 Proxy convention (renamed from middleware.ts)
├── tsconfig.json                      # TypeScript configuration with @/* path aliases
│
├── app/                               # Next.js App Router root
│   ├── favicon.ico                    # Hospital favicon
│   ├── globals.css                    # Tailwind CSS v4 directives, custom font imports
│   │
│   ├── [locale]/                      # Public localized routing tree (en, hi)
│   │   ├── layout.tsx                 # Root public layout, font loader, maintenance mode gate
│   │   └── (with nav and footer)/     # Route group sharing primary navigation and footer
│   │       ├── layout.tsx             # SmoothScrollProvider and NavAndFooterWrapper container
│   │       ├── sitemap.xml/route.ts   # Dynamic XML sitemap generator
│   │       │
│   │       ├── (Home-Page)/           # Homepage group
│   │       │   ├── page.tsx           # Primary landing page (Server Component with SEO)
│   │       │   ├── _components/       # Hero video, department quick links, dynamic carousels
│   │       │   └── _data/             # Homepage fallback data arrays
│   │       │
│   │       └── (other routes)/        # Secondary public pages
│   │           ├── layout.tsx         # Padding top container with FloatingBarWrapper
│   │           ├── book-appointment/ # Book Appointment page (/book-appointment)
│   │           ├── careers/           # Job listings and application form (/careers)
│   │           ├── contact/           # Emergency numbers, OPD lines, interactive Google Map (/contact)
│   │           ├── media-center/      # News slider, press coverage, photo gallery (/media-center)
│   │           ├── peripheral-opd/    # Regional clinic network map and schedule (/peripheral-opd)
│   │           ├── press-releases/    # Dynamic press release sub-pages
│   │           │   └── [id]/page.tsx  # Dynamic press release viewer with static params
│   │           ├── privacy-policy/    # Legal privacy disclosure and contact points (/privacy-policy)
│   │           ├── search/            # Hospital service/doctor search UI (/search)
│   │           ├── terms-and-conditions/ # Placeholder terms page (/terms-and-conditions)
│   │           ├── the-synergy-story/ # Hospital vision, mission, infrastructure (/the-synergy-story)
│   │           └── [section]/[slug]/  # Dynamic route mapping catalog pages via DYNAMIC_MAPS.tsx
│   │
│   ├── admin/                         # Hospital Administrative Panel
│   │   ├── layout.tsx                 # Root layout for admin, loads Inter font & Sonner Toaster
│   │   ├── login/                     # Admin login page (Credentials & Google OAuth)
│   │   │   └── page.tsx               # Client login interface
│   │   └── (dashboard)/               # Authenticated admin workspace
│   │       ├── layout.tsx             # Server-side session verification guard
│   │       ├── admin-shell.tsx        # Client responsive sidebar, top navigation, client RBAC guard
│   │       ├── page.tsx               # Overview dashboard metrics & real-time counts
│   │       ├── appointments/          # Appointment submissions management
│   │       ├── callbacks/             # Callback lead requests management
│   │       ├── careers/               # Job applicant submissions management
│   │       ├── cms/                   # CMS Studio: 10 homepage sections + SEO editor
│   │       ├── leadership/            # Executive leadership doctor profiles CRUD
│   │       ├── media/                 # ImageKit media asset vault and file uploader
│   │       ├── seo/                   # Site-wide URL SEO metadata editor
│   │       ├── testimonials/          # Patient written & video testimonials CRUD
│   │       └── users/                 # Staff invitations, role assignments, account status
│   │
│   └── api/                           # Backend API Route Handlers
│       ├── appointments/              # Public appointment endpoints (POST create, GET list [CRITICAL BUG])
│       │   └── [id]/status/route.ts   # Unprotected appointment status mutation [CRITICAL BUG]
│       ├── callbacks/                 # Public callback submission endpoint (orphan)
│       ├── career-form/               # Public career form handler (Nodemailer email + DB backup)
│       └── admin/                     # Protected Admin API routes (enforced with withAuth)
│           ├── appointments/          # Admin appointment queries with search & filters
│           │   └── [id]/route.ts      # Status update & appointment deletion
│           ├── auth/                  # Admin auth handlers
│           │   ├── change-password/   # Authenticated staff password update
│           │   ├── google/            # Google OAuth token verification handler
│           │   ├── login/             # Credentials authentication and JWT cookie issuer
│           │   ├── logout/            # Session destruction and cookie clearance
│           │   └── me/                # Session payload validation and profile fetch
│           ├── callbacks/             # Admin callback queries
│           │   └── [id]/route.ts      # Callback status update (calledBy tracker) & delete
│           ├── careers/               # Admin career application queries
│           │   └── [id]/route.ts      # Application stage update & deletion
│           ├── cms/homepage/          # Atomic batch save for 10 homepage sections & SEO
│           ├── content/               # Generic PageContent block CRUD
│           ├── leadership/            # Executive leadership doctor CRUD & JSON synchronizer
│           ├── media/                 # ImageKit media registration, deletion, and listing
│           │   ├── [id]/route.ts      # Asset metadata updates and delete
│           │   └── auth/route.ts      # Generates signed upload parameters for ImageKit
│           ├── seo/                   # Dynamic SEO metadata CRUD
│           │   └── [id]/route.ts      # SEO record deletion
│           ├── testimonials/          # Written & video patient testimonials CRUD
│           ├── translations/          # Translation override reader/writer
│           └── users/                 # Staff management (Super Admin only)
│               └── [id]/route.ts      # Account activation, role update, credential reset
│
├── components/                        # React UI component tree
│   ├── admin/                         # Admin panel specific components
│   │   ├── appointment-card.tsx       # Standalone appointment display card
│   │   ├── appointment-details-sheet.tsx # Slide-over appointment inspection drawer
│   │   └── ImageKitUploader.tsx       # Direct-to-ImageKit drag-and-drop file uploader
│   ├── forms/                         # Form implementations
│   │   ├── BookAppointmentForm.tsx    # Appointment scheduling form
│   │   ├── CareerForm.tsx             # Job application form with resume file upload
│   │   └── RequestCallBackForm.tsx    # Quick callback form in footer
│   ├── global/                        # Site-wide reusable components
│   │   ├── Navbar.tsx                 # Localized navigation bar with drawer & language toggle
│   │   ├── Footer.tsx                 # Footer with hospital contact info & links
│   │   ├── FooterFormContainer.tsx    # Container mounting RequestCallBackForm
│   │   ├── LanguageSwitch.tsx         # English / Hindi locale switcher button
│   │   ├── ImageWithFallback.tsx      # Next/Image wrapper handling missing assets
│   │   ├── DoctorCard.tsx             # Doctor profile card with booking trigger
│   │   ├── FloatingActionBar.tsx      # Floating action buttons (Emergency, Call, WhatsApp)
│   │   └── providers/                 # Client providers (SmoothScrollProvider)
│   ├── homepage/                      # Homepage section components
│   ├── leadership-pages/              # Standalone executive director bio components
│   ├── media-center/                  # Gallery modals, video players, press release cards
│   ├── Modules/                       # Department, cancer types, and service catalog components
│   ├── the-synergy-story/             # About page components (Mission, Vision, Excellence)
│   └── ui/                            # 40+ Shadcn UI primitives (button, dialog, tabs, etc.)
│
├── data/                              # Static data files and dictionaries
│   ├── messages/                      # Translation JSON dictionaries for next-intl
│   │   ├── en.json                    # English translations (595 KB, 59 namespaces)
│   │   └── hi.json                    # Hindi translations (1.00 MB, 59 namespaces)
│   ├── CANCER_TYPES.ts                # Catalog of treatable oncological malignancies
│   ├── DYNAMIC_MAPS.tsx               # Route mapping dictionary for [section]/[slug]
│   ├── cancerCareData.ts              # Oncology department overview & treatment plans
│   ├── centersData.ts                 # Specialized treatment center data
│   ├── contactData.ts                 # Central hospital address, phone numbers, and maps
│   ├── departmentData.ts              # Clinical department catalog
│   ├── doctors.ts                     # Doctor profiles, qualifications, and schedules
│   ├── leadership-data.ts             # Executive leadership message data
│   ├── mediaCenterData.ts             # Press releases and news article catalog
│   ├── seoData.ts                     # Default static SEO metadata dictionary
│   ├── specializedServicesData.ts     # Specialized hospital service lists
│   ├── supportServicesData.ts         # Diagnostic, blood bank, ambulance, pharmacy data
│   ├── survivorsData.ts               # Cancer survivor testimonial data
│   └── timeSlot.ts                    # Appointment booking time slots (9 AM - 4 PM)
│
├── i18n/                              # Internationalization engine
│   ├── navigation.ts                  # Localized wrappers for useRouter, usePathname, Link
│   ├── request.ts                     # next-intl server request config (loads messages JSON)
│   └── routing.ts                     # Routing definition: locales ['en', 'hi'], default 'en'
│
├── lib/                               # Core libraries and server utilities
│   ├── api-guard.ts                   # withAuth HOF for protecting API route handlers
│   ├── auth.ts                        # Jose JWT signing, password hashing, cookies
│   ├── email.ts                       # Nodemailer SMTP transporter (staff invites)
│   ├── get-seo.ts                     # Dynamic database-driven SEO metadata generator
│   ├── imagekit.ts                    # ImageKit Node.js SDK initialization
│   ├── mongodb.ts                     # Mongoose connection caching utility
│   ├── object-path.ts                 # Nested JSON traversal helper
│   ├── rbac.ts                        # Role definitions, PERMISSIONS map, permission checks
│   └── utils.ts                       # Tailwind merge & clsx helper function
│
├── models/                            # Mongoose database models
│   ├── Appointment.ts                 # Patient appointment bookings
│   ├── CallbackRequest.ts             # Inbound callback leads
│   ├── CareerSubmission.ts            # Job applications and resume metadata
│   ├── Leader.ts                      # Executive director bios and vision statements
│   ├── MediaAsset.ts                  # ImageKit asset vault metadata
│   ├── PageContent.ts                 # Dynamic page section content blocks
│   ├── SEOMetadata.ts                 # Page-specific SEO titles, descriptions, OG tags
│   ├── Testimonial.ts                 # Written and video patient recovery stories
│   ├── TranslationOverride.ts         # Database backups of translation namespaces
│   └── User.ts                        # Hospital staff admin accounts and roles
│
├── scripts/                           # Utility scripts
│   └── refine-hindi-translations.cjs  # Script standardizing medical terminology in hi.json
│
└── types/                             # Global TypeScript definitions
    ├── appointment.ts                 # Appointment domain types
    └── index.ts                       # General site types (Doctor, Department, NavItem)
```

---

## 3. Routing and Pages

### 3.1 Next.js 16 Proxy Architecture (`proxy.ts`)
Next.js 16 deprecates the `middleware.ts` naming convention and renames it to `proxy.ts`. In [`proxy.ts`](file:///d:/VIACAM-PRODUCTIONS/synergy-new-v3/proxy.ts):

```typescript
import createMiddleware from "next-intl/middleware";
import { routing } from "./i18n/routing";

const proxy = createMiddleware(routing);
export default proxy;

export const config = {
  matcher: "/((?!api|admin|trpc|_next|_vercel|.*\\..*).*)",
};
```

**Crucial Architecture Finding:**
The proxy matcher explicitly excludes `api` and `admin` routes. This means:
1. `proxy.ts` handles **only** public site internationalization rewriting (e.g. redirecting `/` to `/en` or `/hi`).
2. `proxy.ts` **does not enforce authentication on `/admin` or `/api/admin` routes**. Authentication on `/admin` is handled downstream at the App Router layout and route handler levels.

### 3.2 Locale Routing Convention
Public routes are nested under `app/[locale]/...`. Supported locales are `en` (English) and `hi` (Hindi). The routing configuration in [`i18n/routing.ts`](file:///d:/VIACAM-PRODUCTIONS/synergy-new-v3/i18n/routing.ts) specifies:
```typescript
export const routing = defineRouting({
  locales: ['en', 'hi'],
  defaultLocale: 'en',
  localePrefix: 'always'
});
```
This forces all public URLs to carry the locale prefix:
- English: `https://synergycancer.com/en/...`
- Hindi: `https://synergycancer.com/hi/...`
- Accessing `https://synergycancer.com/` results in an HTTP 307 redirect to `/en`.

### 3.3 Public Routes Manifest
All public routes are wrapped by [`app/[locale]/layout.tsx`](file:///d:/VIACAM-PRODUCTIONS/synergy-new-v3/app/[locale]/layout.tsx) and [`app/[locale]/(with nav and footer)/layout.tsx`](file:///d:/VIACAM-PRODUCTIONS/synergy-new-v3/app/[locale]/(with%20nav%20and%20footer)/layout.tsx).

| Public URL Path | File Path | Component Type | Description / Notes |
| :--- | :--- | :--- | :--- |
| `/[locale]` | `app/[locale]/(with nav and footer)/(Home-Page)/page.tsx` | **Server** | Homepage; loads video hero, highlights, Ayushman Bharat, leadership marquee, and insurance partners. |
| `/[locale]/book-appointment` | `app/[locale]/(with nav and footer)/(other routes)/book-appointment/page.tsx` | **Server** (wraps Client Form) | Appointment booking page; wraps `BookAppointmentForm.tsx` in a React `Suspense` boundary. |
| `/[locale]/careers` | `app/[locale]/(with nav and footer)/(other routes)/careers/page.tsx` | **Server** (wraps Client Form) | Hospital job vacancies, workplace values, and `CareerForm.tsx`. |
| `/[locale]/contact` | `app/[locale]/(with nav and footer)/(other routes)/contact/page.tsx` | **Server** | Emergency lines, OPD desk numbers, email addresses, interactive Google Map embed. |
| `/[locale]/media-center` | `app/[locale]/(with nav and footer)/(other routes)/media-center/page.tsx` | **Server** (static SEO) | Media hub, press releases, video coverage, image gallery. |
| `/[locale]/peripheral-opd` | `app/[locale]/(with nav and footer)/(other routes)/peripheral-opd/page.tsx` | **Server** | Outpatient outreach clinics across Eastern UP and Bihar. |
| `/[locale]/press-releases/[id]`| `app/[locale]/(with nav and footer)/(other routes)/press-releases/[id]/page.tsx` | **Server** | Individual press release article; implements `generateStaticParams`. |
| `/[locale]/privacy-policy` | `app/[locale]/(with nav and footer)/(other routes)/privacy-policy/page.tsx` | **Server** | Privacy disclosure, patient data handling disclaimer. |
| `/[locale]/search` | `app/[locale]/(with nav and footer)/(other routes)/search/page.tsx` | **Client** (`"use client"`) | Hospital service search. **Note: Uses hardcoded mock data!** |
| `/[locale]/terms-and-conditions`| `app/[locale]/(with nav and footer)/(other routes)/terms-and-conditions/page.tsx`| **Server** | **Placeholder stub:** Only renders `<div>TermsAndConditionsPage</div>`. |
| `/[locale]/the-synergy-story`| `app/[locale]/(with nav and footer)/(other routes)/the-synergy-story/page.tsx` | **Server** | Comprehensive institutional profile, mission, vision, milestones. |
| `/[locale]/[section]/[slug]` | `app/[locale]/(with nav and footer)/(other routes)/[section]/[slug]/page.tsx` | **Server** | Dynamic router matching 80+ medical department, cancer type, and service pages via `DYNAMIC_MAPS.tsx`. |
| `/[locale]/sitemap.xml` | `app/[locale]/(with nav and footer)/sitemap.xml/route.ts` | **Route Handler** | Dynamic XML sitemap generator. |

### 3.4 Dynamic Catalog Architecture (`[section]/[slug]`)
In [`app/[locale]/(with nav and footer)/(other routes)/[section]/[slug]/page.tsx`](file:///d:/VIACAM-PRODUCTIONS/synergy-new-v3/app/[locale]/(with%20nav%20and%20footer)/(other%20routes)/[section]/[slug]/page.tsx), rather than fetching data from a database, the dynamic router looks up pre-compiled JSX components from [`data/DYNAMIC_MAPS.tsx`](file:///d:/VIACAM-PRODUCTIONS/synergy-new-v3/data/DYNAMIC_MAPS.tsx):
- `services`: 18 departments (Medical Oncology, Surgical Oncology, Radiation Oncology, Gynecology, Neurology, etc.)
- `patient-care`: Emergency Care, Second Opinion, In-Patient Facilities, Out-Patient Clinic, Health Checks, Insurance
- `health-library`: Types of Cancer, Cancer Prevention, Diagnosis & Staging, Nutrition & Wellness, FAQs
- `survivors`: Stories of Hope, Counseling, Rehabilitation, Volunteer, Awareness
- `doctors`: Doctor roster listing
- `cancer-care`: Cancer Care Comprehensive Portal
- `institute`: Institute infrastructure and hospital facilities
- `centers`: Centers of Excellence
- `leadership`: Dynamic import of executive director biography components (`Dr-Alok-Tiwari`, `Dr-Saurabh-Mishra`, `Dr-Anjali-Jain`)

### 3.5 Admin Portal Routes Manifest
Admin routes are not localized with `/en` or `/hi`; they live under `/admin`.

| Admin URL Path | File Path | Component Type | Server-Side RBAC Guard Present? |
| :--- | :--- | :--- | :--- |
| `/admin/login` | `app/admin/login/page.tsx` | **Client** | Publicly accessible login page |
| `/admin` | `app/admin/(dashboard)/page.tsx` | **Server** | Authenticated session check; renders overview KPIs |
| `/admin/appointments` | `app/admin/(dashboard)/appointments/page.tsx` | **Server** (wraps Client) | **Yes** (`canAccessModule(session, "appointments")`) |
| `/admin/callbacks` | `app/admin/(dashboard)/callbacks/page.tsx` | **Server** (wraps Client) | **Yes** (`canAccessModule(session, "callbacks")`) |
| `/admin/careers` | `app/admin/(dashboard)/careers/page.tsx` | **Server** (wraps Client) | **Yes** (`canAccessModule(session, "careers")`) |
| `/admin/cms` | `app/admin/(dashboard)/cms/page.tsx` | **Client** | **NO** (Client-side redirect in `AdminShell` only) |
| `/admin/leadership` | `app/admin/(dashboard)/leadership/page.tsx` | **Client** | **NO** (Client-side redirect in `AdminShell` only) |
| `/admin/media` | `app/admin/(dashboard)/media/page.tsx` | **Client** | **NO** (Client-side redirect in `AdminShell` only) |
| `/admin/seo` | `app/admin/(dashboard)/seo/page.tsx` | **Client** | **NO** (Client-side redirect in `AdminShell` only) |
| `/admin/testimonials`| `app/admin/(dashboard)/testimonials/page.tsx` | **Client** | **NO** (Client-side redirect in `AdminShell` only) |
| `/admin/users` | `app/admin/(dashboard)/users/page.tsx` | **Server** (wraps Client) | **Yes** (`canAccessModule(session, "users")`) |

---

## 4. Internationalization (i18n)

### 4.1 Library & Storage
Internationalization is powered by **`next-intl`** (`v4.13.1`).
- Translation files are stored on the filesystem as large static JSON files:
  - [`data/messages/en.json`](file:///d:/VIACAM-PRODUCTIONS/synergy-new-v3/data/messages/en.json) (595,771 bytes, 59 top-level namespaces)
  - [`data/messages/hi.json`](file:///d:/VIACAM-PRODUCTIONS/synergy-new-v3/data/messages/hi.json) (1,003,893 bytes, 59 top-level namespaces)
- How messages are resolved: [`i18n/request.ts`](file:///d:/VIACAM-PRODUCTIONS/synergy-new-v3/i18n/request.ts) imports the JSON dictionary corresponding to the active locale:
  ```typescript
  export default getRequestConfig(async ({ requestLocale }) => {
    const requested = await requestLocale;
    const locale = hasLocale(routing.locales, requested) ? requested : routing.defaultLocale;
    return {
      locale,
      messages: (await import(`@/data/messages/${locale}.json`)).default
    };
  });
  ```

### 4.2 Translation Pipeline Disconnect
The database model [`models/TranslationOverride.ts`](file:///d:/VIACAM-PRODUCTIONS/synergy-new-v3/models/TranslationOverride.ts) was created to store runtime overrides for translations. When a CMS editor modifies homepage content or translation keys in the admin panel:
1. The route handler [`app/api/admin/cms/homepage/route.ts`](file:///d:/VIACAM-PRODUCTIONS/synergy-new-v3/app/api/admin/cms/homepage/route.ts) attempts to execute `fs.writeFileSync` to write changes back to `data/messages/en.json` and `hi.json`.
2. It simultaneously executes `TranslationOverride.findOneAndUpdate(...)` to back up the changes to MongoDB.
3. **The Disconnect:** The public-facing site in `i18n/request.ts` **never queries `TranslationOverride`**. It only reads static JSON files via `await import(...)`.
4. In production environments (such as Vercel serverless functions), `fs.writeFileSync` targeting the repository directory will either throw an `EROFS: read-only file system` error or write to an ephemeral container disk that vanishes on the next request. Therefore, **CMS edits made in the admin panel do not persist to the live public site**.

### 4.3 Audit of Hardcoded vs. Localized Strings
While `next-intl` covers the bulk of marketing copy, substantial portions of the site remain hardcoded in English:

| Section / Component | File Path | Current Status | Hardcoded Elements |
| :--- | :--- | :--- | :--- |
| **Book Appointment Form** | `components/forms/BookAppointmentForm.tsx` | **Hardcoded (English)** | Field labels ("Patient Name", "Phone Number", "Preferred Time"), placeholders, validation error messages, buttons ("Book Appointment", "Book Emergency Appointment"), disclaimer ("Our staff will confirm..."). |
| **Search Page** | `app/[locale]/(with nav and footer)/(other routes)/search/page.tsx` | **Hardcoded (English)** | Entire search filter UI, categories, mock doctor descriptions, specialty tags. |
| **Contact Info & Direct Lines** | `data/contactData.ts` | **Hardcoded** | Hospital names, addresses, direct telephone numbers, ambulance desk numbers, social media URLs. |
| **Insurance Partners** | `components/global/InsurancePartners.tsx` | **Hardcoded (English)** | Company names (17 insurance providers) and logo paths are static arrays inside the component. |
| **Terms & Conditions** | `app/[locale]/(with nav and footer)/(other routes)/terms-and-conditions/page.tsx` | **Hardcoded (English)** | Placeholder text only (`TermsAndConditionsPage`). |
| **Dynamic Cancer Pages** | `data/CANCER_TYPES.ts` | **Hardcoded (English)** | Anatomical organ descriptions, clinical staging criteria, survival statistics. |
| **Doctors Catalog** | `data/doctors.ts` | **Partially Localized** | Falls back to English strings for doctor names, qualifications, and consultation days if translation key is missing. |
| **Request Callback Form** | `components/forms/RequestCallBackForm.tsx` | **Fully Localized** | Reads labels, placeholders, validation, and toast messages from `footer.requestCallback` namespace. |
| **Career Form** | `components/forms/CareerForm.tsx` | **Fully Localized** | Reads labels, dropdown departments, file upload hints, and toasts from `CareerForm` namespace. |

---

## 5. Forms Architecture & Submissions

The platform contains **three core user-facing inquiry forms**. Below is the detailed forensic analysis of each form.

---

### 5.1 Callback Request Form

#### Component & Placement
- **Component File:** [`components/forms/RequestCallBackForm.tsx`](file:///d:/VIACAM-PRODUCTIONS/synergy-new-v3/components/forms/RequestCallBackForm.tsx)
- **Used On:** Mounted site-wide in the footer via [`components/global/FooterFormContainer.tsx`](file:///d:/VIACAM-PRODUCTIONS/synergy-new-v3/components/global/FooterFormContainer.tsx).

#### Fields & Validation Schema
Form validation is executed using **Zod** (`zodResolver`):

```typescript
const formSchema = useMemo(() => z.object({
    name: z.string().min(3, t("validation.nameMin")).max(80, t("validation.nameMax")),
    number: z.string()
        .min(10, t("validation.phoneMin"))
        .max(13, t("validation.phoneMax"))
        .regex(/^[0-9]+$/, t("validation.phoneInvalid"))
}), [t]);
```

| Field Name | Input Type | Required? | Validation Rules |
| :--- | :--- | :--- | :--- |
| `name` | Text (`Input`) | Required | Min 3 chars, max 80 chars. |
| `number` | Number/Text (`Input`) | Required | Min 10 digits, max 13 digits, regex: `/^[0-9]+$/`. |

#### Submit Flow & Critical Disconnect
- **Client Implementation:**
  The component imports `useForm as useFormspreeForm` from `@formspree/react`:
  ```typescript
  const [state, handleFormspreeSubmit] = useFormspreeForm("mwpoaewv");
  ...
  const onSubmit = async (data: z.infer<typeof formSchema>) => {
      await handleFormspreeSubmit(data);
  };
  ```
- **The Disconnect:**
  The form submits directly to **Formspree** (ID: `mwpoaewv`). **It never calls `/api/callbacks`**.
  Meanwhile, an API route handler exists at [`app/api/callbacks/route.ts`](file:///d:/VIACAM-PRODUCTIONS/synergy-new-v3/app/api/callbacks/route.ts) that inserts records into the MongoDB `CallbackRequest` collection. Because the client form does not invoke this endpoint, **no callback requests from website visitors ever reach the database or the Admin Panel's Callbacks page**.

#### Backend Storage Model ([`models/CallbackRequest.ts`](file:///d:/VIACAM-PRODUCTIONS/synergy-new-v3/models/CallbackRequest.ts))
```typescript
{
  name: { type: String, required: true, trim: true },
  number: { type: String, required: true, trim: true },
  status: {
    type: String,
    enum: ["pending", "called", "not_reachable", "closed"],
    default: "pending",
    index: true
  },
  notes: { type: String, default: "" },
  calledBy: { type: String, default: "" }
}
```

#### Notifications, Spam & UX
- **Notifications:** Sent via Formspree's email routing. No SMS or WhatsApp alerts.
- **Spam / Abuse Protection:** **NOT FOUND**. No CAPTCHA (Turnstile/reCAPTCHA), no honeypot field, and no IP rate limiting.
- **UX & Bilingual Support:** Success/failure toasts use `sonner` and retrieve localized strings from `footer.requestCallback.toast`.

---

### 5.2 Book Appointment Form

#### Component & Placement
- **Component File:** [`components/forms/BookAppointmentForm.tsx`](file:///d:/VIACAM-PRODUCTIONS/synergy-new-v3/components/forms/BookAppointmentForm.tsx)
- **Used On:** [`app/[locale]/(with nav and footer)/(other routes)/book-appointment/page.tsx`](file:///d:/VIACAM-PRODUCTIONS/synergy-new-v3/app/[locale]/(with%20nav%20and%20footer)/(other%20routes)/book-appointment/page.tsx). Also pre-populated when navigating from doctor cards via URL search parameters (`?doctor=...&department=...`).

#### Fields & Validation Schema
Form validation is executed using **Zod** (`zodResolver`):

```typescript
const formSchema = z.object({
  patientName: z.string().min(3, "Name must be at least 3 characters"),
  phoneNumber: z.string().min(10, "Please enter a valid phone number"),
  email: z.string().email("Please enter a valid email address").optional(),
  message: z.string().optional(),
  department: z.string({ message: "Please select a department" }).optional(),
  selectedDoctor: z.string({ message: "Please select a doctor" }).optional(),
  appointmentDate: z.date({ message: "Please select a date for your appointment" }).optional(),
  timeSlot: z.string({ message: "Please select a time slot" }).optional(),
  insurance: z.string().optional(),
  emergency: z.boolean().default(false).optional(),
});
```

| Field Name | Type | Required? | Validation Rules |
| :--- | :--- | :--- | :--- |
| `patientName` | Text (`Input`) | Required | Minimum 3 characters. |
| `phoneNumber` | Phone (`PhoneInput`) | Required | Minimum 10 characters (international format supported, default: `IN`). |
| `email` | Email (`Input`) | Optional | Must be valid email if provided. |
| `department` | Dropdown (`Select`) | Optional | Selection from unified list derived from doctors and departments. |
| `selectedDoctor` | Dropdown (`Select`) | Optional | Auto-filters doctors based on selected department. |
| `appointmentDate`| Date Picker (`Calendar`) | Optional | Disables past dates, Sundays, and dates > 30 days ahead. |
| `timeSlot` | Dropdown (`Select`) | Optional | Selection from predefined slots in [`data/timeSlot.ts`](file:///d:/VIACAM-PRODUCTIONS/synergy-new-v3/data/timeSlot.ts). |
| `insurance` | Text (`Input`) | Optional | Insurance provider name. |
| `message` | Textarea | Optional | Clinical notes, patient symptoms. |
| `emergency` | Boolean | Optional | Set to `true` if clicking "Book Emergency Appointment". Default `false`. |

#### Submit Flow & Critical Disconnect
In [`components/forms/BookAppointmentForm.tsx`](file:///d:/VIACAM-PRODUCTIONS/synergy-new-v3/components/forms/BookAppointmentForm.tsx), lines 250–264:
```typescript
/**
 * 2️⃣ Save to MongoDB (SOURCE OF TRUTH)
 */
// const dbRes = await fetch("/api/appointments", {
//   method: "POST",
//   headers: { "Content-Type": "application/json" },
//   body: JSON.stringify(dbPayload),
// })

// if (!dbRes.ok) {
//   throw new Error("Failed to save appointment in DB")
// }

/**
 * 3️⃣ Send Email via Formspree (formatted for humans)
 */
await handleSubmit({ ... })
```

**CRITICAL FINDING:**
1. **The MongoDB API call is commented out in production code.**
2. Appointment inquiries submit **exclusively to Formspree** (form ID: `xldbldyr`).
3. As a result, the MongoDB `Appointment` collection receives zero records from this form. The Admin Panel Appointments tab (`/admin/appointments`) remains empty unless records are manually inserted via API or database tools.
4. Patient health information (symptoms, doctor requested, emergency status) is sent to Formspree's third-party servers.

#### Backend Storage Model ([`models/Appointment.ts`](file:///d:/VIACAM-PRODUCTIONS/synergy-new-v3/models/Appointment.ts))
```typescript
{
  patientName: { type: String, required: true, minlength: 3 },
  phoneNumber: { type: String, required: true },
  email: { type: String },
  message: { type: String },
  department: { type: String },
  selectedDoctor: { type: String },
  appointmentDate: { type: Date },
  timeSlot: { type: String },
  insurance: { type: String },
  emergency: { type: Boolean, default: false },
  status: {
    type: String,
    enum: ["pending", "confirmed", "cancelled"],
    default: "pending"
  }
}
```

#### Notifications, Spam & UX
- **Notifications:** Delivered to the hospital via Formspree notification emails. No direct SMS, WhatsApp, or Nodemailer integration.
- **Spam / Abuse Protection:** **NOT FOUND**. No CAPTCHA or rate limiting.
- **UX & Bilingual Support:** **English only**. Labels, placeholder text, and error messages are hardcoded in English.

---

### 5.3 Career / Job Application Form

#### Component & Placement
- **Component File:** [`components/forms/CareerForm.tsx`](file:///d:/VIACAM-PRODUCTIONS/synergy-new-v3/components/forms/CareerForm.tsx)
- **Used On:** [`app/[locale]/(with nav and footer)/(other routes)/careers/page.tsx`](file:///d:/VIACAM-PRODUCTIONS/synergy-new-v3/app/[locale]/(with%20nav%20and%20footer)/(other%20routes)/careers/page.tsx).

#### Fields & Validation Schema
Form validation is executed using **Zod** (`zodResolver`):

```typescript
const formSchema = useMemo(() => z.object({
    name: z.string().min(3, t("validation.nameMin")).max(80, t("validation.nameMax")),
    sex: z.enum(["male", "female", "other"], { message: t("validation.sexRequired") }),
    department: z.string().min(1, t("validation.deptRequired")),
    number: z.string()
        .min(10, t("validation.phoneMin"))
        .max(13, t("validation.phoneMax"))
        .regex(/^[0-9]+$/, t("validation.phoneInvalid")),
    email: z.string().email(t("validation.emailInvalid")),
    resume: z.custom<FileList>()
        .refine((files) => files?.length === 1, t("validation.resumeRequired"))
        .refine((files) => files?.[0]?.size <= MAX_RESUME_SIZE_MB * 1024 * 1024, t("validation.resumeSize"))
        .refine((files) => ACCEPTED_RESUME_TYPES.includes(files?.[0]?.type), t("validation.resumeType")),
}), [t]);
```

| Field Name | Type | Required? | Validation Rules |
| :--- | :--- | :--- | :--- |
| `name` | Text (`Input`) | Required | Min 3 chars, max 80 chars. |
| `sex` | Dropdown (`Select`) | Required | Enum: `male`, `female`, `other`. |
| `department` | Dropdown (`Select`) | Required | Enum: `doctors`, `operations`, `reception`, `nursing`, `maintenance`, `marketing`, `it`, `tpa`, `tele-caller`, `other`. |
| `number` | Number/Text (`Input`) | Required | Min 10, max 13 digits, regex: `/^[0-9]+$/`. |
| `email` | Email (`Input`) | Required | Valid email address format. |
| `resume` | File Upload (Drag & Drop) | Required | Single file, types: PDF, DOC, DOCX. Client limit: 5MB. |

#### Submit Flow & File Handling Mismatch
1. The client packages fields and the resume file into a `FormData` object and sends a `POST` request to [`app/api/career-form/route.ts`](file:///d:/VIACAM-PRODUCTIONS/synergy-new-v3/app/api/career-form/route.ts).
2. **File Size Limit Mismatch:**
   - In [`components/forms/CareerForm.tsx`](file:///d:/VIACAM-PRODUCTIONS/synergy-new-v3/components/forms/CareerForm.tsx) (line 21): `const MAX_RESUME_SIZE_MB = 5;`
   - In [`app/api/career-form/route.ts`](file:///d:/VIACAM-PRODUCTIONS/synergy-new-v3/app/api/career-form/route.ts) (line 9): `const MAX_RESUME_SIZE_MB = 2;`
   - **Bug:** If an applicant attaches a 3.5MB resume, client validation passes, but the server rejects the request with HTTP 400: `"File must be under 2MB."`
3. **Resume Handling & Storage:**
   - The server converts the file to a `Buffer` (`Buffer.from(await resume.arrayBuffer())`).
   - The buffer is attached directly to an outgoing email sent via `nodemailer` to **`hrdsynergy1@gmail.com`**.
   - The server creates a record in MongoDB [`models/CareerSubmission.ts`](file:///d:/VIACAM-PRODUCTIONS/synergy-new-v3/models/CareerSubmission.ts):
     ```typescript
     await CareerSubmission.create({
         name, sex, department, number, email,
         resumeFileName: resume.name,
         status: "new",
     });
     ```
   - **Crucial Storage Observation:** The file buffer is **never saved to ImageKit, S3, or MongoDB GridFS**. Fields `resumeUrl` and `resumeFileId` remain empty. Consequently, **the HR Manager cannot download or preview resumes from the Admin Panel**. Resumes exist solely as email attachments in `hrdsynergy1@gmail.com`.

#### Status & Recruitment Workflow
- Status enum in model: `"new" | "reviewed" | "shortlisted" | "rejected" | "hired"`. Default is `"new"`.
- Editable by administrators from the careers dashboard via `PATCH /api/admin/careers/[id]`.

#### Notifications, Spam & UX
- **Notifications:** Sent immediately via Gmail SMTP to `hrdsynergy1@gmail.com` with applicant details and attached resume.
- **Spam Protection:** **NOT FOUND**. No CAPTCHA or submission rate limiting.
- **UX & Bilingual Support:** Fully localized. Form labels, validation errors, and success toasts are loaded from the `CareerForm` namespace.

---

## 6. Database / Data Layer

### 6.1 Connection & Engine
- **ORM / ODM:** Mongoose `9.7.4`
- **Database:** MongoDB Atlas (or local MongoDB), specified via `process.env.MONGODB_URI`.
- **Database Name:** Explicitly set to `"synergy_hospital"` in [`lib/mongodb.ts`](file:///d:/VIACAM-PRODUCTIONS/synergy-new-v3/lib/mongodb.ts):
  ```typescript
  cached!.promise = mongoose.connect(uri, {
    bufferCommands: false,
    dbName: "synergy_hospital",
  });
  ```
- **Connection Caching:** Implements global connection promise caching on `global.mongoose` to prevent connection exhaustion in serverless environments.

### 6.2 Full Schema Definitions

#### 1. `User` Model ([`models/User.ts`](file:///d:/VIACAM-PRODUCTIONS/synergy-new-v3/models/User.ts))
Stores administrative staff accounts and roles.
```typescript
const UserSchema = new Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true, index: true },
    passwordHash: { type: String, default: "" },
    role: {
      type: String,
      enum: ["super_admin", "content_editor", "reception", "seo_specialist", "custom"],
      default: "content_editor",
    },
    customPermissions: { type: [String], default: [] },
    isActive: { type: Boolean, default: true },
    isTempPassword: { type: Boolean, default: false },
    authProvider: { type: String, enum: ["credentials", "google"], default: "credentials" },
    lastLogin: { type: Date },
  },
  { timestamps: true }
);
```

#### 2. `Appointment` Model ([`models/Appointment.ts`](file:///d:/VIACAM-PRODUCTIONS/synergy-new-v3/models/Appointment.ts))
Stores patient appointment booking requests.
```typescript
const AppointmentSchema = new Schema(
  {
    patientName: { type: String, required: true, minlength: 3 },
    phoneNumber: { type: String, required: true },
    email: { type: String },
    message: { type: String },
    department: { type: String },
    selectedDoctor: { type: String },
    appointmentDate: { type: Date },
    timeSlot: { type: String },
    insurance: { type: String },
    emergency: { type: Boolean, default: false },
    status: {
      type: String,
      enum: ["pending", "confirmed", "cancelled"],
      default: "pending",
    },
  },
  { timestamps: true }
);
```

#### 3. `CallbackRequest` Model ([`models/CallbackRequest.ts`](file:///d:/VIACAM-PRODUCTIONS/synergy-new-v3/models/CallbackRequest.ts))
Stores telephone callback requests from website visitors.
```typescript
const CallbackRequestSchema = new Schema(
  {
    name: { type: String, required: true, trim: true },
    number: { type: String, required: true, trim: true },
    status: {
      type: String,
      enum: ["pending", "called", "not_reachable", "closed"],
      default: "pending",
      index: true,
    },
    notes: { type: String, default: "" },
    calledBy: { type: String, default: "" },
  },
  { timestamps: true }
);
```

#### 4. `CareerSubmission` Model ([`models/CareerSubmission.ts`](file:///d:/VIACAM-PRODUCTIONS/synergy-new-v3/models/CareerSubmission.ts))
Stores candidate applications and recruitment status.
```typescript
const CareerSubmissionSchema = new Schema(
  {
    name: { type: String, required: true, trim: true },
    sex: { type: String, default: "" },
    department: { type: String, required: true, trim: true },
    number: { type: String, required: true, trim: true },
    email: { type: String, required: true, trim: true, lowercase: true },
    resumeFileName: { type: String, default: "" },
    resumeFileId: { type: String, default: "" },
    resumeUrl: { type: String, default: "" },
    status: {
      type: String,
      enum: ["new", "reviewed", "shortlisted", "rejected", "hired"],
      default: "new",
    },
    notes: { type: String, default: "" },
  },
  { timestamps: true }
);
```

#### 5. `Leader` Model ([`models/Leader.ts`](file:///d:/VIACAM-PRODUCTIONS/synergy-new-v3/models/Leader.ts))
Stores executive doctor profiles and leadership messages.
```typescript
const LeaderSchema = new Schema(
  {
    slug: { type: String, required: true, unique: true, trim: true, index: true },
    nameEn: { type: String, required: true, trim: true },
    nameHi: { type: String, required: true, trim: true },
    roleEn: { type: String, required: true, trim: true },
    roleHi: { type: String, required: true, trim: true },
    qualificationEn: { type: String, default: "" },
    qualificationHi: { type: String, default: "" },
    shortBioEn: { type: String, default: "" },
    shortBioHi: { type: String, default: "" },
    image: { type: String, required: true },
    fullImage: { type: String, default: "" },
    greetingEn: { type: String, default: "Namaste and Warm Greetings," },
    greetingHi: { type: String, default: "नमस्ते एवं सादर अभिवादन," },
    messageEn: { type: [String], default: [] },
    messageHi: { type: [String], default: [] },
    visionTitleEn: { type: String, default: "Our Vision for Care" },
    visionTitleHi: { type: String, default: "स्वास्थ्य सेवा के लिए हमारा दृष्टिकोण" },
    visionTextEn: { type: String, default: "" },
    visionTextHi: { type: String, default: "" },
    commitmentEn: { type: [String], default: [] },
    commitmentHi: { type: [String], default: [] },
    closingEn: { type: String, default: "With Warm Regards," },
    closingHi: { type: String, default: "सादर शुभकामनाओं सहित," },
    organizationEn: { type: String, default: "Synergy Super Speciality Hospital & Cancer Institute" },
    organizationHi: { type: String, default: "सिनर्जी सुपर-स्पेशलिटी हॉस्पिटल एवं कैंसर संस्थान" },
    order: { type: Number, default: 0 },
    isActive: { type: Boolean, default: true, index: true },
    createdBy: { type: String },
    updatedBy: { type: String },
  },
  { timestamps: true }
);
```

#### 6. `MediaAsset` Model ([`models/MediaAsset.ts`](file:///d:/VIACAM-PRODUCTIONS/synergy-new-v3/models/MediaAsset.ts))
Tracks media files uploaded to ImageKit.
```typescript
const MediaAssetSchema = new Schema(
  {
    fileId: { type: String, required: true, unique: true, index: true },
    name: { type: String, required: true, trim: true },
    url: { type: String, required: true },
    thumbnailUrl: { type: String, default: "" },
    fileType: { type: String, enum: ["image", "video", "document"], default: "image" },
    mimeType: { type: String, default: "" },
    size: { type: Number, default: 0 },
    width: { type: Number },
    height: { type: Number },
    altText: {
      en: { type: String, default: "" },
      hi: { type: String, default: "" },
    },
    caption: {
      en: { type: String, default: "" },
      hi: { type: String, default: "" },
    },
    tags: { type: [String], default: [] },
    uploadedBy: { type: String, default: "" },
  },
  { timestamps: true }
);
```

#### 7. `SEOMetadata` Model ([`models/SEOMetadata.ts`](file:///d:/VIACAM-PRODUCTIONS/synergy-new-v3/models/SEOMetadata.ts))
Stores per-page SEO titles, descriptions, and OpenGraph images.
```typescript
const SEOMetadataSchema = new Schema(
  {
    path: { type: String, required: true, trim: true, index: true },
    locale: { type: String, enum: ["en", "hi"], required: true, default: "en", index: true },
    title: { type: String, required: true, trim: true },
    description: { type: String, required: true, trim: true },
    keywords: { type: [String], default: [] },
    ogImage: { type: String, default: "" },
    canonicalUrl: { type: String, default: "" },
    structuredData: { type: String, default: "" },
    updatedBy: { type: String, default: "" },
  },
  { timestamps: true }
);
SEOMetadataSchema.index({ path: 1, locale: 1 }, { unique: true });
```

#### 8. `Testimonial` Model ([`models/Testimonial.ts`](file:///d:/VIACAM-PRODUCTIONS/synergy-new-v3/models/Testimonial.ts))
Stores patient stories, written testimonials, and YouTube/video links.
```typescript
const TestimonialSchema = new Schema(
  {
    type: { type: String, enum: ["written", "video"], required: true, default: "written", index: true },
    patientNameEn: { type: String, required: true, trim: true },
    patientNameHi: { type: String, required: true, trim: true },
    storyEn: { type: String, default: "" },
    storyHi: { type: String, default: "" },
    videoTitleEn: { type: String, default: "" },
    videoTitleHi: { type: String, default: "" },
    image: { type: String, required: true },
    videoUrl: { type: String, default: "" },
    rating: { type: Number, default: 5, min: 1, max: 5 },
    treatmentEn: { type: String, default: "Comprehensive Cancer Care" },
    treatmentHi: { type: String, default: "कैंसर एवं सुपर-स्पेशलिटी उपचार" },
    locationEn: { type: String, default: "Eastern UP" },
    locationHi: { type: String, default: "पूर्वांचल" },
    order: { type: Number, default: 0 },
    isFeatured: { type: Boolean, default: true },
    isActive: { type: Boolean, default: true, index: true },
    createdBy: { type: String },
    updatedBy: { type: String },
  },
  { timestamps: true }
);
```

#### 9. `PageContent` Model ([`models/PageContent.ts`](file:///d:/VIACAM-PRODUCTIONS/synergy-new-v3/models/PageContent.ts))
Stores unstructured content blocks for dynamic pages.
```typescript
const PageContentSchema = new Schema(
  {
    pageKey: { type: String, required: true, trim: true, index: true },
    sectionKey: { type: String, required: true, trim: true, index: true },
    locale: { type: String, enum: ["en", "hi"], required: true, default: "en", index: true },
    content: { type: Schema.Types.Mixed, default: {} },
    updatedBy: { type: String, default: "" },
  },
  { timestamps: true }
);
PageContentSchema.index({ pageKey: 1, sectionKey: 1, locale: 1 }, { unique: true });
```

#### 10. `TranslationOverride` Model ([`models/TranslationOverride.ts`](file:///d:/VIACAM-PRODUCTIONS/synergy-new-v3/models/TranslationOverride.ts))
Stores database backups of `en.json` and `hi.json` namespaces.
```typescript
const TranslationOverrideSchema = new Schema(
  {
    namespace: { type: String, required: true, trim: true, index: true },
    locale: { type: String, enum: ["en", "hi"], required: true, index: true },
    data: { type: Schema.Types.Mixed, required: true },
    updatedBy: { type: String, default: "" },
  },
  { timestamps: true }
);
TranslationOverrideSchema.index({ namespace: 1, locale: 1 }, { unique: true });
```

### 6.3 Relations & Indexes
- **Relations:** The database operates as a flat document store. There are no relational foreign key populations (`.populate()`) between models. Staff who perform modifications are recorded as flat text strings (`updatedBy: user.name`).
- **Compound Unique Indexes:**
  - `SEOMetadata`: `{ path: 1, locale: 1 }`
  - `PageContent`: `{ pageKey: 1, sectionKey: 1, locale: 1 }`
  - `TranslationOverride`: `{ namespace: 1, locale: 1 }`

### 6.4 Migrations & Database Seeding Status
- **Migrations Status:** **NOT FOUND**. There is no migration runner (e.g. `migrate-mongo`). Mongoose registers collections and creates indexes automatically on boot.
- **Auto-Seeding Logic:**
  - In [`app/api/admin/leadership/route.ts`](file:///d:/VIACAM-PRODUCTIONS/synergy-new-v3/app/api/admin/leadership/route.ts), a `GET` request will auto-seed default profiles for `Dr. Alok Tiwari`, `Dr. Saurabh Mishra`, and `Dr. Anjali Jain` if the `Leader` collection is empty.
  - In [`app/api/admin/testimonials/route.ts`](file:///d:/VIACAM-PRODUCTIONS/synergy-new-v3/app/api/admin/testimonials/route.ts), a `GET` request will auto-seed 6 default written/video testimonials if the collection is empty.
- **Initial Super Admin Seed:** **NOT FOUND**. There is no seed script for the initial `User`. The first `super_admin` must be manually inserted into MongoDB via the CLI or MongoDB Compass.

---

## 7. Authentication

### 7.1 Overview & Libraries
Authentication is custom-built using:
- **`jose`** (`^6.2.13`) for signing and verifying JSON Web Tokens (JWT) using the `HS256` HMAC algorithm.
- **`bcryptjs`** (`^3.0.3`) for password salt generation (12 rounds) and comparison.
- **Next.js `cookies` API** for issuing an `HttpOnly`, `SameSite=lax` session cookie named `synergy_admin_session`.

### 7.2 Session Architecture & Secret Handling
Implemented in [`lib/auth.ts`](file:///d:/VIACAM-PRODUCTIONS/synergy-new-v3/lib/auth.ts):

```typescript
const JWT_SECRET = process.env.NEXTAUTH_SECRET || "synergy_super_secret_fallback_key_2026";
const key = new TextEncoder().encode(JWT_SECRET);
export const COOKIE_NAME = "synergy_admin_session";

export interface SessionPayload {
  userId: string;
  name: string;
  email: string;
  role: UserRole;
  customPermissions: string[];
  isTempPassword?: boolean;
}
```

- **Token Expiry:** 7 days (`.setExpirationTime("7d")`).
- **Cookie Security Settings:**
  - `httpOnly: true` (inaccessible to browser JavaScript)
  - `secure: process.env.NODE_ENV === "production"`
  - `sameSite: "lax"`
  - `maxAge: 60 * 60 * 24 * 7` (7 days in seconds)
  - `path: "/"`

### 7.3 Credentials Login Flow
1. User enters email and password at [`app/admin/login/page.tsx`](file:///d:/VIACAM-PRODUCTIONS/synergy-new-v3/app/admin/login/page.tsx).
2. Client submits JSON payload to [`app/api/admin/auth/login/route.ts`](file:///d:/VIACAM-PRODUCTIONS/synergy-new-v3/app/api/admin/auth/login/route.ts).
3. The server queries `User.findOne({ email })`.
4. Checks:
   - User exists (if not, returns 401).
   - `user.isActive === true` (if deactivated, returns 403).
   - `user.passwordHash` exists (if empty, instructs user to log in with Google).
   - Verifies password with `bcrypt.compare`.
5. Updates `user.lastLogin = new Date()`.
6. Signs a JWT containing `userId`, `name`, `email`, `role`, and `customPermissions`, setting the `synergy_admin_session` cookie.

### 7.4 Google OAuth Flow & Critical Security Vulnerability
Implemented in [`app/api/admin/auth/google/route.ts`](file:///d:/VIACAM-PRODUCTIONS/synergy-new-v3/app/api/admin/auth/google/route.ts):

```typescript
export async function POST(req: NextRequest) {
  const { credential, email, name } = await req.json();
  let targetEmail = email;
  let targetName = name;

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

  const cleanEmail = targetEmail.trim().toLowerCase();
  const user = await User.findOne({ email: cleanEmail });
  ...
  const token = await signSessionToken(sessionPayload);
  response.cookies.set(COOKIE_NAME, token, { ... });
  return response;
}
```

**CRITICAL SECURITY VULNERABILITY:**
1. **Unverified Token Decoding:** The server does not verify the cryptographic signature of the Google ID token against Google's public JWKS certificates. It splits the JWT by `.` and base64-decodes the payload (`parts[1]`).
2. **Direct Email Forgery:** If `credential` is not supplied, the route reads `email` directly from the request JSON body (`const { email } = await req.json()`).
3. **Exploit Vector:** Any attacker can send an unauthenticated POST request to `/api/admin/auth/google` with `{ "email": "admin@synergycancer.com" }`. If that email exists in the database, the server will **issue a valid 7-day Super Admin session cookie without requiring any password or Google verification**.

### 7.5 Missing Authentication Features
- **Password Reset via Email:** **NOT FOUND**. Users who forget their password cannot request a reset link. A Super Admin must click "Resend Credentials" in `/admin/users` to regenerate a temporary password.
- **Two-Factor Authentication (2FA):** **NOT FOUND**.
- **Brute Force / Rate Limiting:** **NOT FOUND**. Neither `/api/admin/auth/login` nor `/api/admin/auth/google` has rate limiting.

---

## 8. RBAC / Authorization Matrix

### 8.1 Roles Defined
Defined in [`models/User.ts`](file:///d:/VIACAM-PRODUCTIONS/synergy-new-v3/models/User.ts) and [`lib/rbac.ts`](file:///d:/VIACAM-PRODUCTIONS/synergy-new-v3/lib/rbac.ts):
```typescript
export type UserRole =
  | "super_admin"
  | "content_editor"
  | "reception"
  | "seo_specialist"
  | "custom";
```

**Role Discrepancy Note:**
The hospital's planned specification mentions roles: *Super Admin, CMS Manager, HR Manager, Receptionist Manager*.
In the actual codebase:
- `super_admin`: Matches Super Admin / Admin.
- `content_editor`: Represents the CMS Manager.
- `reception`: Handles appointments, callbacks, **and careers**.
- `seo_specialist`: Manages SEO and media.
- `custom`: Uses an empty default permission set, relying on `customPermissions`.
- **`hr_manager` DOES NOT EXIST** as a distinct role. Career submissions are currently assigned to the `reception` role.

### 8.2 Permissions Map
Defined in [`lib/rbac.ts`](file:///d:/VIACAM-PRODUCTIONS/synergy-new-v3/lib/rbac.ts):

```typescript
export const PERMISSIONS = {
  // Submissions
  APPOINTMENTS_VIEW: "appointments:view",
  APPOINTMENTS_STATUS: "appointments:status",
  CALLBACKS_VIEW: "callbacks:view",
  CALLBACKS_STATUS: "callbacks:status",
  CAREERS_VIEW: "careers:view",
  CAREERS_STATUS: "careers:status",

  // Content
  CONTENT_VIEW: "content:view",
  CONTENT_EDIT: "content:edit",

  // SEO
  SEO_VIEW: "seo:view",
  SEO_EDIT: "seo:edit",

  // Media
  MEDIA_VIEW: "media:view",
  MEDIA_UPLOAD: "media:upload",
  MEDIA_DELETE: "media:delete",

  // Admin
  USERS_MANAGE: "users:manage",
  SETTINGS_MANAGE: "settings:manage",
} as const;
```

#### Role to Permission Mapping
```typescript
export const ROLE_DEFAULT_PERMISSIONS: Record<UserRole, PermissionKey[]> = {
  super_admin: Object.values(PERMISSIONS), // All 14 permissions
  reception: [
    PERMISSIONS.APPOINTMENTS_VIEW,
    PERMISSIONS.APPOINTMENTS_STATUS,
    PERMISSIONS.CALLBACKS_VIEW,
    PERMISSIONS.CALLBACKS_STATUS,
    PERMISSIONS.CAREERS_VIEW,           // Reception has access to view job applicants
  ],
  content_editor: [
    PERMISSIONS.CONTENT_VIEW,
    PERMISSIONS.CONTENT_EDIT,
    PERMISSIONS.MEDIA_VIEW,
    PERMISSIONS.MEDIA_UPLOAD,
    PERMISSIONS.MEDIA_DELETE,
    PERMISSIONS.SEO_VIEW,
  ],
  seo_specialist: [
    PERMISSIONS.SEO_VIEW,
    PERMISSIONS.SEO_EDIT,
    PERMISSIONS.MEDIA_VIEW,
    PERMISSIONS.CONTENT_VIEW,
  ],
  custom: [],                           // Relies entirely on customPermissions array
};
```

### 8.3 Enforcement Layers & Server vs. Client Discrepancies
Authorization is enforced across three distinct layers:

1. **Backend Route Guard (`withAuth`):**
   Defined in [`lib/api-guard.ts`](file:///d:/VIACAM-PRODUCTIONS/synergy-new-v3/lib/api-guard.ts). Validates session from cookie, checks `superAdminOnly` or `requiredPermission` using `hasPermission(user, perm)`. Returns HTTP 401 if not logged in, HTTP 403 if unauthorized.
2. **Dashboard Server Page Guards:**
   [`app/admin/(dashboard)/users/page.tsx`](file:///d:/VIACAM-PRODUCTIONS/synergy-new-v3/app/admin/(dashboard)/users/page.tsx), `appointments/page.tsx`, `callbacks/page.tsx`, and `careers/page.tsx` verify `canAccessModule(session, module)` on the server and call `redirect("/admin")` if unauthorized.
3. **Client-Side Shell Guard (`admin-shell.tsx`):**
   [`app/admin/(dashboard)/admin-shell.tsx`](file:///d:/VIACAM-PRODUCTIONS/synergy-new-v3/app/admin/(dashboard)/admin-shell.tsx) inspects `canAccessModule(user, module)` on the client. If unauthorized, it displays a toast and sets a `setTimeout` redirect for 1000ms.
   - **Frontend-Only Guard Flaw:**
     The pages for `/admin/cms`, `/admin/leadership`, `/admin/media`, `/admin/seo`, and `/admin/testimonials` **are Client Components (`"use client"`) that lack server-side page guards**. An unauthorized user navigating directly to `/admin/cms` will briefly load and mount the CMS Studio UI before the client-side 1000ms timer redirects them.

### 8.4 Complete API & Route RBAC Audit

| Method | Path | Auth Guard | Required Permission / Role | Enforcing File |
| :--- | :--- | :--- | :--- | :--- |
| **GET** | `/api/admin/appointments` | `withAuth` | `appointments:view` | `app/api/admin/appointments/route.ts` |
| **PATCH**| `/api/admin/appointments/[id]` | `withAuth` | `appointments:status` | `app/api/admin/appointments/[id]/route.ts` |
| **DELETE**| `/api/admin/appointments/[id]` | `withAuth` | `appointments:status` | `app/api/admin/appointments/[id]/route.ts` |
| **GET** | `/api/admin/callbacks` | `withAuth` | `callbacks:view` | `app/api/admin/callbacks/route.ts` |
| **PATCH**| `/api/admin/callbacks/[id]` | `withAuth` | `callbacks:status` | `app/api/admin/callbacks/[id]/route.ts` |
| **DELETE**| `/api/admin/callbacks/[id]` | `withAuth` | `callbacks:status` | `app/api/admin/callbacks/[id]/route.ts` |
| **GET** | `/api/admin/careers` | `withAuth` | `careers:view` | `app/api/admin/careers/route.ts` |
| **PATCH**| `/api/admin/careers/[id]` | `withAuth` | `careers:status` | `app/api/admin/careers/[id]/route.ts` |
| **DELETE**| `/api/admin/careers/[id]` | `withAuth` | `careers:status` | `app/api/admin/careers/[id]/route.ts` |
| **GET** | `/api/admin/cms/homepage` | `withAuth` | `content:view` | `app/api/admin/cms/homepage/route.ts` |
| **POST** | `/api/admin/cms/homepage` | `withAuth` | `content:edit` | `app/api/admin/cms/homepage/route.ts` |
| **GET** | `/api/admin/content` | `withAuth` | `content:view` | `app/api/admin/content/route.ts` |
| **POST** | `/api/admin/content` | `withAuth` | `content:edit` | `app/api/admin/content/route.ts` |
| **GET** | `/api/admin/leadership` | `withAuth` | `content:view` | `app/api/admin/leadership/route.ts` |
| **POST** | `/api/admin/leadership` | `withAuth` | `content:edit` | `app/api/admin/leadership/route.ts` |
| **DELETE**| `/api/admin/leadership` | `withAuth` | `content:edit` | `app/api/admin/leadership/route.ts` |
| **GET** | `/api/admin/media` | `withAuth` | `media:view` | `app/api/admin/media/route.ts` |
| **POST** | `/api/admin/media` | `withAuth` | `media:upload` | `app/api/admin/media/route.ts` |
| **DELETE**| `/api/admin/media` | `withAuth` | `media:delete` | `app/api/admin/media/route.ts` |
| **GET** | `/api/admin/media/auth` | `withAuth` | `media:upload` | `app/api/admin/media/auth/route.ts` |
| **PATCH**| `/api/admin/media/[id]` | `withAuth` | `media:upload` | `app/api/admin/media/[id]/route.ts` |
| **DELETE**| `/api/admin/media/[id]` | `withAuth` | `media:delete` | `app/api/admin/media/[id]/route.ts` |
| **GET** | `/api/admin/seo` | `withAuth` | `seo:view` | `app/api/admin/seo/route.ts` |
| **POST** | `/api/admin/seo` | `withAuth` | `seo:edit` | `app/api/admin/seo/route.ts` |
| **DELETE**| `/api/admin/seo/[id]` | `withAuth` | `seo:edit` | `app/api/admin/seo/[id]/route.ts` |
| **GET** | `/api/admin/testimonials` | `withAuth` | `content:view` | `app/api/admin/testimonials/route.ts` |
| **POST** | `/api/admin/testimonials` | `withAuth` | `content:edit` | `app/api/admin/testimonials/route.ts` |
| **DELETE**| `/api/admin/testimonials` | `withAuth` | `content:edit` | `app/api/admin/testimonials/route.ts` |
| **GET** | `/api/admin/translations` | `withAuth` | `content:view` | `app/api/admin/translations/route.ts` |
| **POST** | `/api/admin/translations` | `withAuth` | `content:edit` | `app/api/admin/translations/route.ts` |
| **GET** | `/api/admin/users` | `withAuth` | `super_admin` only | `app/api/admin/users/route.ts` |
| **POST** | `/api/admin/users` | `withAuth` | `super_admin` only | `app/api/admin/users/route.ts` |
| **PATCH**| `/api/admin/users/[id]` | `withAuth` | `super_admin` only | `app/api/admin/users/[id]/route.ts` |
| **DELETE**| `/api/admin/users/[id]` | `withAuth` | `super_admin` only | `app/api/admin/users/[id]/route.ts` |
| **POST** | `/api/admin/auth/change-password`| `withAuth`| Any authenticated user | `app/api/admin/auth/change-password/route.ts`|
| **POST** | `/api/admin/auth/login` | None | Public | `app/api/admin/auth/login/route.ts` |
| **POST** | `/api/admin/auth/logout` | None | Public | `app/api/admin/auth/logout/route.ts` |
| **GET** | `/api/admin/auth/me` | None (manual) | Returns session or `{ authenticated: false }` | `app/api/admin/auth/me/route.ts` |
| **POST** | `/api/admin/auth/google` | None | Public (INSECURE) | `app/api/admin/auth/google/route.ts` |
| **GET** | `/api/appointments` | **NONE** | **UNPROTECTED (Leaks all patient records!)** | `app/api/appointments/route.ts` |
| **POST** | `/api/appointments` | **NONE** | Public submission | `app/api/appointments/route.ts` |
| **PATCH**| `/api/appointments/[id]/status` | **NONE** | **UNPROTECTED (Allows unauthorized status tampering!)** | `app/api/appointments/[id]/status/route.ts` |
| **POST** | `/api/callbacks` | **NONE** | Public submission | `app/api/callbacks/route.ts` |
| **POST** | `/api/career-form` | **NONE** | Public submission | `app/api/career-form/route.ts` |

---

## 9. Content Management System (CMS)

### 9.1 CMS Architecture
The CMS is custom-built and operates across three models:
1. **Homepage & Section Translation Editor:** Modifies namespaces in `data/messages/en.json` and `hi.json`, backed up to MongoDB `TranslationOverride`.
2. **Dedicated Entity Managers:**
   - **Leadership Manager (`/admin/leadership`):** Controls biographies, qualifications, greeting messages, and vision statements for executive directors using MongoDB `Leader`.
   - **Testimonials Manager (`/admin/testimonials`):** Controls patient stories, ratings, and video embeds using MongoDB `Testimonial`.
   - **Media Vault (`/admin/media`):** Manages CDN-hosted media assets using ImageKit and MongoDB `MediaAsset`.
   - **SEO Studio (`/admin/seo`):** Manages per-path metadata using MongoDB `SEOMetadata`.
3. **Generic Content Blocks (`/api/admin/content`):** Backend endpoint backed by `PageContent` for arbitrary key-value content.

### 9.2 Content Storage per Language
- In `Leader` and `Testimonial`, bilingual fields are stored as parallel properties on the same document:
  - English: `nameEn`, `roleEn`, `qualificationEn`, `messageEn: string[]`, `visionTextEn`.
  - Hindi: `nameHi`, `roleHi`, `qualificationHi`, `messageHi: string[]`, `visionTextHi`.
- In `SEOMetadata` and `PageContent`, locale is an indexed field: `{ path: "/", locale: "en" }` and `{ path: "/", locale: "hi" }`.
- **Handling of Missing Translations:**
  If a Hindi translation key is missing in `next-intl`, it does not automatically fall back to English at the framework level unless configured in message loading. When missing, `next-intl` returns the translation key path as raw text.

### 9.3 Revalidation Flow
When an administrator saves content in the CMS:
1. The route handler calls Next.js `revalidatePath`:
   ```typescript
   revalidatePath("/", "layout");
   revalidatePath("/en", "layout");
   revalidatePath("/hi", "layout");
   ```
2. **The Disconnect:** Because the public site reads directly from static JSON files (`messages/en.json` and `hi.json`) which cannot be modified in serverless production, **revalidation simply re-renders the original build-time JSON strings**. The database changes remain isolated in MongoDB.

### 9.4 Editor UI Capabilities
- Located at [`app/admin/(dashboard)/cms/page.tsx`](file:///d:/VIACAM-PRODUCTIONS/synergy-new-v3/app/admin/(dashboard)/cms/page.tsx) (CMS Studio).
- **Tabs Available:**
  1. `seo`: Title, description, keywords, OpenGraph image URL.
  2. `hero`: Video URLs, badge text, headline, subheadline, call-to-action buttons.
  3. `highlights`: Hospital statistics (beds, surgeries, robotic systems).
  4. `ayushman`: PM-JAY scheme text, eligibility notes, cashless benefits.
  5. `leadership`: Synchronizes summary bios to homepage leader cards.
  6. `insurance`: Title and subtitle for insurance partners.
  7. `faqs`: Accordion question and answer editor with add/delete triggers.
- **Rich Text Editor:** **NOT FOUND**. The CMS uses standard multiline `<Textarea>` components. There is no WYSIWYG editor (such as TipTap, Quill, or Lexical) for bolding, bullet points, or inline hyperlinks.
- **Media Upload Component:** [`components/admin/ImageKitUploader.tsx`](file:///d:/VIACAM-PRODUCTIONS/synergy-new-v3/components/admin/ImageKitUploader.tsx) provides drag-and-drop file upload to ImageKit with progress bars and clipboard copy for CDN URLs.

### 9.5 Content That Remains Hardcoded (Not Editable in CMS)
The following website content cannot be edited through the admin panel:
- All 18 clinical oncology and super-speciality department detail pages (`SingleServicePage.tsx`)
- Specialized services catalog (`specializedServicesData.ts`)
- Diagnostic and support services (Blood Bank, Dialysis, Ambulance, Laboratory)
- Cancer types encyclopedic content (`CANCER_TYPES.ts`)
- Doctor profiles and OP schedule availability (`data/doctors.ts`)
- Hospital emergency contact numbers, ambulance hotline, and Google Map embed coordinates (`data/contactData.ts`)
- 17 Insurance provider partner names and company logos (`components/global/InsurancePartners.tsx`)
- Peripheral clinic addresses and monthly OPD dates (`components/global/PeripheralOPDs.tsx`)

### 9.6 Media Asset Management Architecture
1. **Upload Execution:** Direct client-to-CDN architecture via ImageKit.
2. The browser requests upload credentials from `/api/admin/media/auth`.
3. The server signs the request using `IMAGEKIT_PRIVATE_KEY` and returns a temporary signature, token, and expiry.
4. The browser posts `multipart/form-data` directly to `https://upload.imagekit.io/api/v1/files/upload`.
5. Upon successful upload, the client sends a `POST /api/admin/media` request to register the `fileId`, `url`, `dimensions`, and `mimeType` in MongoDB `MediaAsset`.
6. **Deletion:** `DELETE /api/admin/media?fileId=...` calls `imagekit.deleteFile(fileId)` to purge the asset from the ImageKit CDN and deletes the record from MongoDB.

---

## 10. Admin Panel (Current State)

### 10.1 Navigation & Shell Structure
- **Shell Component:** [`app/admin/(dashboard)/admin-shell.tsx`](file:///d:/VIACAM-PRODUCTIONS/synergy-new-v3/app/admin/(dashboard)/admin-shell.tsx)
- Responsive layout with desktop sidebar, mobile drawer, and top navigation bar.
- Shows current logged-in user name, email, and role badge (`super_admin`, `content_editor`, `reception`, `seo_specialist`).
- Features a "Change Password" modal allowing staff to update their temporary credentials.
- Navigation links dynamically filter based on user permissions:
  - Dashboard Overview (All)
  - Appointments (`appointments:view`)
  - Callback Requests (`callbacks:view`)
  - Career Applications (`careers:view`)
  - CMS Studio (`content:view`)
  - Leadership Profiles (`content:view`)
  - Patient Testimonials (`content:view`)
  - Media Asset Vault (`media:view`)
  - SEO Studio (`seo:view`)
  - Staff Management (`users:manage` - Super Admin only)

### 10.2 Page Status Breakdown
- **Dashboard Overview (`/admin`):** Fully functional. Connects to database, counts documents across all collections, and displays metric cards and recent submissions.
- **Appointments (`/admin/appointments`):** Fully functional. Supports filtering by status (`pending`, `confirmed`, `cancelled`), emergency filter, keyword search, and CSV export.
- **Callbacks (`/admin/callbacks`):** Fully functional. Displays incoming callback phone numbers. Clicking "Mark as Called" records the current admin's name in `calledBy`.
- **Careers (`/admin/careers`):** Partially functional. Displays applicant table, contact info, and status dropdown. **Missing:** Does not allow downloading resumes (displays only filename as text).
- **CMS Studio (`/admin/cms`):** Partially functional. UI is complete for editing 10 homepage sections, but saving fails to update the public site due to filesystem write limitations.
- **Leadership Manager (`/admin/leadership`):** Fully functional UI with modal editor for doctor messages, credentials, and image uploads. Auto-seeds default profiles.
- **Testimonials Manager (`/admin/testimonials`):** Fully functional UI for creating written and video patient stories with star ratings.
- **Media Vault (`/admin/media`):** Fully functional. Shows asset grid, file type tabs, ImageKit upload dialog, copy URL button, and asset deletion.
- **SEO Studio (`/admin/seo`):** Fully functional. Allows viewing and editing meta titles, descriptions, and OpenGraph tags per path and locale.
- **Users Management (`/admin/users`):** Fully functional. Super Admin can invite staff, select roles, set custom permissions, deactivate accounts, and trigger credential resend emails via Nodemailer.

---

## 11. Environment Variables

Below is the complete specification of all environment variables used across the repository.

| Variable Name | Purpose | Where Used in Code | Required / Optional |
| :--- | :--- | :--- | :--- |
| `MONGODB_URI` | Connection URI for MongoDB database | `lib/mongodb.ts` | **Required** (App fails to boot without it) |
| `NEXTAUTH_SECRET` | Secret key used to sign and verify session JWTs | `lib/auth.ts` | **Required** (Falls back to hardcoded string if missing) |
| `NEXTAUTH_URL` | Canonical URL of the application | `.env` | **Optional** (Configured in `.env`, not directly invoked in code) |
| `NEXT_PUBLIC_SITE_URL` | Base public URL used in invite emails and redirects | `app/api/admin/users/route.ts`, `app/api/admin/users/[id]/route.ts` | **Optional** (Defaults to `http://localhost:3000`) |
| `GMAIL_USER` | Gmail address used for sending staff invites & career resumes | `lib/email.ts`, `app/api/career-form/route.ts` | **Required** for email delivery |
| `GMAIL_APP_PASSWORD` | Google App Password for Gmail SMTP authentication | `lib/email.ts`, `app/api/career-form/route.ts` | **Required** for email delivery |
| `NEXT_PUBLIC_GOOGLE_CLIENT_ID`| Google OAuth Client ID for Google Sign-In button | `app/admin/login/page.tsx` | **Required** for Google Login (Falls back to hardcoded client ID) |
| `GOOGLE_CLIENT_ID` | Server-side Google OAuth client ID | `.env` | **Optional** |
| `GOOGLE_CLIENT_SECRET` | Server-side Google OAuth secret | `.env` | **Optional** (Unused in current token flow) |
| `IMAGEKIT_PUBLIC_KEY` | Public key for ImageKit CDN client upload | `lib/imagekit.ts`, `app/api/admin/media/auth/route.ts` | **Required** for media uploads |
| `IMAGEKIT_PRIVATE_KEY`| Secret key used to sign upload requests & delete files | `lib/imagekit.ts` | **Required** for media management |
| `IMAGEKIT_URL_ENDPOINT`| ImageKit endpoint base URL (e.g. `https://ik.imagekit.io/...`)| `lib/imagekit.ts`, `app/api/admin/media/auth/route.ts` | **Required** for media uploads |
| `SITE_STATE` | Maintenance mode trigger; set to `"maintenance"` to lock site | `app/[locale]/layout.tsx` | **Optional** |
| `ANALYZE` | Enables Next.js bundle visualizer when set to `"true"` | `next.config.ts` | **Optional** |

---

## 12. Deployment & Infrastructure

### 12.1 Hosting Platform & Build Config
- **Hosting Environment:** Configured for deployment on **Vercel** serverless infrastructure.
- **Node.js Target:** Node 20.x or 22.x LTS.
- **Build Output:** Standard Next.js build output (`next build`).
- **Optimization Directives:** In [`next.config.ts`](file:///d:/VIACAM-PRODUCTIONS/synergy-new-v3/next.config.ts), package import optimization is enabled for:
  `lucide-react`, `framer-motion`, `lodash`, `date-fns`, `recharts`, `embla-carousel-react`, `radix-ui`, `@base-ui/react`.

### 12.2 Domains & Remote Patterns
- **Live Production Domain:** `https://synergycancer.com`
- **Vercel Preview Host:** `https://synergy-website-alpha.vercel.app`
- **Allowed Remote Image Domains:**
  - `synergy-website-alpha.vercel.app`
  - `res.cloudinary.com`
  - `ik.imagekit.io`

### 12.3 Security Headers & Caching Directives
Configured in [`next.config.ts`](file:///d:/VIACAM-PRODUCTIONS/synergy-new-v3/next.config.ts):
```typescript
async headers() {
  return [
    {
      source: "/(.*)",
      headers: [
        { key: "X-DNS-Prefetch-Control", value: "on" },
        { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains; preload" },
        { key: "X-Content-Type-Options", value: "nosniff" },
        { key: "X-Frame-Options", value: "DENY" },
        { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
      ],
    },
    {
      source: "/:path*.(png|jpg|jpeg|gif|webp|avif|ico|svg|woff|woff2|ttf|eot)",
      headers: [
        { key: "Cache-Control", value: "public, max-age=31536000, immutable" },
      ],
    },
  ];
}
```

### 12.4 CI/CD Pipelines
- **Status:** **NOT FOUND**. There are no GitHub Actions workflows (`.github/workflows`) or GitLab CI configurations in the repository. Deployments rely on native Vercel Git integration triggers.

---

## 13. Security, Privacy & Health Data Observations (DPDP Act)

The following vulnerabilities and privacy risks were identified during code inspection. Under the **Digital Personal Data Protection (DPDP) Act, 2023 (India)**, health-related personal data and contact details are classified as sensitive personal data requiring strict processing safeguards, consent mechanisms, and purpose limitation.

### Risk Matrix Overview

| Issue Ref | Severity | Area | Description |
| :--- | :--- | :--- | :--- |
| **SEC-01** | **HIGH** | Public API / Privacy | `GET /api/appointments` is completely unauthenticated and dumps all patient records. |
| **SEC-02** | **HIGH** | Auth / Authentication | Insecure Google OAuth token verification allows arbitrary email spoofing and admin login bypass. |
| **SEC-03** | **HIGH** | Auth / Cryptography | Hardcoded fallback JWT secret in source code. |
| **SEC-04** | **HIGH** | Public API / Data Integrity | `PATCH /api/appointments/[id]/status` is unauthenticated, allowing unauthorized status tampering. |
| **SEC-05** | **HIGH** | Privacy / Compliance | Patient symptoms, doctor requests, and phone numbers are routed to Formspree third-party servers. |
| **SEC-06** | **MEDIUM**| API Validation / Security | `POST /api/appointments` accepts raw, unvalidated JSON directly into `Appointment.create(body)`. |
| **SEC-07** | **MEDIUM**| Authentication / Abuse | Login endpoints (`/api/admin/auth/login`) lack brute-force rate limiting. |
| **SEC-08** | **MEDIUM**| File Upload / Denial | Resume upload size mismatch (Client: 5MB vs Server: 2MB) and lack of anti-malware scanning. |
| **SEC-09** | **MEDIUM**| Admin UI / RBAC | Five admin dashboard pages lack server-side role checks, relying on client-side redirection. |
| **SEC-10** | **LOW** | Network / CSRF | API mutations lack CSRF token verification (relies solely on `SameSite=lax` cookie policy). |

---

### Detailed Vulnerability Analysis

#### SEC-01: Public Exposure of Patient Medical Inquiries (HIGH)
- **Location:** [`app/api/appointments/route.ts`](file:///d:/VIACAM-PRODUCTIONS/synergy-new-v3/app/api/appointments/route.ts) (Lines 27–43)
- **Details:** The route handler exports a public `GET` handler:
  ```typescript
  export async function GET() {
    await connectDB();
    const appointments = await Appointment.find()
      .sort({ emergency: -1, createdAt: -1 })
      .lean();
    return NextResponse.json({ appointments });
  }
  ```
- **Impact:** Anyone on the internet can send a `GET` request to `https://synergycancer.com/api/appointments` and download all patient appointment records, including full names, telephone numbers, email addresses, symptoms/medical history messages, selected doctors, and insurance details. This is a severe breach of patient confidentiality under the India DPDP Act 2023.

#### SEC-02: Google Authentication Signature Bypass (HIGH)
- **Location:** [`app/api/admin/auth/google/route.ts`](file:///d:/VIACAM-PRODUCTIONS/synergy-new-v3/app/api/admin/auth/google/route.ts) (Lines 15–25)
- **Details:** The server base64-decodes Google credential tokens without verifying Google's cryptographic signature. If no token is provided, it reads `email` directly from the request JSON.
- **Impact:** An attacker can forge an HTTP POST request to `/api/admin/auth/google` containing `{ "email": "<super_admin_email>" }` and be issued an authenticated 7-day administrative session cookie without knowing any password.

#### SEC-03: Hardcoded Fallback JWT Secret (HIGH)
- **Location:** [`lib/auth.ts`](file:///d:/VIACAM-PRODUCTIONS/synergy-new-v3/lib/auth.ts) (Line 6)
- **Details:**
  ```typescript
  const JWT_SECRET = process.env.NEXTAUTH_SECRET || "synergy_super_secret_fallback_key_2026";
  ```
- **Impact:** If `NEXTAUTH_SECRET` is omitted from the deployment environment, the server signs JWT tokens using a publicly known key. An attacker can forge arbitrary JWTs containing `role: "super_admin"` and gain full administrative access.

#### SEC-04: Unauthenticated Appointment Status Modification (HIGH)
- **Location:** [`app/api/appointments/[id]/status/route.ts`](file:///d:/VIACAM-PRODUCTIONS/synergy-new-v3/app/api/appointments/%5Bid%5D/status/route.ts)
- **Details:** The `PATCH` handler updates appointment statuses (`"pending"`, `"confirmed"`, `"cancelled"`) without checking for an administrative session or role.
- **Impact:** Any unauthenticated third party can cancel or alter patient appointments by targeting appointment IDs.

#### SEC-05: Sensitive Health Data Leakage to Third-Party Processor (HIGH)
- **Location:** [`components/forms/BookAppointmentForm.tsx`](file:///d:/VIACAM-PRODUCTIONS/synergy-new-v3/components/forms/BookAppointmentForm.tsx) and [`components/forms/RequestCallBackForm.tsx`](file:///d:/VIACAM-PRODUCTIONS/synergy-new-v3/components/forms/RequestCallBackForm.tsx)
- **Details:** Both forms transmit patient names, phone numbers, and clinical symptoms to **Formspree** instead of the hospital's private database.
- **Impact:** Transferring patient oncology inquiry data to an external US-based SaaS form endpoint without explicit patient consent or a Data Processing Agreement (DPA) presents serious compliance and privacy concerns under the India DPDP Act 2023.

#### SEC-06: Unsanitized Database Insertion on Public Appointments (MEDIUM)
- **Location:** [`app/api/appointments/route.ts`](file:///d:/VIACAM-PRODUCTIONS/synergy-new-v3/app/api/appointments/route.ts) (Lines 9–12)
- **Details:**
  ```typescript
  const body = await req.json();
  const appointment = await Appointment.create(body);
  ```
- **Impact:** The route lacks server-side Zod validation. Any arbitrary JSON properties are passed directly to `Appointment.create`, allowing malicious payloads or mass assignment attacks.

#### SEC-07: Lack of Rate Limiting on Authentication & Forms (MEDIUM)
- **Location:** [`app/api/admin/auth/login/route.ts`](file:///d:/VIACAM-PRODUCTIONS/synergy-new-v3/app/api/admin/auth/login/route.ts)
- **Impact:** No rate limiting or lockout mechanism exists on the login route, leaving admin credentials vulnerable to automated dictionary and brute-force attacks.

#### SEC-08: Resume File Handling Mismatch & Lack of Antivirus Scanning (MEDIUM)
- **Location:** [`app/api/career-form/route.ts`](file:///d:/VIACAM-PRODUCTIONS/synergy-new-v3/app/api/career-form/route.ts)
- **Impact:** Resumes are passed directly from memory buffer to Nodemailer without verification of MIME magic bytes or anti-malware scanning. A malicious document containing macros or malware could be sent directly into the hospital HR department's mailbox.

---

## 14. Requirements Gap Analysis

Below is an objective comparison between the planned hospital management features and the actual codebase implementation:

| Planned Feature / Requirement | Current Status | Codebase Reality & File References |
| :--- | :---: | :--- |
| **Admin Login (Email + Password)** | **DONE** | Fully implemented in [`app/api/admin/auth/login/route.ts`](file:///d:/VIACAM-PRODUCTIONS/synergy-new-v3/app/api/admin/auth/login/route.ts) using Jose JWT and Bcryptjs. |
| **Admin Login (Google OAuth)** | **PARTIAL** | Working UI, but **critically insecure** backend verification in [`app/api/admin/auth/google/route.ts`](file:///d:/VIACAM-PRODUCTIONS/synergy-new-v3/app/api/admin/auth/google/route.ts). |
| **Add / Invite Admin Users** | **DONE** | Implemented in [`app/api/admin/users/route.ts`](file:///d:/VIACAM-PRODUCTIONS/synergy-new-v3/app/api/admin/users/route.ts). Generates temporary passwords and sends email credentials via Nodemailer. |
| **View Callback Submissions** | **PARTIAL** | Admin UI and API exist in [`app/admin/(dashboard)/callbacks/page.tsx`](file:///d:/VIACAM-PRODUCTIONS/synergy-new-v3/app/admin/(dashboard)/callbacks/page.tsx). **However, public form submits to Formspree, so zero submissions reach this page.** |
| **Respond to Callback Requests** | **DONE** | Admins can change status (`pending`, `called`, `not_reachable`, `closed`) and log notes. Marking as called records `calledBy`. |
| **View Appointment Requests** | **PARTIAL** | Admin UI and API exist in [`app/admin/(dashboard)/appointments/page.tsx`](file:///d:/VIACAM-PRODUCTIONS/synergy-new-v3/app/admin/(dashboard)/appointments/page.tsx). **However, public form submits to Formspree (MongoDB call commented out), so zero submissions reach this page.** |
| **Approve / Deny Appointments** | **DONE** | Admins can update status to `confirmed` or `cancelled` via `PATCH /api/admin/appointments/[id]`. |
| **View Career Submissions** | **PARTIAL** | Admin UI and API exist in [`app/admin/(dashboard)/careers/page.tsx`](file:///d:/VIACAM-PRODUCTIONS/synergy-new-v3/app/admin/(dashboard)/careers/page.tsx). Submissions are recorded in DB, but **resumes cannot be downloaded or viewed from the UI** (only emailed to HR). |
| **Respond to Career Applicants** | **PARTIAL** | Admins can change status (`new`, `reviewed`, `shortlisted`, `rejected`, `hired`), but cannot trigger automated response emails to applicants. |
| **CMS Manager Role** | **PARTIAL** | Implemented under the role name `content_editor`. Can access CMS, Media, Leadership, Testimonials, and SEO. |
| **HR Manager Role** | **MISSING** | **No `hr_manager` role exists in code.** Career view permissions are currently granted to the `reception` role. |
| **Receptionist Manager Role** | **PARTIAL** | Implemented under the role name `reception`. Can view and update appointments and callbacks, but also has access to careers. |
| **Super Admin Role** | **DONE** | Role `super_admin` has access to all 14 permissions and user management. |
| **Manage All Site Text (CMS)** | **PARTIAL** | Homepage sections, leaders, testimonials, and SEO can be edited in the admin panel. However, **CMS edits do not persist to the live public site** because public pages read static JSON files instead of the database. |
| **Bilingual Editing (Hindi & English)**| **DONE** | CMS editors provide parallel English and Hindi input fields for all managed sections. |
| **Image & Media Upload (ImageKit)** | **DONE** | Fully functional drag-and-drop ImageKit CDN uploader in [`components/admin/ImageKitUploader.tsx`](file:///d:/VIACAM-PRODUCTIONS/synergy-new-v3/components/admin/ImageKitUploader.tsx). |
| **Audit Log of Admin Actions** | **MISSING** | Only simple `updatedBy: user.name` strings are stored. No audit trail collection or change log exists. |
| **Dynamic Public Site Integration** | **MISSING** | Public website does not query MongoDB `PageContent`, `TranslationOverride`, `Leader`, or `Testimonial` models; it continues reading static files and data arrays. |

---

## 15. Key Files Index

The 32 most critical files in the codebase, categorized by system function:

| Path | Primary Function / Symbol | Related Section |
| :--- | :--- | :--- |
| [`package.json`](file:///d:/VIACAM-PRODUCTIONS/synergy-new-v3/package.json) | Dependency definitions and npm scripts | 1. Overview |
| [`next.config.ts`](file:///d:/VIACAM-PRODUCTIONS/synergy-new-v3/next.config.ts) | Bundle analyzer, image domains, security headers | 1, 12. Deployment |
| [`proxy.ts`](file:///d:/VIACAM-PRODUCTIONS/synergy-new-v3/proxy.ts) | Next 16 proxy convention routing next-intl | 3. Routing |
| [`i18n/routing.ts`](file:///d:/VIACAM-PRODUCTIONS/synergy-new-v3/i18n/routing.ts) | Defines supported locales (`en`, `hi`) | 4. i18n |
| [`i18n/request.ts`](file:///d:/VIACAM-PRODUCTIONS/synergy-new-v3/i18n/request.ts) | Server-side translation dictionary loader | 4. i18n |
| [`lib/mongodb.ts`](file:///d:/VIACAM-PRODUCTIONS/synergy-new-v3/lib/mongodb.ts) | Mongoose connection caching utility (`connectDB`) | 6. Database |
| [`lib/auth.ts`](file:///d:/VIACAM-PRODUCTIONS/synergy-new-v3/lib/auth.ts) | Jose JWT sign/verify, password hashing, cookies | 7. Authentication |
| [`lib/rbac.ts`](file:///d:/VIACAM-PRODUCTIONS/synergy-new-v3/lib/rbac.ts) | `PERMISSIONS`, `ROLE_DEFAULT_PERMISSIONS`, check functions | 8. RBAC |
| [`lib/api-guard.ts`](file:///d:/VIACAM-PRODUCTIONS/synergy-new-v3/lib/api-guard.ts) | `withAuth` higher-order API protection wrapper | 8. RBAC |
| [`lib/email.ts`](file:///d:/VIACAM-PRODUCTIONS/synergy-new-v3/lib/email.ts) | Nodemailer Gmail SMTP transporter for staff invitations | 7, 8. RBAC |
| [`lib/imagekit.ts`](file:///d:/VIACAM-PRODUCTIONS/synergy-new-v3/lib/imagekit.ts) | ImageKit Node.js SDK initialization | 9. CMS |
| [`models/User.ts`](file:///d:/VIACAM-PRODUCTIONS/synergy-new-v3/models/User.ts) | Staff account model and `UserRole` type | 6, 7. Auth |
| [`models/Appointment.ts`](file:///d:/VIACAM-PRODUCTIONS/synergy-new-v3/models/Appointment.ts) | Patient appointment booking Mongoose model | 5, 6. Database |
| [`models/CallbackRequest.ts`](file:///d:/VIACAM-PRODUCTIONS/synergy-new-v3/models/CallbackRequest.ts) | Callback lead request Mongoose model | 5, 6. Database |
| [`models/CareerSubmission.ts`](file:///d:/VIACAM-PRODUCTIONS/synergy-new-v3/models/CareerSubmission.ts) | Job application and resume metadata Mongoose model | 5, 6. Database |
| [`models/Leader.ts`](file:///d:/VIACAM-PRODUCTIONS/synergy-new-v3/models/Leader.ts) | Executive doctor profiles and vision statements model | 6, 9. CMS |
| [`models/Testimonial.ts`](file:///d:/VIACAM-PRODUCTIONS/synergy-new-v3/models/Testimonial.ts) | Written and video patient recovery stories model | 6, 9. CMS |
| [`models/MediaAsset.ts`](file:///d:/VIACAM-PRODUCTIONS/synergy-new-v3/models/MediaAsset.ts) | ImageKit media metadata vault model | 6, 9. CMS |
| [`models/SEOMetadata.ts`](file:///d:/VIACAM-PRODUCTIONS/synergy-new-v3/models/SEOMetadata.ts) | Path-specific SEO metadata model | 6, 9. CMS |
| [`components/forms/RequestCallBackForm.tsx`](file:///d:/VIACAM-PRODUCTIONS/synergy-new-v3/components/forms/RequestCallBackForm.tsx) | Footer callback inquiry form component | 5. Forms |
| [`components/forms/BookAppointmentForm.tsx`](file:///d:/VIACAM-PRODUCTIONS/synergy-new-v3/components/forms/BookAppointmentForm.tsx) | Complete appointment scheduling form component | 5. Forms |
| [`components/forms/CareerForm.tsx`](file:///d:/VIACAM-PRODUCTIONS/synergy-new-v3/components/forms/CareerForm.tsx) | Job application form with resume file uploader | 5. Forms |
| [`components/admin/ImageKitUploader.tsx`](file:///d:/VIACAM-PRODUCTIONS/synergy-new-v3/components/admin/ImageKitUploader.tsx) | Direct client-to-ImageKit drag-and-drop file uploader | 9. CMS |
| [`app/admin/(dashboard)/admin-shell.tsx`](file:///d:/VIACAM-PRODUCTIONS/synergy-new-v3/app/admin/(dashboard)/admin-shell.tsx) | Admin responsive navigation and client RBAC guard | 8, 10. Admin |
| [`app/admin/(dashboard)/page.tsx`](file:///d:/VIACAM-PRODUCTIONS/synergy-new-v3/app/admin/(dashboard)/page.tsx) | Admin dashboard KPI metrics overview page | 10. Admin |
| [`app/admin/(dashboard)/cms/page.tsx`](file:///d:/VIACAM-PRODUCTIONS/synergy-new-v3/app/admin/(dashboard)/cms/page.tsx) | CMS Studio editor for 10 homepage sections + SEO | 9, 10. Admin |
| [`app/admin/(dashboard)/users/page.tsx`](file:///d:/VIACAM-PRODUCTIONS/synergy-new-v3/app/admin/(dashboard)/users/page.tsx) | Staff management page (Super Admin restricted) | 8, 10. Admin |
| [`app/api/admin/auth/google/route.ts`](file:///d:/VIACAM-PRODUCTIONS/synergy-new-v3/app/api/admin/auth/google/route.ts) | Google OAuth token verification handler (INSECURE) | 7, 13. Security |
| [`app/api/appointments/route.ts`](file:///d:/VIACAM-PRODUCTIONS/synergy-new-v3/app/api/appointments/route.ts) | Public appointment endpoint (UNPROTECTED GET LEAK) | 5, 13. Security |
| [`app/api/career-form/route.ts`](file:///d:/VIACAM-PRODUCTIONS/synergy-new-v3/app/api/career-form/route.ts) | Career submission handler (Nodemailer email + DB backup)| 5. Forms |
| [`data/DYNAMIC_MAPS.tsx`](file:///d:/VIACAM-PRODUCTIONS/synergy-new-v3/data/DYNAMIC_MAPS.tsx) | Component catalog mapping dynamic [section]/[slug] pages | 3. Routing |
| [`data/messages/en.json`](file:///d:/VIACAM-PRODUCTIONS/synergy-new-v3/data/messages/en.json) | Primary English translation dictionary (595 KB) | 4. i18n |

---

## 16. Open Architectural Questions

Before proceeding with feature development and administrative panel expansion, the following architectural and security questions require resolution:

1. **Patient Data Privacy & Formspree Migration:**
   Will hospital leadership approve removing Formspree entirely and redirecting `BookAppointmentForm.tsx` and `RequestCallBackForm.tsx` directly to the hospital's private MongoDB API routes to comply with the India DPDP Act 2023?
2. **CMS Data Source Unification:**
   Should the public website be refactored to fetch dynamic content from MongoDB (with on-demand cache revalidation via tags), or should the site remain driven by static JSON dictionaries with an automated GitHub commit/push pipeline on CMS save?
3. **Role Architecture Refinement:**
   Should the codebase create explicit `hr_manager` and `receptionist_manager` roles in `lib/rbac.ts`, isolating career applicants from receptionists and restricting appointment approval permissions to authorized staff?
4. **Resume Storage & Retrieval:**
   Where should applicant resumes be stored for administrative retrieval? Should they be uploaded to a secure, access-restricted ImageKit private folder or AWS S3 bucket so HR Managers can download them directly from `/admin/careers`?
5. **Urgent Security Remediation:**
   When can authorization patches be applied to:
   - Restrict `GET /api/appointments` and `PATCH /api/appointments/[id]/status` behind `withAuth`?
   - Implement proper cryptographic verification of Google ID tokens using `google-auth-library` or JWKS?
   - Add rate limiting and CAPTCHA protection to all public form and authentication endpoints?
