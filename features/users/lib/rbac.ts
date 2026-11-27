import { UserRole } from "@features/users/models/User";
import { SessionPayload } from "@features/users/lib/auth";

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

export interface PermissionDefinition {
  key: PermissionKey;
  label: string;
  description: string;
  category: "operations" | "content" | "seo" | "media" | "admin";
}

export const PERMISSION_CATEGORIES = [
  {
    id: "operations" as const,
    label: "Operations & Patient Requests",
    description: "Appointments, emergency callbacks, and career applications",
  },
  {
    id: "content" as const,
    label: "Content & CMS Studio",
    description: "Website pages, doctors faculty, departments, and leadership",
  },
  {
    id: "seo" as const,
    label: "SEO & Search Engine Meta",
    description: "Search keywords, meta titles, descriptions, and schemas",
  },
  {
    id: "media" as const,
    label: "ImageKit Media Vault",
    description: "High-resolution photos, doctors portraits, and documents",
  },
  {
    id: "admin" as const,
    label: "Administration & Security",
    description: "Staff management, permissions, and platform settings",
  },
] as const;

export const PERMISSION_DEFINITIONS: PermissionDefinition[] = [
  // Operations & Patient Requests
  {
    key: PERMISSIONS.APPOINTMENTS_VIEW,
    label: "View Appointments",
    description: "Can view patient booking submissions, doctors, and filters",
    category: "operations",
  },
  {
    key: PERMISSIONS.APPOINTMENTS_STATUS,
    label: "Update Appointments",
    description: "Can confirm, reschedule, or cancel patient appointments",
    category: "operations",
  },
  {
    key: PERMISSIONS.CALLBACKS_VIEW,
    label: "View Callback Requests",
    description: "Can view patient contact inquiries and emergency callbacks",
    category: "operations",
  },
  {
    key: PERMISSIONS.CALLBACKS_STATUS,
    label: "Update Callbacks",
    description: "Can mark callbacks as completed and save caller notes",
    category: "operations",
  },
  {
    key: PERMISSIONS.CAREERS_VIEW,
    label: "View Careers & Resumes",
    description: "Can view job vacancy openings and candidate applications",
    category: "operations",
  },
  {
    key: PERMISSIONS.CAREERS_STATUS,
    label: "Manage Vacancies & Hiring",
    description: "Can post jobs, download resumes, and update hiring statuses",
    category: "operations",
  },

  // Content & CMS Studio
  {
    key: PERMISSIONS.CONTENT_VIEW,
    label: "View CMS Content",
    description: "Can view pages, doctors, departments, and leadership data",
    category: "content",
  },
  {
    key: PERMISSIONS.CONTENT_EDIT,
    label: "Edit & Publish Content",
    description: "Can create, update, and publish content, doctors, and leadership",
    category: "content",
  },

  // SEO
  {
    key: PERMISSIONS.SEO_VIEW,
    label: "View SEO Meta",
    description: "Can view page SEO keywords, titles, and search evaluations",
    category: "seo",
  },
  {
    key: PERMISSIONS.SEO_EDIT,
    label: "Edit SEO Meta & Schemas",
    description: "Can edit meta tags, OpenGraph data, and Schema.org JSON-LD",
    category: "seo",
  },

  // Media
  {
    key: PERMISSIONS.MEDIA_VIEW,
    label: "View Media Vault",
    description: "Can browse uploaded ImageKit images, portraits, and PDFs",
    category: "media",
  },
  {
    key: PERMISSIONS.MEDIA_UPLOAD,
    label: "Upload Media Assets",
    description: "Can upload new images and media files to ImageKit storage",
    category: "media",
  },
  {
    key: PERMISSIONS.MEDIA_DELETE,
    label: "Delete Media Assets",
    description: "Can permanently delete files from ImageKit storage",
    category: "media",
  },

  // Admin
  {
    key: PERMISSIONS.USERS_MANAGE,
    label: "Manage Staff & Permissions",
    description: "Can invite staff members and configure individual permissions",
    category: "admin",
  },
  {
    key: PERMISSIONS.SETTINGS_MANAGE,
    label: "Manage Hospital Settings",
    description: "Can update hospital contact info, helplines, and settings",
    category: "admin",
  },
];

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
    case "settings":
      return hasPermission(user, PERMISSIONS.SETTINGS_MANAGE);
    default:
      return false;
  }
}
