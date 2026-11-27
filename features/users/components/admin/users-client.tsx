"use client";

import { useState, useEffect, useMemo } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
  SheetFooter,
} from "@/components/ui/sheet";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Switch } from "@/components/ui/switch";
import { toast } from "sonner";
import { AdminSearchInput } from "@shared/components/admin/admin-search-input";
import {
  UserPlus,
  Mail,
  Copy,
  Check,
  RotateCw,
  Trash2,
  Shield,
  ShieldAlert,
  ShieldCheck,
  Loader2,
  Users as UsersIcon,
  CheckCircle2,
  Search,
  KeyRound,
  ExternalLink,
  Edit3,
  SlidersHorizontal,
  Lock,
  Layers,
  Sparkles,
  PhoneCall,
  CalendarCheck,
  Briefcase,
  Image as ImageIcon,
  CheckSquare2,
  Square,
} from "lucide-react";
import {
  PERMISSIONS,
  PERMISSION_DEFINITIONS,
  PERMISSION_CATEGORIES,
  PermissionKey,
} from "@features/users/lib/rbac";

export interface StaffUser {
  _id: string;
  name: string;
  email: string;
  role: "super_admin" | "custom" | string;
  customPermissions: string[];
  isActive: boolean;
  authProvider: "credentials" | "google";
  lastLogin?: string;
  createdAt?: string;
}

