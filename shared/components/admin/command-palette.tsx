"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { useRouter, usePathname } from "next/navigation";
import { SessionPayload } from "@features/users/lib/auth";
import { canAccessModule } from "@features/users/lib/rbac";
import {
  LayoutDashboard,
  CalendarCheck,
  PhoneCall,
  Briefcase,
  Image as ImageIcon,
  Search,
  FileText,
  Users,
  ExternalLink,
  Award,
  BookOpen,
  GraduationCap,
  CircleHelp,
  HeartPulse,
  MessageSquareQuote,
  Command,
  Keyboard,
  Loader2,
  Compass,
  Building2,
  Stethoscope,
  Layers,
  Tv,
  Sliders,
} from "lucide-react";
import { cn } from "@shared/lib/utils";

interface CommandPaletteItem {
  id: string;
  label: string;
  description: string;
  icon: React.ComponentType<{ className?: string }>;
  action: () => void;
  keywords: string[];
  shortcut?: string;
}

interface CommandPaletteProps {
  user: SessionPayload;
  isOpen: boolean;
  onClose: () => void;
}

const navItems = [
  {
    label: "Dashboard",
    href: "/admin",
    icon: LayoutDashboard,
    module: "always",
    description: "Overview & quick stats",
    keywords: ["home", "overview", "stats", "metrics"],
    shortcut: "G D",
  },
  {
    label: "Appointments",
    href: "/admin/appointments",
    icon: CalendarCheck,
    module: "appointments",
    description: "Manage patient appointments",
    keywords: ["patients", "bookings", "emergency", "schedule"],
    shortcut: "G A",
  },
  {
    label: "Callback Requests",
    href: "/admin/callbacks",
    icon: PhoneCall,
    module: "callbacks",
    description: "Manage callback leads",
    keywords: ["leads", "calls", "phone", "contact"],
    shortcut: "G C",
  },
  {
    label: "Career Applications",
    href: "/admin/careers",
    icon: Briefcase,
    module: "careers",
    description: "Review job applications",
    keywords: ["jobs", "hiring", "staff", "applications"],
    shortcut: "G J",
  },
  {
    label: "ImageKit Media Vault",
    href: "/admin/media",
    icon: ImageIcon,
    module: "media",
    description: "Upload & manage media assets",
    keywords: ["images", "videos", "upload", "cdn", "assets"],
    shortcut: "G M",
  },
  {
    label: "SEO Management",
    href: "/admin/seo",
    icon: Search,
    module: "seo",
    description: "Edit meta tags & structured data",
    keywords: ["meta", "search", "og", "schema", "sitemap"],
    shortcut: "G S",
  },
  {
    label: "Visual CMS Studio",
    href: "/admin/cms",
    icon: Layers,
    module: "content",
    description: "Edit page sections with split live preview",
    keywords: ["cms", "homepage", "preview", "editor", "sections", "bilingual"],
    shortcut: "G E",
  },
  {
    label: "Navigation & Footer",
    href: "/admin/navigation",
    icon: Compass,
    module: "content",
    description: "Edit bilingual header menus & footer",
    keywords: ["navbar", "footer", "menu", "links", "contacts", "bilingual"],
    shortcut: "G N",
  },
  {
    label: "Centres & Departments",
    href: "/admin/departments",
    icon: Building2,
    module: "content",
    description: "Manage hospital clinical departments",
    keywords: ["departments", "specialties", "oncology", "centres"],
    shortcut: "G D",
  },
  {
    label: "Doctors & Faculty",
    href: "/admin/doctors",
    icon: Stethoscope,
    module: "content",
    description: "Manage doctor profiles & OPD schedules",
    keywords: ["doctors", "physicians", "specialists", "opd"],
    shortcut: "G F",
  },
  {
    label: "Leadership Module",
    href: "/admin/leadership",
    icon: Award,
    module: "content",
    description: "Manage doctor profiles",
    keywords: ["doctors", "faculty", "profiles", "bios"],
    shortcut: "G L",
  },
  {
    label: "Cancer Types",
    href: "/admin/cancer-types",
    icon: BookOpen,
    module: "content",
    description: "Manage the cancer types encyclopedia",
    keywords: ["cancer", "types", "oncology", "encyclopedia", "health", "library"],
    shortcut: "G C",
  },
  {
    label: "Patient Education",
    href: "/admin/patient-education",
    icon: GraduationCap,
    module: "content",
    description: "Manage prevention, diagnosis, nutrition & treatment guide pages",
    keywords: ["patient", "education", "prevention", "nutrition", "diagnosis", "treatments"],
    shortcut: "G E",
  },
  {
    label: "Health FAQs",
    href: "/admin/faqs",
    icon: CircleHelp,
    module: "content",
    description: "Manage general, pre-visit, treatment & post-treatment questions",
    keywords: ["faqs", "questions", "answers", "health", "library", "help"],
    shortcut: "G F",
  },
  {
    label: "Cancer Care Pages",
    href: "/admin/cancer-care",
    icon: HeartPulse,
    module: "content",
    description: "Manage the seven oncology sub-pages served at /cancer-care",
    keywords: ["cancer", "care", "oncology", "tumour", "radiation", "surgical", "medical"],
    shortcut: "G O",
  },
  {
    label: "Media Center",
    href: "/admin/media-center",
    icon: Tv,
    module: "content",
    description: "Manage news broadcasts, press releases & gallery",
    keywords: ["media", "news", "press", "releases", "tv", "videos", "gallery"],
    shortcut: "G M",
  },
  {
    label: "Patient Testimonials",
    href: "/admin/testimonials",
    icon: MessageSquareQuote,
    module: "content",
    description: "Manage patient stories",
    keywords: ["reviews", "stories", "patients", "feedback"],
    shortcut: "G T",
  },
  {
    label: "Staff & Candidates",
    href: "/admin/users",
    icon: Users,
    module: "users",
    description: "Manage admin users & roles",
    keywords: ["users", "roles", "permissions", "team"],
    shortcut: "G U",
  },
  {
    label: "Site Configuration",
    href: "/admin/site-config",
    icon: Sliders,
    module: "settings",
    description: "Emergency numbers, address, social links & top banner",
    keywords: ["settings", "config", "helplines", "emergency", "phone", "ambulance", "address", "banner"],
    shortcut: "G S C",
  },
  {
    label: "View Live Website",
    href: "/",
    icon: ExternalLink,
    module: "always",
    description: "Open public website in new tab",
    keywords: ["preview", "live", "public", "site"],
    shortcut: "G W",
    isExternal: true,
  },
];

