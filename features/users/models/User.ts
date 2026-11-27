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
