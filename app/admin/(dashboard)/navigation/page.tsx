"use client";

import { useState, useEffect, useMemo, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import { useUnsavedChanges } from "@shared/hooks/use-unsaved-changes";
import { ConfirmDialog } from "@shared/components/admin/confirm-dialog";
import {
  Accordion,
  AccordionItem,
  AccordionTrigger,
  AccordionContent,
} from "@/components/ui/accordion";
import {
  Compass,
  PhoneCall,
  Save,
  MapPin,
  Loader2,
  ExternalLink,
  Search,
  CheckCircle2,
  ShieldCheck,
  Globe,
  SlidersHorizontal,
  Lock,
} from "lucide-react";

export default function NavigationManagerPage() {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [activeTab, setActiveTab] = useState("navbar");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedSectionFilter, setSelectedSectionFilter] = useState("all");
  const [expandedSections, setExpandedSections] = useState<string[]>([]);
  const initialDataRef = useRef<string>("");

  // State
  const [topBar, setTopBar] = useState({
    emergencyPhone: "",
    appointmentPhone: "",
    email: "",
    opdHoursEn: "",
    opdHoursHi: "",
  });

  const [ctaButton, setCtaButton] = useState({
    labelEn: "",
    labelHi: "",
    href: "",
  });

  const [menuSections, setMenuSections] = useState<any[]>([]);

  const [footer, setFooter] = useState({
    aboutEn: "",
    aboutHi: "",
    copyrightEn: "",
    copyrightHi: "",
    socialLinks: {
      facebook: "",
      instagram: "",
      youtube: "",
      linkedin: "",
      twitter: "",
    },
    locations: [] as any[],
  });

  // Fetch current navigation
  const loadNav = async () => {
    try {
      setLoading(true);
      const res = await fetch("/api/admin/navigation");
      const json = await res.json();
      if (json.success && json.navigation) {
        const nav = json.navigation;
        const loadedTopBar = nav.navbar?.topBar || {
          emergencyPhone: "",
          appointmentPhone: "",
          email: "",
          opdHoursEn: "",
          opdHoursHi: "",
        };
        const loadedCtaButton = nav.navbar?.ctaButton || {
          labelEn: "",
          labelHi: "",
          href: "",
        };
        const loadedMenuSections = Array.isArray(nav.navbar?.menuSections) ? nav.navbar.menuSections : [];
        const loadedFooter = {
          aboutEn: nav.footer?.aboutEn || "",
          aboutHi: nav.footer?.aboutHi || "",
          copyrightEn: nav.footer?.copyrightEn || "",
          copyrightHi: nav.footer?.copyrightHi || "",
          socialLinks: nav.footer?.socialLinks || {
            facebook: "",
            instagram: "",
            youtube: "",
            linkedin: "",
            twitter: "",
          },
          locations: Array.isArray(nav.footer?.locations) ? nav.footer.locations : [],
        };

        if (nav.navbar?.topBar) setTopBar(loadedTopBar);
        if (nav.navbar?.ctaButton) setCtaButton(loadedCtaButton);
        if (Array.isArray(nav.navbar?.menuSections)) setMenuSections(loadedMenuSections);
        if (nav.footer) setFooter(loadedFooter);

        initialDataRef.current = JSON.stringify({
          navbar: {
            topBar: loadedTopBar,
            ctaButton: loadedCtaButton,
            menuSections: loadedMenuSections,
          },
          footer: loadedFooter,
        });
      }
    } catch {
      toast.error("Failed to load navigation configuration");
    } finally {
      setLoading(false);
    }
  };

  const currentPayloadStr = useMemo(() => {
    return JSON.stringify({
      navbar: {
        topBar,
        ctaButton,
        menuSections,
      },
      footer,
    });
  }, [topBar, ctaButton, menuSections, footer]);

  const isDirty = !loading && initialDataRef.current !== "" && currentPayloadStr !== initialDataRef.current;

  const { confirmLeave, showPrompt, handleProceed, handleCancel, message } = useUnsavedChanges({
    isDirty,
    message: "You have unsaved changes in Navigation & Footer. Leaving or reloading will discard them.",
  });

  useEffect(() => {
    loadNav();
  }, []);

  // Save changes
  const handleSave = async () => {
    try {
      setSaving(true);
      const payload = {
        navbar: {
          topBar,
          ctaButton,
          menuSections,
        },
        footer,
      };

      const res = await fetch("/api/admin/navigation", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Failed to save");

      initialDataRef.current = JSON.stringify(payload);
      toast.success("Navigation & Footer Updated", {
        description: "All labels and links saved. Live website layout revalidated.",
      });
    } catch (err: any) {
      toast.error(err.message || "Failed to save configuration");
    } finally {
      setSaving(false);
    }
  };

  // Count total links across all sections
  const totalLinksCount = useMemo(() => {
    let count = 0;
    menuSections.forEach((sec) => {
      sec.pages?.forEach((cat: any) => {
        count += cat.links?.length || 0;
      });
    });
    return count;
  }, [menuSections]);

  // Filter sections based on search and section pill
  const filteredSections = useMemo(() => {
    const q = searchQuery.toLowerCase().trim();

    return menuSections
      .map((sec, sIdx) => {
        // Section filter
        if (selectedSectionFilter !== "all" && sec.labelEn !== selectedSectionFilter) {
          return null;
        }

        // If no search, return full section
        if (!q) return { ...sec, originalIndex: sIdx };

        // Check if section matches
        const secMatch =
          sec.labelEn.toLowerCase().includes(q) ||
          sec.labelHi.toLowerCase().includes(q);

        // Filter categories & links
        const matchingPages = sec.pages
          ?.map((cat: any, cIdx: number) => {
            const catMatch =
              cat.nameEn.toLowerCase().includes(q) ||
              cat.nameHi.toLowerCase().includes(q);

            const matchingLinks = cat.links?.filter(
              (l: any) =>
                l.labelEn.toLowerCase().includes(q) ||
                l.labelHi.toLowerCase().includes(q) ||
                l.href.toLowerCase().includes(q)
            );

            if (catMatch || (matchingLinks && matchingLinks.length > 0)) {
              return {
                ...cat,
                links: catMatch ? cat.links : matchingLinks,
                originalCategoryIndex: cIdx,
              };
            }
            return null;
          })
          .filter(Boolean);

        if (secMatch || (matchingPages && matchingPages.length > 0)) {
          return {
            ...sec,
            pages: secMatch ? sec.pages : matchingPages,
            originalIndex: sIdx,
          };
        }

        return null;
      })
      .filter(Boolean);
  }, [menuSections, searchQuery, selectedSectionFilter]);

  const isSectionDirty = (sIdx: number) => {
    try {
      if (!initialDataRef.current) return false;
      const initial = JSON.parse(initialDataRef.current);
      return JSON.stringify(menuSections[sIdx]) !== JSON.stringify(initial.navbar?.menuSections?.[sIdx]);
    } catch {
      return false;
    }
  };

  useEffect(() => {
    if (searchQuery.trim()) {
      setExpandedSections(filteredSections.map((sec: any) => `section-${sec.originalIndex}`));
    }
  }, [searchQuery, filteredSections]);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[50vh] space-y-3">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
        <p className="text-sm text-muted-foreground">Loading website navigation structure...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6 pb-20">
      {/* Top Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-border pb-5">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-bold tracking-tight text-foreground">
              Global Navigation &amp; Footer
            </h1>
            <Badge className="bg-primary/10 text-primary border-primary/20">
              {totalLinksCount} Active Site Links
            </Badge>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Update bilingual text labels (English &amp; हिंदी) and destination routes for all currently implemented header menus and footer.
          </p>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          {isDirty && (
            <Badge
              variant="outline"
              className="bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/30 text-xs flex items-center gap-1.5 py-1 px-2.5"
            >
              <span className="size-1.5 rounded-full bg-amber-500 animate-pulse" />
              Unsaved changes
            </Badge>
          )}

          <Button
            onClick={handleSave}
            disabled={saving}
            className="bg-primary hover:bg-primary/90 text-primary-foreground shrink-0 shadow-sm gap-2"
          >
          {saving ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              Saving...
            </>
          ) : (
            <>
              <Save className="w-4 h-4" />
              Save All Changes
            </>
          )}
        </Button>
      </div>
      </div>

      {/* Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
        <TabsList className="bg-slate-100 dark:bg-slate-800 p-1 rounded-xl">
          <TabsTrigger value="navbar" className="gap-2">
            <Compass className="w-4 h-4" />
            Navbar Menus ({totalLinksCount} Links)
          </TabsTrigger>
          <TabsTrigger value="topbar" className="gap-2">
            <PhoneCall className="w-4 h-4" />
            Topbar &amp; CTA
          </TabsTrigger>
          <TabsTrigger value="footer" className="gap-2">
            <MapPin className="w-4 h-4" />
            Footer &amp; Locations
          </TabsTrigger>
        </TabsList>

        {/* TAB 1: NAVBAR MENUS */}
        <TabsContent value="navbar" className="space-y-6">
          {/* Quick Filter Bar */}
          <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3 bg-card p-3.5 rounded-xl border border-border shadow-xs">
            <div className="relative flex-1 max-w-md">
              <Search className="w-4 h-4 absolute left-3 top-2.5 text-muted-foreground" />
              <Input
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search link label, disease, or /path..."
                className="pl-9 h-9 text-xs"
              />
            </div>

            <div className="flex items-center gap-1.5 overflow-x-auto pb-1 md:pb-0 text-xs">
              <span className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wider shrink-0 mr-1">
                Filter:
              </span>
              <button
                type="button"
                onClick={() => setSelectedSectionFilter("all")}
                className={`px-2.5 py-1 rounded-lg text-xs font-medium whitespace-nowrap transition-all ${
                  selectedSectionFilter === "all"
                    ? "bg-primary text-primary-foreground"
                    : "bg-muted text-muted-foreground hover:bg-muted/80"
                }`}
              >
                All Sections
              </button>
              {menuSections.map((sec) => (
                <button
                  type="button"
                  key={sec.labelEn}
                  onClick={() => setSelectedSectionFilter(sec.labelEn)}
                  className={`px-2.5 py-1 rounded-lg text-xs font-medium whitespace-nowrap transition-all ${
                    selectedSectionFilter === sec.labelEn
                      ? "bg-primary text-primary-foreground"
                      : "bg-muted text-muted-foreground hover:bg-muted/80"
                  }`}
                >
                  {sec.labelEn}
                </button>
              ))}
            </div>
          </div>

          {/* Sections List Header & Expand/Collapse All */}
          <div className="flex items-center justify-between text-xs text-muted-foreground px-1">
            <span>
              {filteredSections.length} sections displayed ({totalLinksCount} active site links)
            </span>
            <div className="flex items-center gap-1">
              <Button
                type="button"
                variant="ghost"
                size="sm"
                className="h-7 text-xs text-muted-foreground hover:text-foreground"
                onClick={() => setExpandedSections(filteredSections.map((sec: any) => `section-${sec.originalIndex}`))}
              >
                Expand All
              </Button>
              <span className="text-muted-foreground/30">•</span>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                className="h-7 text-xs text-muted-foreground hover:text-foreground"
                onClick={() => setExpandedSections([])}
              >
                Collapse All
              </Button>
            </div>
          </div>

          {/* Sections List */}
          <Accordion
            type="multiple"
            value={expandedSections}
            onValueChange={setExpandedSections}
            className="space-y-4"
          >
            {filteredSections.map((sec: any) => {
              const sIdx = sec.originalIndex;
              const sectionDirty = isSectionDirty(sIdx);
              const totalLinks = sec.pages?.reduce((acc: number, p: any) => acc + (p.links?.length || 0), 0) || 0;

              return (
                <AccordionItem
                  key={sec.labelEn + sIdx}
                  value={`section-${sIdx}`}
                  className="rounded-xl border border-border shadow-xs bg-card overflow-hidden"
                >
                  {/* Section Header */}
                  <div className="bg-muted/30 p-4 border-b border-border/60 flex flex-col md:flex-row md:items-center justify-between gap-3">
                    <div className="flex items-center gap-3 flex-1 max-w-2xl">
                      <div className="w-7 h-7 rounded-lg bg-primary/10 text-primary flex items-center justify-center shrink-0 font-bold text-xs">
                        {sIdx + 1}
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 flex-1">
                        <div>
                          <Label className="text-[10px] text-slate-400 uppercase tracking-wider font-semibold">
                            Section Name (English)
                          </Label>
                          <Input
                            value={sec.labelEn}
                            onChange={(e) => {
                              const updated = [...menuSections];
                              updated[sIdx].labelEn = e.target.value;
                              setMenuSections(updated);
                            }}
                            className="h-8 text-xs font-bold mt-0.5"
                          />
                        </div>
                        <div>
                          <Label className="text-[10px] text-slate-400 uppercase tracking-wider font-semibold">
                            Section Name (हिंदी)
                          </Label>
                          <Input
                            value={sec.labelHi}
                            onChange={(e) => {
                              const updated = [...menuSections];
                              updated[sIdx].labelHi = e.target.value;
                              setMenuSections(updated);
                            }}
                            className="h-8 text-xs font-bold font-hindi mt-0.5"
                          />
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center justify-end gap-2 shrink-0">
                      {sectionDirty && (
                        <Badge
                          variant="outline"
                          className="bg-amber-500/10 text-amber-600 border-amber-500/30 text-[10px] py-0.5 px-2 flex items-center gap-1"
                        >
                          <span className="size-1.5 rounded-full bg-amber-500 animate-pulse" />
                          Unsaved
                        </Badge>
                      )}
                      <Badge variant="outline" className="text-[11px] text-slate-500">
                        {totalLinks} Links
                      </Badge>
                      <AccordionTrigger className="p-1.5 hover:no-underline rounded-md hover:bg-muted" />
                    </div>
                  </div>

                  {/* Categories & Links */}
                  <AccordionContent className="p-4 space-y-4">
                    {sec.pages?.map((cat: any, cSubIdx: number) => {
                      const cIdx = cat.originalCategoryIndex ?? cSubIdx;

                      return (
                        <div
                          key={cat.nameEn + cIdx}
                          className="rounded-lg border border-slate-100 dark:border-slate-800 bg-slate-50/40 dark:bg-slate-800/20 p-3.5 space-y-3"
                        >
                          {/* Category Heading Inputs */}
                          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-2 border-b border-slate-100 dark:border-slate-800">
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 flex-1 max-w-xl">
                              <div>
                                <span className="text-[10px] font-medium text-slate-400 block mb-0.5">
                                  Category (English)
                                </span>
                                <Input
                                  value={cat.nameEn}
                                  onChange={(e) => {
                                    const updated = [...menuSections];
                                    updated[sIdx].pages[cIdx].nameEn = e.target.value;
                                    setMenuSections(updated);
                                  }}
                                  className="h-7 text-xs font-semibold"
                                />
                              </div>
                              <div>
                                <span className="text-[10px] font-medium text-slate-400 block mb-0.5">
                                  Category (हिंदी)
                                </span>
                                <Input
                                  value={cat.nameHi}
                                  onChange={(e) => {
                                    const updated = [...menuSections];
                                    updated[sIdx].pages[cIdx].nameHi = e.target.value;
                                    setMenuSections(updated);
                                  }}
                                  className="h-7 text-xs font-semibold font-hindi"
                                />
                              </div>
                            </div>

                            <span className="text-[11px] font-medium text-slate-400 self-center">
                              {cat.links?.length || 0} items
                            </span>
                          </div>

                          {/* Links List */}
                          <div className="space-y-1.5">
                            {cat.links?.map((link: any, lIdx: number) => (
                              <div
                                key={link.href + lIdx}
                                className="grid grid-cols-1 sm:grid-cols-12 gap-2 items-center bg-white dark:bg-slate-900 p-2 rounded-lg border border-slate-100 dark:border-slate-800 hover:border-teal-200 transition-colors"
                              >
                                <div className="sm:col-span-4">
                                  <Input
                                    value={link.labelEn}
                                    onChange={(e) => {
                                      const updated = [...menuSections];
                                      updated[sIdx].pages[cIdx].links[lIdx].labelEn = e.target.value;
                                      setMenuSections(updated);
                                    }}
                                    className="h-7 text-xs"
                                    placeholder="Link Label (English)"
                                  />
                                </div>
                                <div className="sm:col-span-4">
                                  <Input
                                    value={link.labelHi}
                                    onChange={(e) => {
                                      const updated = [...menuSections];
                                      updated[sIdx].pages[cIdx].links[lIdx].labelHi = e.target.value;
                                      setMenuSections(updated);
                                    }}
                                    className="h-7 text-xs font-hindi"
                                    placeholder="Link Label (हिंदी)"
                                  />
                                </div>
                                <div className="sm:col-span-4">
                                  <div
                                    className="h-7 px-2.5 flex items-center gap-1.5 rounded-md bg-slate-100 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700/60 text-slate-500 dark:text-slate-400 select-none cursor-not-allowed"
                                    title="Route is permanently locked to prevent 404 broken links"
                                  >
                                    <Lock className="w-3 h-3 text-slate-400 shrink-0" />
                                    <span className="font-mono text-[11px] truncate">{link.href}</span>
                                  </div>
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      );
                    })}
                  </AccordionContent>
                </AccordionItem>
              );
            })}
          </Accordion>
        </TabsContent>

        {/* TAB 2: TOPBAR & CTA */}
        <TabsContent value="topbar" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Topbar Helplines */}
            <Card className="rounded-xl border-border shadow-xs bg-card">
              <CardHeader className="pb-4">
                <CardTitle className="text-base font-semibold text-slate-900 dark:text-slate-100">
                  Header Topbar Contact Numbers
                </CardTitle>
                <CardDescription className="text-xs">
                  Emergency telephone lines, admission desk and OPD operating hours shown in header top bar.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-1.5">
                  <Label className="text-xs font-semibold">24x7 Emergency Phone</Label>
                  <Input
                    value={topBar.emergencyPhone}
                    onChange={(e) => setTopBar({ ...topBar, emergencyPhone: e.target.value })}
                    className="h-9 text-xs"
                    placeholder="1800-570-6595"
                  />
                </div>

                <div className="space-y-1.5">
                  <Label className="text-xs font-semibold">Appointment Hotline</Label>
                  <Input
                    value={topBar.appointmentPhone}
                    onChange={(e) => setTopBar({ ...topBar, appointmentPhone: e.target.value })}
                    className="h-9 text-xs"
                    placeholder="+91 7234006595"
                  />
                </div>

                <div className="space-y-1.5">
                  <Label className="text-xs font-semibold">Hospital Official Email</Label>
                  <Input
                    value={topBar.email}
                    onChange={(e) => setTopBar({ ...topBar, email: e.target.value })}
                    className="h-9 text-xs"
                    placeholder="synergycancer1@gmail.com"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                  <div className="space-y-1.5">
                    <Label className="text-xs font-semibold">OPD Hours (English)</Label>
                    <Input
                      value={topBar.opdHoursEn}
                      onChange={(e) => setTopBar({ ...topBar, opdHoursEn: e.target.value })}
                      className="h-9 text-xs"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label className="text-xs font-semibold">OPD Hours (हिंदी)</Label>
                    <Input
                      value={topBar.opdHoursHi}
                      onChange={(e) => setTopBar({ ...topBar, opdHoursHi: e.target.value })}
                      className="h-9 text-xs font-hindi"
                    />
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Navbar Primary Action Button */}
            <Card className="rounded-xl border-border shadow-xs bg-card">
              <CardHeader className="pb-4">
                <CardTitle className="text-base font-semibold text-slate-900 dark:text-slate-100">
                  Primary Action Button (Header Right)
                </CardTitle>
                <CardDescription className="text-xs">
                  The primary CTA button displayed prominently in the main navigation bar.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-1.5">
                  <Label className="text-xs font-semibold">Button Label (English)</Label>
                  <Input
                    value={ctaButton.labelEn}
                    onChange={(e) => setCtaButton({ ...ctaButton, labelEn: e.target.value })}
                    className="h-9 text-xs font-semibold"
                    placeholder="Book Appointment"
                  />
                </div>

                <div className="space-y-1.5">
                  <Label className="text-xs font-semibold">Button Label (हिंदी)</Label>
                  <Input
                    value={ctaButton.labelHi}
                    onChange={(e) => setCtaButton({ ...ctaButton, labelHi: e.target.value })}
                    className="h-9 text-xs font-semibold font-hindi"
                    placeholder="अपॉइंटमेंट बुक करें"
                  />
                </div>

                <div className="space-y-1.5">
                  <Label className="text-xs font-semibold">Target Route (Href)</Label>
                  <Input
                    value={ctaButton.href}
                    onChange={(e) => setCtaButton({ ...ctaButton, href: e.target.value })}
                    className="h-9 text-xs font-mono"
                    placeholder="/book-appointment"
                  />
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* TAB 3: FOOTER & LOCATIONS */}
        <TabsContent value="footer" className="space-y-6">
          {/* About & Copyright */}
          <Card className="rounded-xl border-border shadow-xs bg-card">
            <CardHeader className="pb-4">
              <CardTitle className="text-base font-semibold text-slate-900 dark:text-slate-100">
                Footer Intro &amp; Copyright Notice
              </CardTitle>
              <CardDescription className="text-xs">
                Hospital mission summary and copyright statements rendered across all page footers.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <Label className="text-xs font-semibold">About Synergy (English)</Label>
                  <Textarea
                    rows={3}
                    value={footer.aboutEn}
                    onChange={(e) => setFooter({ ...footer, aboutEn: e.target.value })}
                    className="text-xs resize-none"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label className="text-xs font-semibold">About Synergy (हिंदी)</Label>
                  <Textarea
                    rows={3}
                    value={footer.aboutHi}
                    onChange={(e) => setFooter({ ...footer, aboutHi: e.target.value })}
                    className="text-xs resize-none font-hindi"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                <div className="space-y-1.5">
                  <Label className="text-xs font-semibold">Copyright Line (English)</Label>
                  <Input
                    value={footer.copyrightEn}
                    onChange={(e) => setFooter({ ...footer, copyrightEn: e.target.value })}
                    className="h-9 text-xs"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label className="text-xs font-semibold">Copyright Line (हिंदी)</Label>
                  <Input
                    value={footer.copyrightHi}
                    onChange={(e) => setFooter({ ...footer, copyrightHi: e.target.value })}
                    className="h-9 text-xs font-hindi"
                  />
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Social Links */}
          <Card className="rounded-xl border-border shadow-xs bg-card">
            <CardHeader className="pb-4">
              <CardTitle className="text-base font-semibold text-slate-900 dark:text-slate-100">
                Official Social Media Channels
              </CardTitle>
            </CardHeader>
            <CardContent className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label className="text-xs font-semibold">Facebook URL</Label>
                <Input
                  value={footer.socialLinks.facebook}
                  onChange={(e) =>
                    setFooter({
                      ...footer,
                      socialLinks: { ...footer.socialLinks, facebook: e.target.value },
                    })
                  }
                  className="h-9 text-xs"
                />
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs font-semibold">Instagram URL</Label>
                <Input
                  value={footer.socialLinks.instagram}
                  onChange={(e) =>
                    setFooter({
                      ...footer,
                      socialLinks: { ...footer.socialLinks, instagram: e.target.value },
                    })
                  }
                  className="h-9 text-xs"
                />
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs font-semibold">YouTube URL</Label>
                <Input
                  value={footer.socialLinks.youtube}
                  onChange={(e) =>
                    setFooter({
                      ...footer,
                      socialLinks: { ...footer.socialLinks, youtube: e.target.value },
                    })
                  }
                  className="h-9 text-xs"
                />
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs font-semibold">LinkedIn URL</Label>
                <Input
                  value={footer.socialLinks.linkedin}
                  onChange={(e) =>
                    setFooter({
                      ...footer,
                      socialLinks: { ...footer.socialLinks, linkedin: e.target.value },
                    })
                  }
                  className="h-9 text-xs"
                />
              </div>
            </CardContent>
          </Card>

          {/* Hospital Center Locations & Embed Maps */}
          <div className="space-y-4">
            <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              Hospital Center Campuses &amp; Maps ({footer.locations.length} Locations)
            </h3>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              {footer.locations.map((loc: any, lIdx: number) => (
                <Card
                  key={loc.titleEn + lIdx}
                  className="rounded-xl border-border shadow-xs bg-card"
                >
                  <CardHeader className="p-4 pb-2">
                    <CardTitle className="text-xs font-bold text-slate-800 dark:text-slate-200">
                      Location #{lIdx + 1}
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="p-4 pt-1 space-y-3">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      <div className="space-y-1">
                        <Label className="text-[11px] font-medium">Campus Title (En)</Label>
                        <Input
                          value={loc.titleEn}
                          onChange={(e) => {
                            const updated = [...footer.locations];
                            updated[lIdx].titleEn = e.target.value;
                            setFooter({ ...footer, locations: updated });
                          }}
                          className="h-8 text-xs font-semibold"
                        />
                      </div>
                      <div className="space-y-1">
                        <Label className="text-[11px] font-medium">Campus Title (Hi)</Label>
                        <Input
                          value={loc.titleHi}
                          onChange={(e) => {
                            const updated = [...footer.locations];
                            updated[lIdx].titleHi = e.target.value;
                            setFooter({ ...footer, locations: updated });
                          }}
                          className="h-8 text-xs font-semibold font-hindi"
                        />
                      </div>
                    </div>

                    <div className="space-y-1">
                      <Label className="text-[11px] font-medium">Address (English)</Label>
                      <Input
                        value={loc.addressEn}
                        onChange={(e) => {
                          const updated = [...footer.locations];
                          updated[lIdx].addressEn = e.target.value;
                          setFooter({ ...footer, locations: updated });
                        }}
                        className="h-8 text-xs"
                      />
                    </div>

                    <div className="space-y-1">
                      <Label className="text-[11px] font-medium">Address (हिंदी)</Label>
                      <Input
                        value={loc.addressHi}
                        onChange={(e) => {
                          const updated = [...footer.locations];
                          updated[lIdx].addressHi = e.target.value;
                          setFooter({ ...footer, locations: updated });
                        }}
                        className="h-8 text-xs font-hindi"
                      />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      <div className="space-y-1">
                        <Label className="text-[11px] font-medium">Phone</Label>
                        <Input
                          value={loc.phone}
                          onChange={(e) => {
                            const updated = [...footer.locations];
                            updated[lIdx].phone = e.target.value;
                            setFooter({ ...footer, locations: updated });
                          }}
                          className="h-8 text-xs"
                        />
                      </div>
                      <div className="space-y-1">
                        <Label className="text-[11px] font-medium">Email</Label>
                        <Input
                          value={loc.email}
                          onChange={(e) => {
                            const updated = [...footer.locations];
                            updated[lIdx].email = e.target.value;
                            setFooter({ ...footer, locations: updated });
                          }}
                          className="h-8 text-xs"
                        />
                      </div>
                    </div>

                    <div className="space-y-1">
                      <Label className="text-[11px] font-medium">Google Map Embed URL</Label>
                      <Input
                        value={loc.mapURL}
                        onChange={(e) => {
                          const updated = [...footer.locations];
                          updated[lIdx].mapURL = e.target.value;
                          setFooter({ ...footer, locations: updated });
                        }}
                        className="h-8 text-xs font-mono text-slate-500"
                      />
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </TabsContent>
      </Tabs>

      <ConfirmDialog
        open={showPrompt}
        onOpenChange={(open) => !open && handleCancel()}
        title="Discard Unsaved Changes?"
        description={message}
        confirmText="Discard Changes"
        variant="destructive"
        onConfirm={handleProceed}
      />
    </div>
  );
}