const actions = [
  {
    id: "toggle-theme",
    label: "Toggle Dark Mode",
    description: "Switch between light and dark theme",
    icon: Keyboard,
    keywords: ["theme", "dark", "light", "mode", "appearance"],
    shortcut: "D",
  },
  {
    id: "refresh-page",
    label: "Refresh Page",
    description: "Reload current page data",
    icon: Loader2,
    keywords: ["reload", "refresh", "update", "sync"],
    shortcut: "R",
  },
];

export default function CommandPalette({ user, isOpen, onClose }: CommandPaletteProps) {
  const router = useRouter();
  const pathname = usePathname();
  const [query, setQuery] = useState("");
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [filteredItems, setFilteredItems] = useState<CommandPaletteItem[]>([]);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);

  // Build searchable items
  useEffect(() => {
    const items: CommandPaletteItem[] = [];

    // Add navigation items
    navItems.forEach((item) => {
      if (item.module === "always" || canAccessModule(user, item.module)) {
        items.push({
          id: `nav-${item.href}`,
          label: item.label,
          description: item.description,
          icon: item.icon,
          action: () => {
            if (item.isExternal) {
              window.open(item.href, "_blank", "noopener,noreferrer");
            } else {
              router.push(item.href);
              router.refresh();
            }
            onClose();
          },
          keywords: item.keywords,
          shortcut: item.shortcut,
        });
      }
    });

    // Add actions
    actions.forEach((action) => {
      items.push({
        id: action.id,
        label: action.label,
        description: action.description,
        icon: action.icon,
        action: () => {
          if (action.id === "toggle-theme") {
            const html = document.documentElement;
            const isDark = html.classList.contains("dark");
            html.classList.toggle("dark");
            localStorage.setItem("synergy-admin-theme", isDark ? "light" : "dark");
          } else if (action.id === "refresh-page") {
            router.refresh();
          }
          onClose();
        },
        keywords: action.keywords,
        shortcut: action.shortcut,
      });
    });

    setFilteredItems(items);
    setSelectedIndex(0);
  }, [user, router, onClose]);

  // Filter items based on query
  useEffect(() => {
    if (!query.trim()) {
      // Reset to all items
      const items: CommandPaletteItem[] = [];
      navItems.forEach((item) => {
        if (item.module === "always" || canAccessModule(user, item.module)) {
          items.push({
            id: `nav-${item.href}`,
            label: item.label,
            description: item.description,
            icon: item.icon,
            action: () => {
              if (item.isExternal) {
                window.open(item.href, "_blank", "noopener,noreferrer");
              } else {
                router.push(item.href);
                router.refresh();
              }
              onClose();
            },
            keywords: item.keywords,
            shortcut: item.shortcut,
          });
        }
      });
      actions.forEach((action) => {
        items.push({
          id: action.id,
          label: action.label,
          description: action.description,
          icon: action.icon,
          action: () => {
            if (action.id === "toggle-theme") {
              const html = document.documentElement;
              const isDark = html.classList.contains("dark");
              html.classList.toggle("dark");
              localStorage.setItem("synergy-admin-theme", isDark ? "light" : "dark");
            } else if (action.id === "refresh-page") {
              router.refresh();
            }
            onClose();
          },
          keywords: action.keywords,
          shortcut: action.shortcut,
        });
      });
      setFilteredItems(items);
    } else {
      const lowerQuery = query.toLowerCase();
      const filtered = (items: CommandPaletteItem[]) => items.filter((item) => {
        const searchText = `${item.label} ${item.description} ${item.keywords.join(" ")}`.toLowerCase();
        return searchText.includes(lowerQuery);
      });
      setFilteredItems(prev => filtered(prev));
    }
    setSelectedIndex(0);
  }, [query, user, router, onClose]);

  // Focus input on open
  useEffect(() => {
    if (isOpen) {
      setTimeout(() => inputRef.current?.focus(), 0);
    }
  }, [isOpen]);

  // Handle keyboard navigation
  const handleKeyDown = useCallback((e: React.KeyboardEvent) => {
    switch (e.key) {
      case "Escape":
        onClose();
        break;
      case "ArrowDown":
        e.preventDefault();
        setSelectedIndex((prev) => Math.min(prev + 1, filteredItems.length - 1));
        break;
      case "ArrowUp":
        e.preventDefault();
        setSelectedIndex((prev) => Math.max(prev - 1, 0));
        break;
      case "Enter":
        e.preventDefault();
        if (filteredItems[selectedIndex]) {
          filteredItems[selectedIndex].action();
        }
        break;
    }
  }, [filteredItems, selectedIndex, onClose]);

  // Scroll selected item into view
  useEffect(() => {
    if (listRef.current && filteredItems[selectedIndex]) {
      const item = listRef.current.querySelector(`[data-index="${selectedIndex}"]`);
      item?.scrollIntoView({ block: "nearest" });
    }
  }, [selectedIndex, filteredItems]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center pt-16"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Command palette"
    >
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/40 backdrop-blur-sm"
        aria-hidden="true"
      />

      {/* Palette */}
      <div
        className="relative w-full max-w-2xl mx-4 bg-white dark:bg-slate-900 rounded-xl shadow-2xl border border-slate-200 dark:border-slate-700 overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Search Input */}
        <div className="p-4 border-b border-slate-200 dark:border-slate-700">
          <div className="flex items-center gap-3 relative">
            <Command className="w-5 h-5 text-slate-400 shrink-0" />
            <input
              ref={inputRef}
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Type a command or search..."
              className="flex-1 bg-transparent border-none outline-none text-base text-slate-900 dark:text-slate-100 placeholder:text-slate-400"
              autoComplete="off"
              spellCheck={false}
            />
            <kbd className="px-2 py-1 text-[10px] font-mono text-slate-400 bg-slate-100 dark:bg-slate-800 rounded">
              ⌘K
            </kbd>
          </div>
        </div>

        {/* Results */}
        <div
          ref={listRef}
          className="max-h-[50vh] overflow-y-auto p-2"
          role="listbox"
          aria-label="Commands"
        >
          {filteredItems.length === 0 ? (
            <div className="p-8 text-center text-slate-500 dark:text-slate-400">
              <Command className="w-8 h-8 mx-auto mb-2 opacity-50" />
              <p className="text-sm">No commands found</p>
              <p className="text-xs mt-1">Try a different search term</p>
            </div>
          ) : (
            <ul role="list" className="space-y-0.5">
              {filteredItems.map((item, index) => (
                <li
                  key={item.id}
                  data-index={index}
                  role="option"
                  aria-selected={index === selectedIndex}
                  className={cn(
                    "flex items-center gap-3 px-3 py-2.5 rounded-lg transition-colors cursor-pointer",
                    index === selectedIndex
                      ? "bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-slate-100"
                      : "text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
                  )}
                  onClick={() => item.action()}
                  onMouseEnter={() => setSelectedIndex(index)}
                >
                  <div className="w-5 h-5 flex items-center justify-center shrink-0">
                    <item.icon
                      className={cn(
                        "w-4 h-4",
                        index === selectedIndex
                          ? "text-teal-600 dark:text-teal-400"
                          : "text-slate-400 dark:text-slate-500"
                      )}
                    />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 truncate">
                      <span className="font-medium text-sm truncate">{item.label}</span>
                      {item.shortcut && (
                        <kbd className="px-1.5 py-0.5 text-[10px] font-mono text-slate-400 bg-slate-100 dark:bg-slate-800 rounded shrink-0">
                          {item.shortcut}
                        </kbd>
                      )}
                    </div>
                    <p className="text-xs truncate text-slate-500 dark:text-slate-400">
                      {item.description}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Footer hint */}
        <div className="px-4 py-2 border-t border-slate-200 dark:border-slate-700">
          <p className="text-center text-xs text-slate-400 dark:text-slate-500">
            ↑↓ Navigate • ⏎ Select • Esc Close
          </p>
        </div>
      </div>
    </div>
  );
}