export default function UsersManagementClient() {
  const [users, setUsers] = useState<StaffUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [search, setSearch] = useState("");
  const [filterRole, setFilterRole] = useState<"all" | "active" | "deactivated" | "super_admin">("all");

  // Sheet Drawer state (Add or Edit staff)
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [drawerMode, setDrawerMode] = useState<"add" | "edit">("add");
  const [editingUserId, setEditingUserId] = useState<string | null>(null);

  // Form states
  const [formName, setFormName] = useState("");
  const [formEmail, setFormEmail] = useState("");
  const [isSuperAdmin, setIsSuperAdmin] = useState(false);
  const [selectedPermissions, setSelectedPermissions] = useState<string[]>([]);
  const [authProvider, setAuthProvider] = useState<"credentials" | "google">("credentials");
  const [sendEmail, setSendEmail] = useState(true);

  // Generated Credentials Dialog
  const [generatedCreds, setGeneratedCreds] = useState<{
    email: string;
    tempPassword?: string;
    loginUrl: string;
  } | null>(null);
  const [copied, setCopied] = useState(false);

  // Delete Confirmation Dialog
  const [deleteTarget, setDeleteTarget] = useState<StaffUser | null>(null);

  const fetchUsers = async () => {
    try {
      setLoading(true);
      const res = await fetch("/api/admin/users");
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setUsers(data.users || []);
    } catch (err: any) {
      toast.error(err.message || "Failed to load staff list");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  // Open Drawer to Add Staff
  const handleOpenAdd = () => {
    setDrawerMode("add");
    setEditingUserId(null);
    setFormName("");
    setFormEmail("");
    setIsSuperAdmin(false);
    setSelectedPermissions([]);
    setAuthProvider("credentials");
    setSendEmail(true);
    setIsDrawerOpen(true);
  };

  // Open Drawer to Edit Staff & Permissions
  const handleOpenEdit = (user: StaffUser) => {
    setDrawerMode("edit");
    setEditingUserId(user._id);
    setFormName(user.name);
    setFormEmail(user.email);
    setIsSuperAdmin(user.role === "super_admin");
    setSelectedPermissions(Array.isArray(user.customPermissions) ? user.customPermissions : []);
    setIsDrawerOpen(true);
  };

  // Toggle individual permission
  const handleTogglePermission = (permKey: string) => {
    setSelectedPermissions((prev) =>
      prev.includes(permKey)
        ? prev.filter((k) => k !== permKey)
        : [...prev, permKey]
    );
  };

  // Preset templates
  const handleSelectAll = () => {
    setSelectedPermissions(PERMISSION_DEFINITIONS.map((p) => p.key));
  };

  const handleClearAll = () => {
    setSelectedPermissions([]);
  };

  const handleApplyPreset = (category: string) => {
    const categoryKeys = PERMISSION_DEFINITIONS.filter(
      (p) => p.category === category
    ).map((p) => p.key);

    setSelectedPermissions((prev) => {
      const set = new Set([...prev, ...categoryKeys]);
      return Array.from(set);
    });
    toast.info(`Added all permissions for ${category}`);
  };

  // Submit Handler (Add or Edit)
  const handleSubmitForm = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formName.trim() || !formEmail.trim()) {
      toast.error("Please enter staff member name and email address.");
      return;
    }

    try {
      setSubmitting(true);

      if (drawerMode === "add") {
        const res = await fetch("/api/admin/users", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            name: formName.trim(),
            email: formEmail.trim(),
            role: isSuperAdmin ? "super_admin" : "custom",
            customPermissions: isSuperAdmin ? [] : selectedPermissions,
            authProvider,
            sendEmail,
          }),
        });

        const data = await res.json();
        if (!res.ok) throw new Error(data.error);

        toast.success(data.message || "Staff member onboarded successfully!");
        setIsDrawerOpen(false);

        if (data.credentials && data.credentials.tempPassword) {
          setGeneratedCreds(data.credentials);
        }

        fetchUsers();
      } else if (drawerMode === "edit" && editingUserId) {
        const res = await fetch(`/api/admin/users/${editingUserId}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            name: formName.trim(),
            role: isSuperAdmin ? "super_admin" : "custom",
            customPermissions: isSuperAdmin ? [] : selectedPermissions,
          }),
        });

        const data = await res.json();
        if (!res.ok) throw new Error(data.error);

        toast.success("Staff member & permissions updated successfully!");
        setIsDrawerOpen(false);
        fetchUsers();
      }
    } catch (err: any) {
      toast.error(err.message || "Operation failed");
    } finally {
      setSubmitting(false);
    }
  };

  const handleToggleStatus = async (user: StaffUser) => {
    try {
      const res = await fetch(`/api/admin/users/${user._id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isActive: !user.isActive }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);

      toast.success(
        `Staff member ${!user.isActive ? "activated" : "deactivated"} successfully.`
      );
      fetchUsers();
    } catch (err: any) {
      toast.error(err.message || "Failed to update status");
    }
  };

  const handleResendCredentials = async (user: StaffUser) => {
    try {
      const res = await fetch(`/api/admin/users/${user._id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ resendCredentials: true }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);

      if (data.newPassword) {
        setGeneratedCreds({
          email: user.email,
          tempPassword: data.newPassword,
          loginUrl: `${window.location.origin}/admin/login`,
        });
      }
      toast.success(
        data.emailSent
          ? `Credentials emailed to ${user.email}`
          : "Credentials regenerated"
      );
    } catch (err: any) {
      toast.error(err.message || "Failed to regenerate credentials");
    }
  };

  const handleDeleteUser = async () => {
    if (!deleteTarget?._id) return;

    try {
      const res = await fetch(`/api/admin/users/${deleteTarget._id}`, {
        method: "DELETE",
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);

      toast.success(`Staff member "${deleteTarget.name}" removed.`);
      setDeleteTarget(null);
      fetchUsers();
    } catch (err: any) {
      toast.error(err.message || "Failed to delete user");
    }
  };

  const copyCredsText = () => {
    const password = generatedCreds?.tempPassword;
    if (!password) return;
    // Copy ONLY the password — clipboard must not include other dialog content
    navigator.clipboard.writeText(password);
    setCopied(true);
    toast.success("Password copied to clipboard!");
    setTimeout(() => setCopied(false), 2000);
  };

  // Filtered Users
  const filteredUsers = useMemo(() => {
    return users.filter((u) => {
      const matchesSearch =
        u.name.toLowerCase().includes(search.toLowerCase()) ||
        u.email.toLowerCase().includes(search.toLowerCase()) ||
        (Array.isArray(u.customPermissions) &&
          u.customPermissions.some((p) =>
            p.toLowerCase().includes(search.toLowerCase())
          ));

      if (!matchesSearch) return false;

      if (filterRole === "active") return u.isActive === true;
      if (filterRole === "deactivated") return u.isActive === false;
      if (filterRole === "super_admin") return u.role === "super_admin";

      return true;
    });
  }, [users, search, filterRole]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200 dark:border-slate-800">
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="text-2xl font-bold tracking-tight text-foreground font-heading flex items-center gap-2.5">
              <UsersIcon className="w-6 h-6 text-primary" />
              Staff &amp; Permissions Management
            </h1>
            <Badge
              variant="outline"
              className="text-xs bg-primary/10 text-primary border-primary/20 font-mono"
            >
              {users.length} Staff Members
            </Badge>
          </div>
          <p className="text-xs text-muted-foreground mt-1">
            Super Administrator controls: Add staff members, grant separate granular permissions, manage access levels, and send secure credentials.
          </p>
        </div>

        <Button
          type="button"
          onClick={handleOpenAdd}
          className="bg-primary hover:bg-primary/90 text-primary-foreground gap-2 text-xs font-semibold shadow-xs"
        >
          <UserPlus className="w-4 h-4" /> Add Staff Member
        </Button>
      </div>

      {/* Search and Filters Bar */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3 p-3 bg-card rounded-xl border border-border shadow-xs">
        <div className="w-full sm:w-80">
          <AdminSearchInput
            label="Search staff roster by name, email, or permission"
            placeholder="Search by name, email or permission..."
            value={search}
            onChange={setSearch}
          />
        </div>

        <div className="flex items-center gap-1.5 w-full sm:w-auto">
          <Button
            variant={filterRole === "all" ? "secondary" : "ghost"}
            size="sm"
            onClick={() => setFilterRole("all")}
            className="text-xs h-8"
          >
            All ({users.length})
          </Button>
          <Button
            variant={filterRole === "active" ? "secondary" : "ghost"}
            size="sm"
            onClick={() => setFilterRole("active")}
            className="text-xs h-8 text-emerald-600 dark:text-emerald-400"
          >
            Active ({users.filter((u) => u.isActive).length})
          </Button>
          <Button
            variant={filterRole === "deactivated" ? "secondary" : "ghost"}
            size="sm"
            onClick={() => setFilterRole("deactivated")}
            className="text-xs h-8 text-rose-600 dark:text-rose-400"
          >
            Deactivated ({users.filter((u) => !u.isActive).length})
          </Button>
          <Button
            variant={filterRole === "super_admin" ? "secondary" : "ghost"}
            size="sm"
            onClick={() => setFilterRole("super_admin")}
            className="text-xs h-8 text-indigo-600 dark:text-indigo-400"
          >
            Super Admins ({users.filter((u) => u.role === "super_admin").length})
          </Button>
        </div>
      </div>

      {/* Staff Members List */}
      {loading ? (
        <div className="min-h-[40vh] flex flex-col items-center justify-center gap-3 bg-card rounded-xl border border-border p-8">
          <Loader2 className="w-8 h-8 text-primary animate-spin" />
          <p className="text-xs text-muted-foreground">Loading staff roster &amp; permissions...</p>
        </div>
      ) : filteredUsers.length === 0 ? (
        <div className="text-center py-16 bg-card rounded-xl border border-border p-8 space-y-3">
          <UsersIcon className="w-10 h-10 text-muted-foreground/40 mx-auto" />
          <h3 className="text-sm font-semibold text-foreground">No Staff Members Found</h3>
          <p className="text-xs text-muted-foreground max-w-sm mx-auto">
            {search ? `No staff match query "${search}".` : "Start by adding staff members and granting them separate permissions."}
          </p>
          <Button size="sm" onClick={handleOpenAdd} className="text-xs bg-primary hover:bg-primary/90 text-primary-foreground mt-2">
            <UserPlus className="w-3.5 h-3.5 mr-1" /> Add Staff Member
          </Button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4">
          {filteredUsers.map((user) => {
            const isSuper = user.role === "super_admin";
            const permsCount = isSuper
              ? PERMISSION_DEFINITIONS.length
              : user.customPermissions?.length || 0;

            return (
              <Card
                key={user._id}
                className={`overflow-hidden border transition-all ${
                  user.isActive
                    ? "border-border bg-card"
                    : "border-border/60 bg-muted/40 opacity-75"
                }`}
              >
                <div className="p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                  {/* Staff Info */}
                  <div className="flex items-start gap-4">
                    <div
                      className={`w-11 h-11 rounded-xl flex items-center justify-center font-bold text-base shrink-0 ${
                        isSuper
                          ? "bg-indigo-100 dark:bg-indigo-950/80 text-indigo-700 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800"
                          : "bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700"
                      }`}
                    >
                      {user.name.charAt(0).toUpperCase()}
                    </div>

                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="font-bold text-sm text-slate-900 dark:text-slate-100">
                          {user.name}
                        </h3>

                        {isSuper ? (
                          <Badge className="bg-primary text-primary-foreground text-[10px] font-semibold flex items-center gap-1 border-0">
                            <ShieldAlert className="w-3 h-3" /> Super Administrator
                          </Badge>
                        ) : (
                          <Badge
                            variant="outline"
                            className="text-[10px] bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-300 dark:border-slate-700 font-medium"
                          >
                            Staff Member ({permsCount} Permissions)
                          </Badge>
                        )}

                        {user.isActive ? (
                          <Badge className="bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 border-emerald-500/30 text-[10px] font-medium flex items-center gap-1">
                            <CheckCircle2 className="w-2.5 h-2.5" /> Active
                          </Badge>
                        ) : (
                          <Badge variant="outline" className="text-slate-400 border-slate-300 text-[10px]">
                            Deactivated
                          </Badge>
                        )}

                        <span className="text-[11px] text-slate-400">
                          via {user.authProvider === "google" ? "Google OAuth" : "Password Login"}
                        </span>
                      </div>

                      <p className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                        <Mail className="w-3 h-3" /> {user.email}
                      </p>

                      {/* Permissions Badges Row */}
                      <div className="pt-2 flex flex-wrap items-center gap-1.5">
                        {isSuper ? (
                          <span className="text-[11px] text-indigo-600 dark:text-indigo-400 font-medium flex items-center gap-1">
                            <ShieldCheck className="w-3.5 h-3.5" /> Full System Bypass (All 15 Permissions Enabled)
                          </span>
                        ) : user.customPermissions && user.customPermissions.length > 0 ? (
                          user.customPermissions.map((pKey) => {
                            const def = PERMISSION_DEFINITIONS.find((d) => d.key === pKey);
                            return (
                              <Badge
                                key={pKey}
                                variant="secondary"
                                className="text-[10px] bg-slate-100 dark:bg-slate-800/80 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700/60 font-mono py-0 h-5"
                              >
                                {def?.label || pKey}
                              </Badge>
                            );
                          })
                        ) : (
                          <span className="text-[11px] text-amber-600 dark:text-amber-400 italic">
                            No permissions granted yet. Click &quot;Configure Permissions&quot; to assign access.
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Actions Row */}
                  <div className="flex items-center gap-2 self-end lg:self-center shrink-0">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleOpenEdit(user)}
                      className="text-xs h-8 gap-1.5 border-slate-300 dark:border-slate-700 hover:bg-indigo-50 dark:hover:bg-indigo-950/40 hover:text-indigo-700 dark:hover:text-indigo-300 font-semibold"
                    >
                      <SlidersHorizontal className="w-3.5 h-3.5" />
                      Configure Permissions
                    </Button>

                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleResendCredentials(user)}
                      className="text-xs h-8 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 gap-1"
                      title="Regenerate & Resend Password"
                    >
                      <KeyRound className="w-3.5 h-3.5" />
                      Reset Pass
                    </Button>

                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleToggleStatus(user)}
                      className={`text-xs h-8 ${
                        user.isActive
                          ? "text-amber-600 hover:bg-amber-50 dark:hover:bg-amber-950/30"
                          : "text-emerald-600 hover:bg-emerald-50 dark:hover:bg-emerald-950/30"
                      }`}
                    >
                      {user.isActive ? "Deactivate" : "Activate"}
                    </Button>

                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => setDeleteTarget(user)}
                      className="text-xs h-8 text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 p-2"
                      title="Remove Staff"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </Button>
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      )}

      {/* SHADCN SHEET DRAWER (60% OF SCREEN WIDTH) - ADD & EDIT STAFF PERMISSIONS */}
      <Sheet open={isDrawerOpen} onOpenChange={setIsDrawerOpen}>
        <SheetContent className="w-full sm:w-[60vw] sm:max-w-[60vw] max-w-[60vw] overflow-y-auto p-0 flex flex-col">
          <form onSubmit={handleSubmitForm} className="flex flex-col h-full">
            {/* Sheet Header */}
            <SheetHeader className="p-5 border-b border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/60 sticky top-0 z-20 backdrop-blur-xs">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <span className="p-2 rounded-xl bg-indigo-100 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-400">
                    <Shield className="w-5 h-5" />
                  </span>
                  <div>
                    <SheetTitle className="text-base font-bold text-slate-900 dark:text-slate-100 font-heading">
                      {drawerMode === "add" ? "Add Staff Member" : `Edit Permissions: ${formName}`}
                    </SheetTitle>
                    <SheetDescription className="text-xs text-slate-500 dark:text-slate-400">
                      Super Administrator: Assign granular permissions to each staff member individually.
                    </SheetDescription>
                  </div>
                </div>

                <Badge variant="outline" className="text-xs font-mono">
                  {isSuperAdmin
                    ? "Full Access (All 15)"
                    : `${selectedPermissions.length} of ${PERMISSION_DEFINITIONS.length} Granted`}
                </Badge>
              </div>
            </SheetHeader>

            {/* Scrollable Form Body */}
            <div className="flex-1 p-6 space-y-6">
              {/* Basic Profile Details */}
              <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-4">
                <h4 className="text-xs font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
                  <UsersIcon className="w-3.5 h-3.5 text-indigo-600" /> Staff Member Profile
                </h4>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <Label className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                      Staff Full Name *
                    </Label>
                    <Input
                      placeholder="e.g. Rahul Sharma / Dr. Priya"
                      value={formName}
                      onChange={(e) => setFormName(e.target.value)}
                      required
                      className="text-xs h-9 bg-slate-50 dark:bg-slate-950 border-slate-200 dark:border-slate-800"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <Label className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                      Email Address *
                    </Label>
                    <Input
                      type="email"
                      placeholder="staff@synergyhospital.com"
                      value={formEmail}
                      onChange={(e) => setFormEmail(e.target.value)}
                      required
                      disabled={drawerMode === "edit"}
                      className="text-xs h-9 bg-slate-50 dark:bg-slate-950 border-slate-200 dark:border-slate-800 disabled:opacity-60"
                    />
                    {drawerMode === "edit" && (
                      <span className="text-[10px] text-slate-400">Email address cannot be modified after registration.</span>
                    )}
                  </div>
                </div>

                {drawerMode === "add" && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-slate-100 dark:border-slate-800">
                    <div className="space-y-1.5">
                      <Label className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                        Login Authentication Method
                      </Label>
                      <div className="grid grid-cols-2 gap-2">
                        <button
                          type="button"
                          onClick={() => setAuthProvider("credentials")}
                          className={`p-2.5 rounded-lg border text-left text-xs transition-all ${
                            authProvider === "credentials"
                              ? "border-indigo-600 bg-indigo-50/50 dark:bg-indigo-950/40 text-indigo-900 dark:text-indigo-200 font-medium"
                              : "border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800"
                          }`}
                        >
                          <div className="font-semibold text-slate-900 dark:text-slate-100">Password Invite</div>
                          <div className="text-[10px] text-slate-500">Auto-generated temp pass</div>
                        </button>

                        <button
                          type="button"
                          onClick={() => setAuthProvider("google")}
                          className={`p-2.5 rounded-lg border text-left text-xs transition-all ${
                            authProvider === "google"
                              ? "border-indigo-600 bg-indigo-50/50 dark:bg-indigo-950/40 text-indigo-900 dark:text-indigo-200 font-medium"
                              : "border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800"
                          }`}
                        >
                          <div className="font-semibold text-slate-900 dark:text-slate-100">Google OAuth</div>
                          <div className="text-[10px] text-slate-500">Sign in with Google</div>
                        </button>
                      </div>
                    </div>

                    <div className="flex items-center justify-between p-3 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/50 self-end">
                      <div>
                        <Label className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                          Send Email Credentials
                        </Label>
                        <p className="text-[11px] text-slate-500">
                          Email login instructions &amp; portal link
                        </p>
                      </div>
                      <Switch checked={sendEmail} onCheckedChange={setSendEmail} />
                    </div>
                  </div>
                )}
              </div>

              {/* Super Administrator Override Switch */}
              <div className="p-4 rounded-xl border border-indigo-200 dark:border-indigo-800/80 bg-indigo-50/40 dark:bg-indigo-950/20 flex items-center justify-between gap-4">
                <div className="space-y-0.5">
                  <div className="flex items-center gap-2">
                    <ShieldAlert className="w-4 h-4 text-indigo-600" />
                    <Label className="text-xs font-bold text-slate-900 dark:text-slate-100">
                      Designate as Super Administrator
                    </Label>
                  </div>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Grant full unrestricted bypass access to every current and future module in the hospital portal.
                  </p>
                </div>
                <Switch checked={isSuperAdmin} onCheckedChange={setIsSuperAdmin} />
              </div>

              {/* Granular Permissions Section */}
              {!isSuperAdmin && (
                <div className="space-y-4">
                  {/* Preset Shortcuts Toolbar */}
                  <div className="flex flex-wrap items-center justify-between gap-2 p-3 rounded-xl bg-slate-100 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700">
                    <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                      Quick Preset Bundles:
                    </span>
                    <div className="flex flex-wrap items-center gap-1.5">
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={handleSelectAll}
                        className="text-[11px] h-7 gap-1"
                      >
                        <CheckSquare2 className="w-3 h-3" /> Select All
                      </Button>
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={handleClearAll}
                        className="text-[11px] h-7 gap-1"
                      >
                        <Square className="w-3 h-3" /> Clear All
                      </Button>
                      <Button
                        type="button"
                        variant="secondary"
                        size="sm"
                        onClick={() => handleApplyPreset("operations")}
                        className="text-[11px] h-7 gap-1"
                      >
                        <PhoneCall className="w-3 h-3" /> + Operations Pack
                      </Button>
                      <Button
                        type="button"
                        variant="secondary"
                        size="sm"
                        onClick={() => handleApplyPreset("content")}
                        className="text-[11px] h-7 gap-1"
                      >
                        <Layers className="w-3 h-3" /> + CMS Pack
                      </Button>
                      <Button
                        type="button"
                        variant="secondary"
                        size="sm"
                        onClick={() => handleApplyPreset("seo")}
                        className="text-[11px] h-7 gap-1"
                      >
                        <Search className="w-3 h-3" /> + SEO Pack
                      </Button>
                    </div>
                  </div>

                  {/* Permissions Categories Matrix */}
                  <div className="space-y-5">
                    {PERMISSION_CATEGORIES.map((cat) => {
                      const catPerms = PERMISSION_DEFINITIONS.filter((p) => p.category === cat.id);
                      const allCatSelected = catPerms.every((p) => selectedPermissions.includes(p.key));
                      const someCatSelected = catPerms.some((p) => selectedPermissions.includes(p.key));

                      return (
                        <div
                          key={cat.id}
                          className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-3"
                        >
                          <div className="flex items-center justify-between pb-2 border-b border-slate-100 dark:border-slate-800">
                            <div>
                              <h4 className="text-xs font-bold text-slate-900 dark:text-slate-100">
                                {cat.label}
                              </h4>
                              <p className="text-[11px] text-slate-500">{cat.description}</p>
                            </div>
                            <Button
                              type="button"
                              variant="ghost"
                              size="sm"
                              onClick={() => {
                                if (allCatSelected) {
                                  // uncheck category
                                  const keys = catPerms.map((p) => p.key as string);
                                  setSelectedPermissions((prev) => prev.filter((k) => !keys.includes(k)));
                                } else {
                                  // check category
                                  const keys = catPerms.map((p) => p.key as string);
                                  setSelectedPermissions((prev) => Array.from(new Set([...prev, ...keys])));
                                }
                              }}
                              className="text-[11px] h-7 text-indigo-600 dark:text-indigo-400 font-medium"
                            >
                              {allCatSelected ? "Deselect Group" : "Select Group"}
                            </Button>
                          </div>

                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                            {catPerms.map((perm) => {
                              const isChecked = selectedPermissions.includes(perm.key);
                              return (
                                <div
                                  key={perm.key}
                                  onClick={() => handleTogglePermission(perm.key)}
                                  className={`p-3 rounded-lg border cursor-pointer transition-all flex items-start gap-3 select-none ${
                                    isChecked
                                      ? "border-indigo-600/60 bg-indigo-50/40 dark:bg-indigo-950/30"
                                      : "border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 bg-slate-50/30 dark:bg-slate-950/30"
                                  }`}
                                >
                                  <Switch
                                    checked={isChecked}
                                    onCheckedChange={() => handleTogglePermission(perm.key)}
                                    className="mt-0.5 pointer-events-none"
                                  />
                                  <div className="space-y-0.5">
                                    <div className="text-xs font-semibold text-slate-900 dark:text-slate-100 flex items-center gap-1.5">
                                      {perm.label}
                                    </div>
                                    <p className="text-[11px] text-slate-500 leading-snug">
                                      {perm.description}
                                    </p>
                                    <code className="text-[9px] text-slate-400 font-mono">
                                      {perm.key}
                                    </code>
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>

            {/* Sheet Footer */}
            <SheetFooter className="p-4 border-t border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/60 flex flex-row items-center justify-between gap-3 sticky bottom-0 z-20 backdrop-blur-xs">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setIsDrawerOpen(false)}
                className="text-xs"
              >
                Cancel
              </Button>

              <Button
                type="submit"
                size="sm"
                disabled={submitting}
                className="text-xs bg-primary hover:bg-primary/90 text-primary-foreground font-semibold gap-1.5"
              >
                {submitting ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    Saving...
                  </>
                ) : (
                  <>
                    <Check className="w-3.5 h-3.5" />
                    {drawerMode === "add" ? "Create Staff & Save Permissions" : "Update Permissions"}
                  </>
                )}
              </Button>
            </SheetFooter>
          </form>
        </SheetContent>
      </Sheet>

      {/* Generated Credentials Dialog */}
      <Dialog open={Boolean(generatedCreds)} onOpenChange={(open) => !open && setGeneratedCreds(null)}>
        <DialogContent className="sm:max-w-md bg-card">
          <DialogHeader>
            <DialogTitle className="text-base font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
              <CheckCircle2 className="w-5 h-5 text-emerald-600" />
              Staff Login Credentials Generated
            </DialogTitle>
            <DialogDescription className="text-xs text-slate-500">
              Provide these initial credentials to the staff member. They will be prompted to set their own password upon first login.
            </DialogDescription>
          </DialogHeader>

          {generatedCreds && (
            <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 space-y-2.5 font-mono text-xs">
              <div className="flex justify-between">
                <span className="text-slate-500 font-sans">Login Portal:</span>
                <span className="text-indigo-600 font-sans font-medium">{generatedCreds.loginUrl}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500 font-sans">Email Address:</span>
                <span className="text-slate-900 dark:text-slate-100 font-semibold">{generatedCreds.email}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500 font-sans">Temporary Password:</span>
                <span className="text-emerald-700 dark:text-emerald-400 font-bold bg-emerald-50 dark:bg-emerald-950/60 px-2 py-0.5 rounded border border-emerald-300 dark:border-emerald-800">
                  {generatedCreds.tempPassword}
                </span>
              </div>
            </div>
          )}

          <DialogFooter className="flex items-center justify-between gap-2 mt-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={copyCredsText}
              className="text-xs gap-1.5"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
              {copied ? "Copied" : "Copy Password"}
            </Button>
            <Button
              type="button"
              size="sm"
              onClick={() => setGeneratedCreds(null)}
              className="text-xs bg-primary hover:bg-primary/90 text-primary-foreground"
            >
              Done
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <Dialog open={Boolean(deleteTarget)} onOpenChange={(open) => !open && setDeleteTarget(null)}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="text-base font-bold text-slate-900 dark:text-slate-100">
              Confirm Staff Removal
            </DialogTitle>
            <DialogDescription className="text-xs text-slate-500 mt-1">
              Are you sure you want to remove &quot;{deleteTarget?.name}&quot; ({deleteTarget?.email})? They will lose all access to the hospital management system immediately.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="flex items-center justify-end gap-2 mt-4">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setDeleteTarget(null)}
              className="text-xs"
            >
              Cancel
            </Button>
            <Button
              size="sm"
              onClick={handleDeleteUser}
              className="text-xs bg-rose-600 hover:bg-rose-700 text-white"
            >
              Remove Staff Member
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
