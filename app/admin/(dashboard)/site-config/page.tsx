"use client";

import { useState, useEffect, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import { useUnsavedChanges } from "@shared/hooks/use-unsaved-changes";
import { ConfirmDialog } from "@shared/components/admin/confirm-dialog";
import {
  PhoneCall,
  MapPin,
  Globe,
  Bell,
  Scale,
  Save,
  RotateCcw,
  ExternalLink,
  Loader2,
  AlertCircle,
  CheckCircle2,
  Ambulance,
  Building2,
  Share2,
  MessageSquare,
  Mail,
  ShieldCheck,
  Radio,
} from "lucide-react";

const DRAFT_KEY = "admin_site_config_draft_v1";

export default function SiteConfigAdminPage() {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [activeTab, setActiveTab] = useState("phones");
  const [hasDraft, setHasDraft] = useState(false);
  const initialDataRef = useRef<string>("");

  const [formData, setFormData] = useState<any>({
    hospitalNameEn: "Synergy Superspeciality Hospital & Cancer Institute",
    hospitalNameHi: "सिनर्जी सुपर स्पेशलिटी अस्पताल और कैंसर संस्थान",
    email: "synergycancer1@gmail.com",
    phoneNumbers: {
      primary: "+917234006595",
      primaryFormatted: "+91 7234006595",
      secondary: "+917234006597",
      secondaryFormatted: "+91 7234006597",
      emergency: "18005706595",
      emergencyFormatted: "1800-570-6595",
      ambulance: "+917234006597",
      ambulanceFormatted: "+91-7234006597",
      admissionDesk: "+917234001617",
      admissionDeskFormatted: "+91 7234001610",
    },
    whatsapp: {
      number: "917234006595",
      url: "https://wa.me/917234006595",
    },
    socialUrls: {
      instagram: "https://www.instagram.com/synergycancergkp/",
      youtube: "https://www.youtube.com/@Synergycancer1",
      facebook: "https://www.facebook.com/synergysuperspecialityhospital",
      googleMaps: "https://maps.app.goo.gl/MXM5snovbSDPidJy5",
    },
    locations: [
      {
        id: "main-hospital",
        labelEn: "Synergy Superspeciality Hospital & Cancer Institute",
        labelHi: "सिनर्जी सुपर स्पेशलिटी अस्पताल और कैंसर संस्थान",
        tagEn: "OPD · IPD · Surgery",
        tagHi: "ओपीडी · आईपीडी · सर्जरी",
        addressEn: "Chhatrasangh Chauraha, Gorakhpur, 273001",
        addressHi: "छात्रसंघ चौराहा, गोरखपुर, 273001",
        mapURL:
          "https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d4606.804128672125!2d83.37676587624873!3d26.745450367257032!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x399145b0d013cef1%3A0xc7d8e7bab401f8fe!2sSynergy%20Superspeciality%20Hospital%20and%20Cancer%20Institute!5e1!3m2!1sen!2sin!4v1785839951905!5m2!1sen!2sin",
        directMapURL:
          "https://www.google.com/maps/place/Synergy+Superspeciality+Hospital+and+Cancer+Institute/@26.7450524,83.3793673,17.1z/data=!4m15!1m8!3m7!1s0x399145b0d013cef1:0xc7d8e7bab401f8fe!2sSynergy+Superspeciality+Hospital+and+Cancer+Institute!8m2!3d26.7452875!4d83.3791698!10e5!16s%2Fg%2F11qg18_33b!3m5!1s0x399145b0d013cef1:0xc7d8e7bab401f8fe!8m2!3d26.7452875!4d83.3791698!16s%2Fg%2F11qg18_33b?entry=ttu&g_ep=EgoyMDI1MDQyOC4wIKXMDSoJLDEwMjExNDUzSAFQAw%3D%3D",
      },
      {
        id: "cancer-care",
        labelEn: "Synergy Cancer Care - Radiation Center & Day Care",
        labelHi: "सिनर्जी कैंसर केयर - रेडिएशन सेंटर एवं डे केयर",
        tagEn: "GNFT Tower · 1st Floor",
        tagHi: "जीएनएफटी टॉवर · पहली मंजिल",
        addressEn: "Khajanchi Chauraha, Gorakhpur, 273001",
        addressHi: "खजांची चौराहा, गोरखपुर, 273001",
        mapURL:
          "https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d4604.753588999132!2d83.38487609678955!3d26.796013099999996!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x399145006280f7e9%3A0xae494a8b47b69ad3!2sSynergy%20Cancer%20Care!5e1!3m2!1sen!2sin!4v1785840069439!5m2!1sen!2sin",
        directMapURL: "https://maps.app.goo.gl/MXM5snovbSDPidJy5",
      },
    ],
    announcementBar: {
      enabled: false,
      badgeEn: "Urgent Update",
      badgeHi: "महत्वपूर्ण सूचना",
      textEn: "24x7 Cancer Emergency and Advanced Trauma Centre Operational in Gorakhpur.",
      textHi: "24x7 कैंसर इमरजेंसी और उन्नत ट्रॉमा केंद्र गोरखपुर में पूरी तरह सक्रिय है।",
      link: "/contact",
    },
    footerCopyrightEn:
      "Synergy Super Speciality Hospital & Cancer Institute © 2026 All Rights Reserved",
    footerCopyrightHi:
      "सिनर्जी सुपर स्पेशलिटी अस्पताल एवं कैंसर संस्थान © 2026 सर्वाधिकार सुरक्षित",
  });

  const fetchConfig = async () => {
    try {
      setLoading(true);
      const res = await fetch("/api/admin/site-config");
      const data = await res.json();
      if (data.success && data.config) {
        setFormData(data.config);
        initialDataRef.current = JSON.stringify(data.config);
      } else {
        initialDataRef.current = JSON.stringify(formData);
      }
    } catch {
      toast.error("Failed to load site configuration");
    } finally {
      setLoading(false);
    }
  };

  const isDirty = !loading && initialDataRef.current !== "" && JSON.stringify(formData) !== initialDataRef.current;

  const { confirmLeave, showPrompt, handleProceed, handleCancel, message } = useUnsavedChanges({
    isDirty,
    message: "You have unsaved changes in Global Site Configuration. Leaving or reloading will discard them.",
  });

  useEffect(() => {
    fetchConfig();
    try {
      if (localStorage.getItem(DRAFT_KEY)) {
        setHasDraft(true);
      }
    } catch {
      // Ignored
    }
  }, []);

  const handleSaveDraft = () => {
    try {
      localStorage.setItem(DRAFT_KEY, JSON.stringify(formData));
      setHasDraft(true);
      toast.success("Configuration draft saved locally in browser");
    } catch {
      toast.error("Failed to save draft");
    }
  };

  const handleRestoreDraft = () => {
    try {
      const saved = localStorage.getItem(DRAFT_KEY);
      if (saved) {
        setFormData(JSON.parse(saved));
        toast.info("Draft restored into editor");
      }
    } catch {
      toast.error("Could not parse draft");
    }
  };

  const handleDiscardDraft = () => {
    localStorage.removeItem(DRAFT_KEY);
    setHasDraft(false);
    if (initialDataRef.current) {
      try {
        setFormData(JSON.parse(initialDataRef.current));
      } catch {
        // Ignored
      }
    }
    toast.info("Draft removed and form reset");
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setSaving(true);
      const res = await fetch("/api/admin/site-config", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Save failed");

      toast.success("Site configuration updated & synchronized to all pages!");
      initialDataRef.current = JSON.stringify(formData);
      localStorage.removeItem(DRAFT_KEY);
      setHasDraft(false);
    } catch (err: any) {
      toast.error(err.message || "Something went wrong while saving");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center p-24 text-muted-foreground">
        <Loader2 className="w-6 h-6 animate-spin mr-2" />
        Loading global site configuration...
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6 max-w-6xl mx-auto pb-16">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-border/50 pb-5">
        <div>
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-primary/10 text-primary border border-primary/20">
              <PhoneCall className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-2xl font-bold tracking-tight">Global Site Configuration</h1>
              <p className="text-sm text-muted-foreground">
                Manage Emergency Helplines, Ambulance Hotline, Campus Locations, Social Links & Announcement Banner
              </p>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {isDirty && (
            <Badge
              variant="outline"
              className="bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/30 text-xs flex items-center gap-1.5 py-1 px-2.5"
            >
              <span className="size-1.5 rounded-full bg-amber-500 animate-pulse" />
              Unsaved changes
            </Badge>
          )}

          <Button variant="outline" size="sm" asChild>
            <a href="/contact" target="_blank" rel="noreferrer" className="flex items-center gap-1.5">
              <ExternalLink className="w-4 h-4" />
              <span>Preview Contact Page</span>
            </a>
          </Button>

          <Button
            type="button"
            variant="secondary"
            size="sm"
            onClick={handleSaveDraft}
            className="flex items-center gap-1.5"
          >
            <Save className="w-4 h-4" />
            <span>Save Draft</span>
          </Button>

          <Button
            type="submit"
            size="sm"
            disabled={saving}
            className="flex items-center gap-1.5 bg-primary text-primary-foreground font-semibold px-4"
          >
            {saving ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Syncing Site...</span>
              </>
            ) : (
              <>
                <CheckCircle2 className="w-4 h-4" />
                <span>Save & Sync to Live Site</span>
              </>
            )}
          </Button>
        </div>
      </div>

      {/* Draft Recovery Alert */}
      {hasDraft && (
        <div className="bg-amber-500/10 border border-amber-500/30 text-amber-900 dark:text-amber-200 px-4 py-3 rounded-lg flex items-center justify-between text-sm shadow-sm">
          <div className="flex items-center gap-2">
            <AlertCircle className="w-5 h-5 text-amber-600 dark:text-amber-400 shrink-0" />
            <span>You have an unsaved draft from a previous session. Would you like to restore it?</span>
          </div>
          <div className="flex items-center gap-2">
            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={handleRestoreDraft}
              className="h-8 border-amber-500/40 hover:bg-amber-500/20"
            >
              <RotateCcw className="w-3.5 h-3.5 mr-1" />
              Restore Draft
            </Button>
            <Button
              type="button"
              size="sm"
              variant="ghost"
              onClick={handleDiscardDraft}
              className="h-8 text-muted-foreground hover:text-foreground"
            >
              Discard
            </Button>
          </div>
        </div>
      )}

      {/* Overview Stat Badges */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <Card className="bg-red-500/5 border-red-500/20">
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <p className="text-xs font-medium text-red-600 dark:text-red-400">24x7 Emergency Line</p>
              <h3 className="text-lg font-bold font-mono mt-0.5">{formData.phoneNumbers?.emergencyFormatted}</h3>
            </div>
            <div className="p-2 rounded-lg bg-red-500/10 text-red-600 dark:text-red-400">
              <PhoneCall className="w-4 h-4" />
            </div>
          </CardContent>
        </Card>

        <Card className="bg-amber-500/5 border-amber-500/20">
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <p className="text-xs font-medium text-amber-600 dark:text-amber-400">Ambulance Hotline</p>
              <h3 className="text-lg font-bold font-mono mt-0.5">{formData.phoneNumbers?.ambulanceFormatted}</h3>
            </div>
            <div className="p-2 rounded-lg bg-amber-500/10 text-amber-600 dark:text-amber-400">
              <Ambulance className="w-4 h-4" />
            </div>
          </CardContent>
        </Card>

        <Card className="bg-blue-500/5 border-blue-500/20">
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <p className="text-xs font-medium text-blue-600 dark:text-blue-400">Main OPD Reception</p>
              <h3 className="text-lg font-bold font-mono mt-0.5">{formData.phoneNumbers?.primaryFormatted}</h3>
            </div>
            <div className="p-2 rounded-lg bg-blue-500/10 text-blue-600 dark:text-blue-400">
              <Building2 className="w-4 h-4" />
            </div>
          </CardContent>
        </Card>

        <Card className="bg-emerald-500/5 border-emerald-500/20">
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <p className="text-xs font-medium text-emerald-600 dark:text-emerald-400">Top Announcement</p>
              <div className="mt-1 flex items-center gap-1.5">
                <span
                  className={`size-2 rounded-full ${
                    formData.announcementBar?.enabled ? "bg-emerald-500 animate-pulse" : "bg-muted-foreground/40"
                  }`}
                />
                <span className="text-xs font-semibold">
                  {formData.announcementBar?.enabled ? "Active on Website" : "Disabled"}
                </span>
              </div>
            </div>
            <div className="p-2 rounded-lg bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
              <Radio className="w-4 h-4" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="bg-muted/60 p-1">
          <TabsTrigger value="phones" className="flex items-center gap-1.5">
            <PhoneCall className="w-4 h-4" />
            <span>Emergency & Phone Numbers</span>
          </TabsTrigger>
          <TabsTrigger value="locations" className="flex items-center gap-1.5">
            <MapPin className="w-4 h-4" />
            <span>Hospital Campuses & Maps</span>
          </TabsTrigger>
          <TabsTrigger value="social" className="flex items-center gap-1.5">
            <Share2 className="w-4 h-4" />
            <span>Social & Official Email</span>
          </TabsTrigger>
          <TabsTrigger value="announcement" className="flex items-center gap-1.5">
            <Bell className="w-4 h-4" />
            <span>Announcement Alert Bar</span>
          </TabsTrigger>
          <TabsTrigger value="legal" className="flex items-center gap-1.5">
            <Scale className="w-4 h-4" />
            <span>Footer & Legal Info</span>
          </TabsTrigger>
        </TabsList>

        {/* ========================================================================= */}
        {/* TAB 1: PHONE NUMBERS & EMERGENCY */}
        {/* ========================================================================= */}
        <TabsContent value="phones" className="mt-4 space-y-5">
          <Card>
            <CardHeader>
              <CardTitle className="text-base flex items-center gap-2">
                <PhoneCall className="w-4 h-4 text-red-500" />
                24x7 Critical Care & Emergency Hotlines
              </CardTitle>
              <CardDescription className="text-xs">
                These numbers power the top Navbar banner, floating emergency call buttons, and ambulance dispatch.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label className="text-xs font-semibold text-red-600 dark:text-red-400">
                    Emergency Toll-Free / Hotline (Raw Tel Link) *
                  </Label>
                  <Input
                    placeholder="18005706595"
                    value={formData.phoneNumbers?.emergency}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        phoneNumbers: { ...formData.phoneNumbers, emergency: e.target.value },
                      })
                    }
                    className="h-9 mt-1 text-xs font-mono font-bold"
                    required
                  />
                  <p className="text-[11px] text-muted-foreground mt-1">Used in tel: links (numbers only without spaces)</p>
                </div>

                <div>
                  <Label className="text-xs font-semibold text-red-600 dark:text-red-400">
                    Emergency Display Text (Formatted) *
                  </Label>
                  <Input
                    placeholder="1800-570-6595"
                    value={formData.phoneNumbers?.emergencyFormatted}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        phoneNumbers: { ...formData.phoneNumbers, emergencyFormatted: e.target.value },
                      })
                    }
                    className="h-9 mt-1 text-xs font-mono font-bold"
                    required
                  />
                  <p className="text-[11px] text-muted-foreground mt-1">Shown visually on navbar and emergency cards</p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-3 border-t">
                <div>
                  <Label className="text-xs font-semibold text-amber-600 dark:text-amber-400">
                    Ambulance Hotline (Raw Tel Link) *
                  </Label>
                  <Input
                    placeholder="+917234006597"
                    value={formData.phoneNumbers?.ambulance}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        phoneNumbers: { ...formData.phoneNumbers, ambulance: e.target.value },
                      })
                    }
                    className="h-9 mt-1 text-xs font-mono"
                    required
                  />
                </div>

                <div>
                  <Label className="text-xs font-semibold text-amber-600 dark:text-amber-400">
                    Ambulance Display Text (Formatted) *
                  </Label>
                  <Input
                    placeholder="+91-7234006597"
                    value={formData.phoneNumbers?.ambulanceFormatted}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        phoneNumbers: { ...formData.phoneNumbers, ambulanceFormatted: e.target.value },
                      })
                    }
                    className="h-9 mt-1 text-xs font-mono"
                    required
                  />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-base flex items-center gap-2">
                <Building2 className="w-4 h-4 text-blue-500" />
                Hospital Reception, OPD Desks & WhatsApp
              </CardTitle>
              <CardDescription className="text-xs">
                General patient enquiry lines and direct chat links.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label className="text-xs font-medium">Primary OPD / Appointments (Raw)</Label>
                  <Input
                    placeholder="+917234006595"
                    value={formData.phoneNumbers?.primary}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        phoneNumbers: { ...formData.phoneNumbers, primary: e.target.value },
                      })
                    }
                    className="h-9 mt-1 text-xs font-mono"
                  />
                </div>

                <div>
                  <Label className="text-xs font-medium">Primary OPD / Appointments (Formatted)</Label>
                  <Input
                    placeholder="+91 7234006595"
                    value={formData.phoneNumbers?.primaryFormatted}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        phoneNumbers: { ...formData.phoneNumbers, primaryFormatted: e.target.value },
                      })
                    }
                    className="h-9 mt-1 text-xs font-mono"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-3 border-t">
                <div>
                  <Label className="text-xs font-medium">Secondary Support Phone (Raw)</Label>
                  <Input
                    placeholder="+917234006597"
                    value={formData.phoneNumbers?.secondary}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        phoneNumbers: { ...formData.phoneNumbers, secondary: e.target.value },
                      })
                    }
                    className="h-9 mt-1 text-xs font-mono"
                  />
                </div>

                <div>
                  <Label className="text-xs font-medium">Secondary Support Phone (Formatted)</Label>
                  <Input
                    placeholder="+91 7234006597"
                    value={formData.phoneNumbers?.secondaryFormatted}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        phoneNumbers: { ...formData.phoneNumbers, secondaryFormatted: e.target.value },
                      })
                    }
                    className="h-9 mt-1 text-xs font-mono"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-3 border-t">
                <div>
                  <Label className="text-xs font-medium">Admission Desk Hotline (Raw)</Label>
                  <Input
                    placeholder="+917234001617"
                    value={formData.phoneNumbers?.admissionDesk}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        phoneNumbers: { ...formData.phoneNumbers, admissionDesk: e.target.value },
                      })
                    }
                    className="h-9 mt-1 text-xs font-mono"
                  />
                </div>

                <div>
                  <Label className="text-xs font-medium">Admission Desk Hotline (Formatted)</Label>
                  <Input
                    placeholder="+91 7234001610"
                    value={formData.phoneNumbers?.admissionDeskFormatted}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        phoneNumbers: { ...formData.phoneNumbers, admissionDeskFormatted: e.target.value },
                      })
                    }
                    className="h-9 mt-1 text-xs font-mono"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-3 border-t">
                <div>
                  <Label className="text-xs font-medium text-emerald-600 dark:text-emerald-400">
                    WhatsApp Mobile Number
                  </Label>
                  <Input
                    placeholder="917234006595"
                    value={formData.whatsapp?.number}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        whatsapp: { ...formData.whatsapp, number: e.target.value },
                      })
                    }
                    className="h-9 mt-1 text-xs font-mono"
                  />
                </div>

                <div>
                  <Label className="text-xs font-medium text-emerald-600 dark:text-emerald-400">
                    WhatsApp Chat URL Link
                  </Label>
                  <Input
                    placeholder="https://wa.me/917234006595"
                    value={formData.whatsapp?.url}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        whatsapp: { ...formData.whatsapp, url: e.target.value },
                      })
                    }
                    className="h-9 mt-1 text-xs font-mono"
                  />
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* ========================================================================= */}
        {/* TAB 2: HOSPITAL CAMPUSES & MAPS */}
        {/* ========================================================================= */}
        <TabsContent value="locations" className="mt-4 space-y-6">
          {(formData.locations || []).map((loc: any, index: number) => (
            <Card key={loc.id || index} className="overflow-hidden">
              <CardHeader className="bg-muted/30 border-b pb-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <MapPin className="w-4 h-4 text-primary" />
                    <CardTitle className="text-sm font-bold">
                      Campus #{index + 1}: {loc.labelEn}
                    </CardTitle>
                  </div>
                  <Badge variant="outline" className="text-xs font-mono">
                    ID: {loc.id}
                  </Badge>
                </div>
              </CardHeader>

              <CardContent className="p-5 space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label className="text-xs font-medium">Campus Label (English)</Label>
                    <Input
                      value={loc.labelEn}
                      onChange={(e) => {
                        const next = [...formData.locations];
                        next[index].labelEn = e.target.value;
                        setFormData({ ...formData, locations: next });
                      }}
                      className="h-9 mt-1 text-xs"
                    />
                  </div>

                  <div>
                    <Label className="text-xs font-medium">परिसर नाम (हिन्दी)</Label>
                    <Input
                      value={loc.labelHi}
                      onChange={(e) => {
                        const next = [...formData.locations];
                        next[index].labelHi = e.target.value;
                        setFormData({ ...formData, locations: next });
                      }}
                      className="h-9 mt-1 text-xs font-hindi"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label className="text-xs font-medium">Department Sub-tag (English)</Label>
                    <Input
                      placeholder="e.g. OPD · IPD · Surgery"
                      value={loc.tagEn}
                      onChange={(e) => {
                        const next = [...formData.locations];
                        next[index].tagEn = e.target.value;
                        setFormData({ ...formData, locations: next });
                      }}
                      className="h-9 mt-1 text-xs"
                    />
                  </div>

                  <div>
                    <Label className="text-xs font-medium">विभाग उप-टैग (हिन्दी)</Label>
                    <Input
                      placeholder="उदा. ओपीडी · आईपीडी · सर्जरी"
                      value={loc.tagHi}
                      onChange={(e) => {
                        const next = [...formData.locations];
                        next[index].tagHi = e.target.value;
                        setFormData({ ...formData, locations: next });
                      }}
                      className="h-9 mt-1 text-xs font-hindi"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label className="text-xs font-medium">Street Address (English)</Label>
                    <Textarea
                      rows={2}
                      value={loc.addressEn}
                      onChange={(e) => {
                        const next = [...formData.locations];
                        next[index].addressEn = e.target.value;
                        setFormData({ ...formData, locations: next });
                      }}
                      className="mt-1 text-xs"
                    />
                  </div>

                  <div>
                    <Label className="text-xs font-medium">पता (हिन्दी)</Label>
                    <Textarea
                      rows={2}
                      value={loc.addressHi}
                      onChange={(e) => {
                        const next = [...formData.locations];
                        next[index].addressHi = e.target.value;
                        setFormData({ ...formData, locations: next });
                      }}
                      className="mt-1 text-xs font-hindi"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2 border-t">
                  <div>
                    <Label className="text-xs font-medium">Google Maps Directions URL</Label>
                    <Input
                      value={loc.directMapURL}
                      onChange={(e) => {
                        const next = [...formData.locations];
                        next[index].directMapURL = e.target.value;
                        setFormData({ ...formData, locations: next });
                      }}
                      className="h-9 mt-1 text-xs font-mono"
                    />
                    <p className="text-[11px] text-muted-foreground mt-1">Direct link opening in Google Maps app</p>
                  </div>

                  <div>
                    <Label className="text-xs font-medium">Google Maps Embed iframe URL</Label>
                    <Input
                      value={loc.mapURL}
                      onChange={(e) => {
                        const next = [...formData.locations];
                        next[index].mapURL = e.target.value;
                        setFormData({ ...formData, locations: next });
                      }}
                      className="h-9 mt-1 text-xs font-mono"
                    />
                    <p className="text-[11px] text-muted-foreground mt-1">Embedded iframe link on Contact page</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </TabsContent>

        {/* ========================================================================= */}
        {/* TAB 3: SOCIAL HANDLES & OFFICIAL EMAIL */}
        {/* ========================================================================= */}
        <TabsContent value="social" className="mt-4 space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-base flex items-center gap-2">
                <Share2 className="w-4 h-4 text-primary" />
                Hospital Official Handles & Email
              </CardTitle>
              <CardDescription className="text-xs">
                Links used in footer icons, header icons, and contact channels.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label className="text-xs font-medium">Official Hospital Email Address *</Label>
                  <Input
                    type="email"
                    placeholder="synergycancer1@gmail.com"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    className="h-9 mt-1 text-xs"
                    required
                  />
                </div>

                <div>
                  <Label className="text-xs font-medium">Google Maps Place Profile URL</Label>
                  <Input
                    placeholder="https://maps.app.goo.gl/..."
                    value={formData.socialUrls?.googleMaps}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        socialUrls: { ...formData.socialUrls, googleMaps: e.target.value },
                      })
                    }
                    className="h-9 mt-1 text-xs font-mono"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-3 border-t">
                <div>
                  <Label className="text-xs font-medium text-pink-600 dark:text-pink-400">
                    Instagram Profile URL
                  </Label>
                  <Input
                    placeholder="https://www.instagram.com/synergycancergkp/"
                    value={formData.socialUrls?.instagram}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        socialUrls: { ...formData.socialUrls, instagram: e.target.value },
                      })
                    }
                    className="h-9 mt-1 text-xs font-mono"
                  />
                </div>

                <div>
                  <Label className="text-xs font-medium text-red-600 dark:text-red-400">
                    YouTube Channel URL
                  </Label>
                  <Input
                    placeholder="https://www.youtube.com/@Synergycancer1"
                    value={formData.socialUrls?.youtube}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        socialUrls: { ...formData.socialUrls, youtube: e.target.value },
                      })
                    }
                    className="h-9 mt-1 text-xs font-mono"
                  />
                </div>

                <div>
                  <Label className="text-xs font-medium text-blue-600 dark:text-blue-400">
                    Facebook Page URL
                  </Label>
                  <Input
                    placeholder="https://www.facebook.com/synergysuperspecialityhospital"
                    value={formData.socialUrls?.facebook}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        socialUrls: { ...formData.socialUrls, facebook: e.target.value },
                      })
                    }
                    className="h-9 mt-1 text-xs font-mono"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-3 border-t">
                <div>
                  <Label className="text-xs font-medium">Official Hospital Brand Name (English)</Label>
                  <Input
                    value={formData.hospitalNameEn}
                    onChange={(e) => setFormData({ ...formData, hospitalNameEn: e.target.value })}
                    className="h-9 mt-1 text-xs"
                  />
                </div>

                <div>
                  <Label className="text-xs font-medium">अस्पताल का नाम (हिन्दी)</Label>
                  <Input
                    value={formData.hospitalNameHi}
                    onChange={(e) => setFormData({ ...formData, hospitalNameHi: e.target.value })}
                    className="h-9 mt-1 text-xs font-hindi"
                  />
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* ========================================================================= */}
        {/* TAB 4: ANNOUNCEMENT ALERT BAR */}
        {/* ========================================================================= */}
        <TabsContent value="announcement" className="mt-4 space-y-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardTitle className="text-base flex items-center gap-2">
                  <Bell className="w-4 h-4 text-amber-500" />
                  Top Urgent Announcement Ticker
                </CardTitle>
                <CardDescription className="text-xs mt-1">
                  Displays an alert bar above the main navbar across all website pages.
                </CardDescription>
              </div>

              <div className="flex items-center gap-2">
                <Label htmlFor="ann-toggle" className="text-xs font-semibold cursor-pointer">
                  {formData.announcementBar?.enabled ? "Banner Enabled" : "Banner Disabled"}
                </Label>
                <Switch
                  id="ann-toggle"
                  checked={formData.announcementBar?.enabled}
                  onCheckedChange={(checked) =>
                    setFormData({
                      ...formData,
                      announcementBar: { ...formData.announcementBar, enabled: checked },
                    })
                  }
                />
              </div>
            </CardHeader>

            <CardContent className="space-y-4">
              {/* Live Preview */}
              {formData.announcementBar?.enabled && (
                <div className="bg-primary text-primary-foreground py-2 px-4 rounded-lg flex items-center justify-between text-xs shadow-sm">
                  <div className="flex items-center gap-2">
                    <Badge variant="secondary" className="bg-white/20 text-white text-[10px] uppercase font-bold">
                      {formData.announcementBar?.badgeEn || "Notice"}
                    </Badge>
                    <span className="font-medium">{formData.announcementBar?.textEn}</span>
                  </div>
                  {formData.announcementBar?.link && (
                    <span className="underline text-[11px] font-semibold cursor-pointer">Learn More →</span>
                  )}
                </div>
              )}

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label className="text-xs font-medium">Badge Label (English)</Label>
                  <Input
                    placeholder="e.g. Urgent Update"
                    value={formData.announcementBar?.badgeEn}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        announcementBar: { ...formData.announcementBar, badgeEn: e.target.value },
                      })
                    }
                    className="h-9 mt-1 text-xs"
                  />
                </div>

                <div>
                  <Label className="text-xs font-medium">बैज लेबल (हिन्दी)</Label>
                  <Input
                    placeholder="उदा. महत्वपूर्ण सूचना"
                    value={formData.announcementBar?.badgeHi}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        announcementBar: { ...formData.announcementBar, badgeHi: e.target.value },
                      })
                    }
                    className="h-9 mt-1 text-xs font-hindi"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label className="text-xs font-medium">Announcement Message (English)</Label>
                  <Textarea
                    rows={2}
                    placeholder="24x7 Cancer Emergency and Advanced Trauma Centre Operational..."
                    value={formData.announcementBar?.textEn}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        announcementBar: { ...formData.announcementBar, textEn: e.target.value },
                      })
                    }
                    className="mt-1 text-xs"
                  />
                </div>

                <div>
                  <Label className="text-xs font-medium">संदेश विवरण (हिन्दी)</Label>
                  <Textarea
                    rows={2}
                    placeholder="24x7 कैंसर इमरजेंसी और उन्नत ट्रॉमा केंद्र गोरखपुर में पूरी तरह सक्रिय है..."
                    value={formData.announcementBar?.textHi}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        announcementBar: { ...formData.announcementBar, textHi: e.target.value },
                      })
                    }
                    className="mt-1 text-xs font-hindi"
                  />
                </div>
              </div>

              <div>
                <Label className="text-xs font-medium">Call to Action Link URL</Label>
                <Input
                  placeholder="/contact or https://..."
                  value={formData.announcementBar?.link}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      announcementBar: { ...formData.announcementBar, link: e.target.value },
                    })
                  }
                  className="h-9 mt-1 text-xs font-mono"
                />
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* ========================================================================= */}
        {/* TAB 5: FOOTER & LEGAL */}
        {/* ========================================================================= */}
        <TabsContent value="legal" className="mt-4 space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-base flex items-center gap-2">
                <Scale className="w-4 h-4 text-primary" />
                Footer Copyright & Legal Attribution
              </CardTitle>
              <CardDescription className="text-xs">
                Bottom footer copyright line visible across all pages.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label className="text-xs font-medium">Copyright Line (English)</Label>
                <Input
                  value={formData.footerCopyrightEn}
                  onChange={(e) => setFormData({ ...formData, footerCopyrightEn: e.target.value })}
                  className="h-9 mt-1 text-xs"
                />
              </div>

              <div>
                <Label className="text-xs font-medium">कॉपीराइट विवरण (हिन्दी)</Label>
                <Input
                  value={formData.footerCopyrightHi}
                  onChange={(e) => setFormData({ ...formData, footerCopyrightHi: e.target.value })}
                  className="h-9 mt-1 text-xs font-hindi"
                />
              </div>
            </CardContent>
          </Card>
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
    </form>
  );
}
