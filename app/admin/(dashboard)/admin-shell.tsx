"use client";

import React, { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import { SessionPayload } from "@features/users/lib/auth";
import { canAccessModule } from "@features/users/lib/rbac";
import { useTheme } from "next-themes";
import CommandPalette from "@shared/components/admin/command-palette";

// Official shadcn Sidebar components
import {
  SidebarProvider,
  Sidebar,
  SidebarHeader,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarGroupContent,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarTrigger,
  SidebarRail,
  SidebarInset,
} from "@/components/ui/sidebar";

// Official shadcn Breadcrumb components
import {
  Breadcrumb,
  BreadcrumbList,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";

// Official shadcn Dropdown Menu, Avatar, & Badges
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Separator } from "@/components/ui/separator";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";

import {
  LayoutDashboard,
  CalendarCheck,
  PhoneCall,
  Briefcase,
  Image as ImageIcon,
  Search,
  Users,
  LogOut,
  ExternalLink,
  Shield,
  ShieldAlert,
  Award,
  MessageSquareQuote,
  Moon,
  Sun,
  Command,
  Compass,
  Building2,
  Stethoscope,
  Layers,
  ChevronsUpDown,
  Tv,
  Sliders,
  BookOpen,
  GraduationCap,
  CircleHelp,
  HeartPulse,
} from "lucide-react";
import { AdminCountsProvider, useAdminCounts } from "@shared/components/admin/admin-counts-context";

interface AdminShellProps {
  user: SessionPayload;
  children: React.ReactNode;
}

export default function AdminShell({ user, children }: AdminShellProps) {
  return (
    <AdminCountsProvider initialUser={user}>
      <AdminShellInner user={user}>{children}</AdminShellInner>
    </AdminCountsProvider>
  );
}

function AdminShellInner({ user, children }: AdminShellProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [commandOpen, setCommandOpen] = useState(false);
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);
  const { callbacks: callbacksCount, appointments: appointmentsCount, emergency: emergencyCount } = useAdminCounts();

  useEffect(() => {
    setMounted(true);
  }, []);

  // Keyboard shortcut for Command Palette (⌘K or Ctrl+K)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === "k") {
        e.preventDefault();
        setCommandOpen((prev) => !prev);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  const handleLogout = useCallback(async () => {
    try {
      toast.info("Signing out...");
      const res = await fetch("/api/admin/auth/logout", { method: "POST" });
      if (res.ok) {
        toast.success("Signed out successfully");
        router.push("/admin/login");
        router.refresh();
      } else {
        toast.error("Logout failed. Please retry.");
      }
    } catch {
      toast.error("Network error during logout");
    }
  }, [router]);

  // Hierarchical navigation groups for the shadcn Sidebar
  const navGroups = [
    {
      title: "Operations Hub",
      items: [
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
      ],
    },
    {
      title: "Content & CMS Studio",
      items: [
        {
          label: "Visual CMS Studio",
          href: "/admin/cms",
          icon: Layers,
          module: "content",
        },
        {
          label: "Navigation & Footer",
          href: "/admin/navigation",
          icon: Compass,
          module: "content",
        },
        {
          label: "Centres & Departments",
          href: "/admin/departments",
          icon: Building2,
          module: "content",
        },
        {
          label: "Doctors & Faculty",
          href: "/admin/doctors",
          icon: Stethoscope,
          module: "content",
        },
        {
          label: "Leadership Module",
          href: "/admin/leadership",
          icon: Award,
          module: "content",
        },
        {
          label: "Cancer Types",
          href: "/admin/cancer-types",
          icon: BookOpen,
          module: "content",
        },
        {
          label: "Patient Education",
          href: "/admin/patient-education",
          icon: GraduationCap,
          module: "content",
        },
        {
          label: "Health FAQs",
          href: "/admin/faqs",
          icon: CircleHelp,
          module: "content",
        },
        {
          label: "Cancer Care Pages",
          href: "/admin/cancer-care",
          icon: HeartPulse,
          module: "content",
        },
        {
          label: "Media Center",
          href: "/admin/media-center",
          icon: Tv,
          module: "content",
        },
        {
          label: "Patient Testimonials",
          href: "/admin/testimonials",
          icon: MessageSquareQuote,
          module: "content",
        },
      ],
    },
    {
      title: "Platform & Security",
      items: [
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
          label: "Staff & RBAC",
          href: "/admin/users",
          icon: Users,
          module: "users",
        },
        {
          label: "Site Configuration",
          href: "/admin/site-config",
          icon: Sliders,
          module: "settings",
        },
      ],
    },
  ];

  // RBAC permission check for the current page
  const getCurrentModule = (path: string): string => {
    if (path === "/admin") return "always";
    if (path.startsWith("/admin/appointments")) return "appointments";
    if (path.startsWith("/admin/callbacks")) return "callbacks";
    if (path.startsWith("/admin/careers")) return "careers";
    if (path.startsWith("/admin/media-center")) return "content";
    if (path.startsWith("/admin/media")) return "media";
    if (path.startsWith("/admin/seo")) return "seo";
    if (path.startsWith("/admin/users")) return "users";
    if (path.startsWith("/admin/site-config")) return "settings";
    if (
      path.startsWith("/admin/cms") ||
      path.startsWith("/admin/departments") ||
      path.startsWith("/admin/doctors") ||
      path.startsWith("/admin/leadership") ||
      path.startsWith("/admin/cancer-types") ||
      path.startsWith("/admin/patient-education") ||
      path.startsWith("/admin/faqs") ||
      path.startsWith("/admin/cancer-care") ||
      path.startsWith("/admin/navigation") ||
      path.startsWith("/admin/testimonials")
    ) {
      return "content";
    }
    return "always";
  };

  const currentModule = getCurrentModule(pathname);
  const isAuthorized = currentModule === "always" || canAccessModule(user, currentModule);

  useEffect(() => {
    if (!isAuthorized) {
      const timer = setTimeout(() => {
        router.replace("/admin");
      }, 2000);
      return () => clearTimeout(timer);
    }
  }, [isAuthorized, router]);

  const currentSectionName =
    pathname === "/admin"
      ? "Overview"
      : pathname.replace("/admin/", "").replace(/-/g, " ");

  return (
    <SidebarProvider defaultOpen={true}>
      {/* Official shadcn Sidebar */}
      <Sidebar collapsible="icon" className="border-r border-sidebar-border">
        {/* Sidebar Header with Brand */}
        <SidebarHeader className="border-b border-sidebar-border p-3 group-data-[collapsible=icon]:px-0 group-data-[collapsible=icon]:py-2">
          <SidebarMenu>
            <SidebarMenuItem className="group-data-[collapsible=icon]:flex group-data-[collapsible=icon]:justify-center">
              <SidebarMenuButton size="lg" asChild className="hover:bg-transparent group-data-[collapsible=icon]:size-8! group-data-[collapsible=icon]:p-0! group-data-[collapsible=icon]:justify-center">
                <Link href="/admin" className="flex items-center gap-3 group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:p-0">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-card border border-border shadow-xs shrink-0 p-1 group-data-[collapsible=icon]:size-8 group-data-[collapsible=icon]:p-0.5">
                    <Image
                      src="/LOGO.svg"
                      alt="Synergy Hospital Logo"
                      width={32}
                      height={32}
                      className="size-7 object-contain group-data-[collapsible=icon]:size-6"
                    />
                  </div>
                  <div className="grid flex-1 text-left text-xs leading-tight group-data-[collapsible=icon]:hidden">
                    <span className="truncate font-bold text-sidebar-foreground">
                      Synergy Hospital
                    </span>
                    <span className="truncate text-[10px] text-primary font-medium">
                      CMS &amp; Admin Portal
                    </span>
                  </div>
                </Link>
              </SidebarMenuButton>
            </SidebarMenuItem>
          </SidebarMenu>
        </SidebarHeader>

        {/* Sidebar Content with Grouped Navigation */}
        <SidebarContent className="px-3 py-4 space-y-6 group-data-[collapsible=icon]:px-0 group-data-[collapsible=icon]:py-2 group-data-[collapsible=icon]:space-y-3">
          {navGroups.map((group) => {
            const allowedItems = group.items.filter(
              (item) => item.module === "always" || canAccessModule(user, item.module)
            );
            if (allowedItems.length === 0) return null;

            return (
              <SidebarGroup key={group.title} className="p-0 group-data-[collapsible=icon]:p-0">
                <SidebarGroupLabel className="text-[10px] uppercase tracking-wider text-sidebar-foreground/50 font-bold px-3 mb-2 h-5 select-none group-data-[collapsible=icon]:hidden">
                  {group.title}
                </SidebarGroupLabel>
                <SidebarGroupContent className="group-data-[collapsible=icon]:w-full">
                  <SidebarMenu className="gap-1.5 group-data-[collapsible=icon]:gap-1.5 group-data-[collapsible=icon]:items-center">
                    {allowedItems.map((item) => {
                      const Icon = item.icon;
                      const isActive =
                        item.href === "/admin"
                          ? pathname === "/admin"
                          : pathname.startsWith(item.href);

                      return (
                        <SidebarMenuItem key={item.href} className="group-data-[collapsible=icon]:flex group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:w-full">
                          <SidebarMenuButton
                            asChild
                            isActive={isActive}
                            tooltip={item.label}
                            className={`h-10 px-3 py-2 rounded-xl transition-all duration-150 text-xs group-data-[collapsible=icon]:size-8! group-data-[collapsible=icon]:p-0! group-data-[collapsible=icon]:justify-center ${isActive
                              ? "bg-primary text-primary-foreground font-semibold shadow-md shadow-primary/25 hover:bg-primary/95 hover:text-primary-foreground"
                              : "bg-transparent text-sidebar-foreground/75 hover:bg-sidebar-accent/70 hover:text-sidebar-foreground active:scale-[0.98]"
                              }`}
                          >
                            <Link href={item.href} className="flex items-center gap-2.5 w-full group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:p-0">
                              <div className="relative flex items-center justify-center shrink-0">
                                <Icon
                                  className={`size-4 transition-colors ${isActive
                                    ? "text-primary-foreground"
                                    : "text-sidebar-foreground/60 group-hover/menu-button:text-sidebar-foreground"
                                    }`}
                                />
                                {/* Top-right dot indicator in collapsed mode */}
                                {item.href === "/admin/appointments" && (emergencyCount > 0 || appointmentsCount > 0) && (
                                  <span
                                    className="hidden group-data-[collapsible=icon]:block absolute -top-1 -right-1 size-2 rounded-full bg-destructive ring-2 ring-sidebar animate-pulse"
                                    aria-label={`${emergencyCount > 0 ? emergencyCount : appointmentsCount} appointments waiting`}
                                  />
                                )}
                                {item.href === "/admin/callbacks" && callbacksCount > 0 && (
                                  <span
                                    className="hidden group-data-[collapsible=icon]:block absolute -top-1 -right-1 size-2 rounded-full bg-amber-500 ring-2 ring-sidebar"
                                    aria-label={`${callbacksCount} callbacks waiting`}
                                  />
                                )}
                              </div>
                              <span className="truncate flex-1 group-data-[collapsible=icon]:hidden">{item.label}</span>
                              {item.href === "/admin/appointments" && (emergencyCount > 0 || appointmentsCount > 0) && (
                                <Badge
                                  variant="secondary"
                                  className="ml-auto text-[10px] px-1.5 py-0 font-mono bg-destructive text-destructive-foreground font-semibold group-data-[collapsible=icon]:hidden"
                                  aria-label={`${emergencyCount > 0 ? emergencyCount + " emergency" : appointmentsCount + " pending"} appointments`}
                                >
                                  {emergencyCount > 0 ? emergencyCount : appointmentsCount}
                                </Badge>
                              )}
                              {item.href === "/admin/callbacks" && callbacksCount > 0 && (
                                <Badge
                                  variant="secondary"
                                  className="ml-auto text-[10px] px-1.5 py-0 font-mono bg-amber-600 text-white dark:bg-amber-500 dark:text-black font-semibold group-data-[collapsible=icon]:hidden"
                                  aria-label={`${callbacksCount} pending callbacks`}
                                >
                                  {callbacksCount}
                                </Badge>
                              )}
                            </Link>
                          </SidebarMenuButton>
                        </SidebarMenuItem>
                      );
                    })}
                  </SidebarMenu>
                </SidebarGroupContent>
              </SidebarGroup>
            );
          })}
        </SidebarContent>

        {/* Sidebar Footer with User Profile Dropdown */}
        <SidebarFooter className="border-t border-sidebar-border p-2 group-data-[collapsible=icon]:p-0 group-data-[collapsible=icon]:py-2">
          <SidebarMenu>
            <SidebarMenuItem className="group-data-[collapsible=icon]:flex group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:w-full">
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <SidebarMenuButton
                    size="lg"
                    tooltip={user.name}
                    className="data-[state=open]:bg-sidebar-accent data-[state=open]:text-sidebar-accent-foreground group-data-[collapsible=icon]:size-8! group-data-[collapsible=icon]:p-0! group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:items-center"
                  >
                    <Avatar className="size-8 rounded-lg shrink-0 aspect-square overflow-hidden">
                      <AvatarFallback className="rounded-lg bg-primary text-primary-foreground font-bold text-xs uppercase flex items-center justify-center size-full">
                        {user.name ? user.name.charAt(0).toUpperCase() : "U"}
                      </AvatarFallback>
                    </Avatar>
                    <div className="grid flex-1 text-left text-xs leading-tight group-data-[collapsible=icon]:hidden">
                      <span className="truncate font-semibold text-sidebar-foreground">
                        {user.name}
                      </span>
                      <span className="truncate text-[10px] text-muted-foreground">
                        {user.email}
                      </span>
                    </div>
                    <ChevronsUpDown className="ml-auto size-4 text-muted-foreground group-data-[collapsible=icon]:hidden" />
                  </SidebarMenuButton>
                </DropdownMenuTrigger>
                <DropdownMenuContent
                  className="w-[--radix-dropdown-menu-trigger-width] min-w-56 rounded-xl bg-popover text-popover-foreground border-border shadow-xl p-1"
                  side="top"
                  align="end"
                  sideOffset={4}
                >
                  <DropdownMenuLabel className="p-0 font-normal">
                    <div className="flex items-center gap-2 px-2 py-2 text-left text-xs">
                      <Avatar className="h-8 w-8 rounded-lg shrink-0">
                        <AvatarFallback className="rounded-lg bg-primary text-primary-foreground font-bold text-xs uppercase">
                          {user.name.charAt(0)}
                        </AvatarFallback>
                      </Avatar>
                      <div className="grid flex-1 text-left text-xs leading-tight">
                        <span className="truncate font-semibold text-foreground">{user.name}</span>
                        <span className="truncate text-[10px] text-muted-foreground">{user.email}</span>
                      </div>
                      <Badge variant="outline" className="text-[10px] capitalize font-medium">
                        {user.role.replace("_", " ")}
                      </Badge>
                    </div>
                  </DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  <DropdownMenuGroup>
                    <DropdownMenuItem
                      onClick={() => setCommandOpen(true)}
                      className="text-xs cursor-pointer gap-2"
                    >
                      <Command className="h-4 w-4" />
                      <span>Command Palette</span>
                      <kbd className="ml-auto pointer-events-none inline-flex h-4 select-none items-center gap-0.5 rounded border border-border bg-muted px-1 font-mono text-[9px] font-medium text-muted-foreground">
                        ⌘K
                      </kbd>
                    </DropdownMenuItem>
                    <DropdownMenuItem asChild className="text-xs cursor-pointer">
                      <a href="/" target="_blank" rel="noopener noreferrer" className="flex items-center gap-2">
                        <ExternalLink className="h-4 w-4" />
                        <span>Live Website Preview</span>
                      </a>
                    </DropdownMenuItem>
                  </DropdownMenuGroup>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem
                    onClick={handleLogout}
                    className="text-xs text-destructive focus:bg-destructive/10 focus:text-destructive cursor-pointer gap-2"
                  >
                    <LogOut className="h-4 w-4" />
                    <span>Sign Out</span>
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </SidebarMenuItem>
          </SidebarMenu>
        </SidebarFooter>

        {/* Sidebar Rail for Resizing/Hover expansion */}
        <SidebarRail />
      </Sidebar>

      {/* Main Inset Content Area */}
      <SidebarInset className="bg-background text-foreground flex flex-col min-w-0">
        {/* Top Sticky Header */}
        <header className="flex h-14 shrink-0 items-center gap-2 border-b border-border bg-card/85 backdrop-blur-md px-3 sm:px-4 lg:px-6 sticky top-0 z-30 transition-[width,height] ease-linear">
          <div className="flex items-center gap-2 flex-1 min-w-0">
            <SidebarTrigger className="-ml-1 min-h-[44px] min-w-[44px] sm:min-h-8 sm:min-w-8 flex items-center justify-center" />
            <Separator orientation="vertical" className="mr-2 h-4 hidden sm:block" />
            <Breadcrumb className="hidden sm:block">
              <BreadcrumbList>
                <BreadcrumbItem>
                  <BreadcrumbLink href="/admin" className="text-xs text-muted-foreground hover:text-foreground">
                    Hospital Portal
                  </BreadcrumbLink>
                </BreadcrumbItem>
                <BreadcrumbSeparator />
                <BreadcrumbItem>
                  <BreadcrumbPage className="text-xs font-semibold text-foreground capitalize truncate max-w-[200px]">
                    {currentSectionName}
                  </BreadcrumbPage>
                </BreadcrumbItem>
              </BreadcrumbList>
            </Breadcrumb>
            <span className="sm:hidden font-semibold text-xs text-foreground truncate max-w-[130px] capitalize">
              {currentSectionName}
            </span>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2">
            {/* Mobile Command Palette Trigger Button (44x44px touch target) */}
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setCommandOpen(true)}
              aria-label="Open command palette search"
              className="sm:hidden min-h-[44px] min-w-[44px] flex items-center justify-center text-muted-foreground hover:text-foreground"
            >
              <Search className="size-4" />
            </Button>

            {/* Desktop Command Palette Trigger Button */}
            <Button
              variant="outline"
              size="sm"
              onClick={() => setCommandOpen(true)}
              className="hidden sm:inline-flex items-center gap-2 h-8 text-xs text-muted-foreground bg-background/50 border-input hover:text-foreground hover:bg-muted/50 transition-colors"
            >
              <Search className="size-3.5" />
              <span>Search...</span>
              <kbd className="pointer-events-none inline-flex h-4 select-none items-center gap-0.5 rounded border border-border bg-muted px-1.5 font-mono text-[10px] font-medium text-muted-foreground opacity-100">
                <span className="text-[10px]">⌘</span>K
              </kbd>
            </Button>

            {/* Live Site Preview Link */}
            <Button
              variant="ghost"
              size="sm"
              asChild
              className="min-h-[44px] min-w-[44px] sm:min-h-8 sm:min-w-0 h-8 text-xs text-muted-foreground hover:text-primary gap-1.5 px-2.5 flex items-center justify-center"
            >
              <a href="/" target="_blank" rel="noopener noreferrer" aria-label="Open live website in new tab">
                <ExternalLink className="size-3.5" />
                <span className="hidden md:inline">Live Website</span>
              </a>
            </Button>

            {/* Theme Toggle Button (44x44px touch target on mobile) */}
            {mounted && (
              <Button
                variant="ghost"
                size="icon"
                className="min-h-[44px] min-w-[44px] sm:min-h-8 sm:min-w-8 size-8 text-muted-foreground hover:text-foreground flex items-center justify-center"
                onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
                aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} mode`}
                title={`Switch to ${theme === "dark" ? "light" : "dark"} mode`}
              >
                {theme === "dark" ? (
                  <Sun className="size-4 text-amber-400" />
                ) : (
                  <Moon className="size-4 text-primary" />
                )}
              </Button>
            )}

            {/* Quick User Avatar Badge */}
            <div className="flex items-center gap-2 pl-1 border-l border-border ml-1">
              <Avatar className="size-7 rounded-full">
                <AvatarFallback className="bg-primary text-primary-foreground font-bold text-xs uppercase">
                  {user.name.charAt(0)}
                </AvatarFallback>
              </Avatar>
              <span className="text-xs font-medium text-foreground hidden lg:inline max-w-[120px] truncate">
                {user.name}
              </span>
            </div>
          </div>
        </header>

        {/* Page Children or Access Restricted State */}
        <div className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          {!isAuthorized ? (
            <div className="flex flex-col items-center justify-center min-h-[50vh] text-center p-8 space-y-4 bg-card rounded-2xl border border-destructive/20 shadow-xs max-w-md mx-auto mt-12 text-card-foreground">
              <div className="w-14 h-14 rounded-2xl bg-destructive/10 text-destructive flex items-center justify-center border border-destructive/20 animate-pulse">
                <ShieldAlert className="w-7 h-7" />
              </div>
              <div className="space-y-1.5">
                <h2 className="text-lg font-bold text-foreground">Access Restricted</h2>
                <p className="text-xs text-muted-foreground leading-relaxed">
                  Your role (
                  <span className="capitalize font-semibold text-foreground">
                    {user.role.replace("_", " ")}
                  </span>
                  ) does not have authorization to access this module.
                </p>
                <p className="text-[11px] text-primary font-medium">
                  Redirecting to your allowed dashboard...
                </p>
              </div>
              <Button
                onClick={() => router.replace("/admin")}
                className="bg-primary hover:bg-primary/90 text-primary-foreground text-xs font-semibold gap-1.5"
              >
                Return to Dashboard
              </Button>
            </div>
          ) : (
            children
          )}
        </div>
      </SidebarInset>

      {/* Global Command Palette */}
      <CommandPalette
        user={user}
        isOpen={commandOpen}
        onClose={() => setCommandOpen(false)}
      />
    </SidebarProvider>
  );
}
