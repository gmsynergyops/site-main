"use client";

import React, { useState } from "react";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import {
  Plus,
  Trash2,
  ArrowUp,
  ArrowDown,
  Copy,
  Sparkles,
  Award,
  HelpCircle,
  Phone,
  ListOrdered,
  Image as ImageIcon,
} from "lucide-react";
import {
  FaPills,
  FaHandHoldingDroplet,
  FaUtensils,
  FaShieldHalved,
  FaTruckMedical,
  FaPersonWalking,
  FaXRay,
} from "react-icons/fa6";
import ImageKitUploader from "@features/media/components/admin/ImageKitUploader";

export const SUPPORT_ICON_OPTIONS = [
  { key: "FaPills", label: "Medicine / Pharmacy Pill", Icon: FaPills },
  { key: "FaHandHoldingDroplet", label: "Blood Bank / Donation", Icon: FaHandHoldingDroplet },
  { key: "FaUtensils", label: "Dietary / Nutrition / Meal", Icon: FaUtensils },
  { key: "FaShieldHalved", label: "Security / Protection", Icon: FaShieldHalved },
  { key: "FaTruckMedical", label: "Ambulance / Emergency Transit", Icon: FaTruckMedical },
  { key: "FaPersonWalking", label: "Physiotherapy / Mobility", Icon: FaPersonWalking },
  { key: "FaXRay", label: "Diagnostic / Radiology", Icon: FaXRay },
];

export interface SupportServiceOfferItem {
  id?: string;
  titleEn: string;
  titleHi: string;
  descriptionEn: string;
  descriptionHi: string;
  iconKey: string;
}

export interface SupportWhyChooseItem {
  badge: string;
  titleEn: string;
  titleHi: string;
  descriptionEn: string;
  descriptionHi: string;
}

export interface SupportFaqItem {
  questionEn: string;
  questionHi: string;
  answerEn: string;
  answerHi: string;
}

export interface SupportCTAButton {
  textEn: string;
  textHi: string;
  variant: "default" | "outline";
  href: string;
}

export interface SupportDepartmentFormState {
  slug: string;
  nameEn: string;
  nameHi: string;
  category: "clinical" | "diagnostic" | "support";
  icon?: string;
  heroImage?: string;
  bannerImage?: string;
  heroTitleEn?: string;
  heroTitleHi?: string;
  heroSubtitleEn?: string;
  heroSubtitleHi?: string;
  shortDescriptionEn?: string;
  shortDescriptionHi?: string;
  order?: number;
  isActive?: boolean;
  isFeatured?: boolean;
  supportServicesList?: SupportServiceOfferItem[];
  supportWhyChooseTitleEn?: string;
  supportWhyChooseTitleHi?: string;
  supportWhyChooseItems?: SupportWhyChooseItem[];
  supportGuidelinesTitleEn?: string;
  supportGuidelinesTitleHi?: string;
  supportGuidelinesTipsEn?: string[];
  supportGuidelinesTipsHi?: string[];
  supportFaqsTitleEn?: string;
  supportFaqsTitleHi?: string;
  supportFaqsItems?: SupportFaqItem[];
  supportCtaTitleEn?: string;
  supportCtaTitleHi?: string;
  supportCtaDescEn?: string;
  supportCtaDescHi?: string;
  supportCtaButtons?: SupportCTAButton[];
}

interface SupportServiceEditorProps<T extends SupportDepartmentFormState = SupportDepartmentFormState> {
  activeTab: string;
  onTabChange: (tab: string) => void;
  formData: T;
  onChange: (updated: T) => void;
  editingDept: Record<string, unknown> | null;
}

export function SupportServiceEditor<T extends SupportDepartmentFormState>({
  activeTab,
  onTabChange,
  formData,
  onChange,
  editingDept,
}: SupportServiceEditorProps<T>) {
  // Local state for adding bullet points quickly
  const [newTipEn, setNewTipEn] = useState("");
  const [newTipHi, setNewTipHi] = useState("");

  // Helper to reorder array
  const moveItem = <T,>(arr: T[], index: number, direction: "up" | "down"): T[] => {
    const targetIdx = direction === "up" ? index - 1 : index + 1;
    if (targetIdx < 0 || targetIdx >= arr.length) return arr;
    const copy = [...arr];
    const temp = copy[index];
    copy[index] = copy[targetIdx];
    copy[targetIdx] = temp;
    return copy;
  };

  // -------------------------------------------------------------
  // TAB 1: Header & Banner
  // -------------------------------------------------------------
  if (activeTab === "support-hero") {
    return (
      <div className="space-y-6">
        <div className="p-3.5 bg-blue-50/70 border border-blue-200/80 rounded-xl text-xs text-blue-900 flex items-start gap-2.5">
          <Sparkles className="size-4 text-blue-600 shrink-0 mt-0.5" />
          <div className="space-y-1">
            <span className="font-semibold block">Support Service Page Configuration</span>
            <span className="text-blue-800/90 leading-relaxed block">
              Support services manage key offerings cards, numbered why-choose badges, preparation tips, and emergency contact buttons matching the official hospital layout.
            </span>
          </div>
        </div>

        {/* Basic Identifiers */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <Label className="text-xs font-semibold">Department Slug (URL Identifier) *</Label>
            <Input
              placeholder="e.g. pharmacy"
              value={formData.slug}
              onChange={(e) => onChange({ ...formData, slug: e.target.value })}
              disabled={!!editingDept}
              className="text-xs h-8 font-mono"
            />
            <span className="text-[10px] text-muted-foreground">Permanent public route: /services/{formData.slug || "slug"}</span>
          </div>

          <div className="space-y-1.5">
            <Label className="text-xs font-semibold">Category *</Label>
            <select
              value={formData.category}
              onChange={(e) => {
                const newCat = e.target.value as "clinical" | "diagnostic" | "support";
                onChange({ ...formData, category: newCat });
                if (newCat !== "support") onTabChange("hero");
              }}
              className="w-full h-8 px-2.5 text-xs rounded-md border border-input bg-background text-foreground font-medium"
            >
              <option value="support">Support &amp; Day Care (Active)</option>
              <option value="clinical">Clinical Super-Speciality</option>
              <option value="diagnostic">Diagnostic Laboratory</option>
            </select>
            <span className="text-[10px] text-muted-foreground">Sets editor form and category filter.</span>
          </div>
        </div>

        {/* Official Names */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <Label className="text-xs font-semibold">Department Official Name (English) *</Label>
            <Input
              placeholder="e.g. Pharmacy Services"
              value={formData.nameEn}
              onChange={(e) => onChange({ ...formData, nameEn: e.target.value })}
              className="text-xs h-8"
            />
          </div>

          <div className="space-y-1.5">
            <Label className="text-xs font-semibold">Department Official Name (Hindi) *</Label>
            <Input
              placeholder="उदा. फार्मेसी सेवाएँ"
              value={formData.nameHi}
              onChange={(e) => onChange({ ...formData, nameHi: e.target.value })}
              className="text-xs h-8 font-hindi"
            />
          </div>
        </div>

        {/* Top Banner Image */}
        <div className="space-y-2 p-4 rounded-xl border border-border bg-card/60">
          <div className="flex items-center justify-between">
            <Label className="text-xs font-semibold flex items-center gap-2">
              <ImageIcon className="size-4 text-primary" /> Top Banner Image URL *
            </Label>
            <span className="text-[10px] text-muted-foreground">Recommended: 1200x500 WebP/PNG banner</span>
          </div>
          <ImageKitUploader
            label="Banner"
            value={formData.bannerImage || formData.heroImage || ""}
            onChange={(val) => {
              const url = typeof val === "string" ? val : (val as any)?.url || "";
              onChange({ ...formData, bannerImage: url, heroImage: url });
            }}
            folder="/hospital-cms/support-services"
            accept="image/*"
            helperText="Upload from device or paste an ImageKit/relative URL — applies to banner + hero."
            compact={true}
          />
        </div>

        {/* Page Main Title & Subheading */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <Label className="text-xs font-semibold">Page Heading / Title (English) *</Label>
            <Input
              placeholder="e.g. Pharmacy Services"
              value={formData.heroTitleEn || formData.nameEn}
              onChange={(e) => onChange({ ...formData, heroTitleEn: e.target.value })}
              className="text-xs h-8"
            />
          </div>

          <div className="space-y-1.5">
            <Label className="text-xs font-semibold">Page Heading / Title (Hindi) *</Label>
            <Input
              placeholder="उदा. फार्मेसी सेवाएँ"
              value={formData.heroTitleHi || formData.nameHi}
              onChange={(e) => onChange({ ...formData, heroTitleHi: e.target.value })}
              className="text-xs h-8 font-hindi"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <Label className="text-xs font-semibold">Subtitle / Description (English)</Label>
            <Textarea
              placeholder="e.g. Quality medications with expert pharmaceutical care"
              value={formData.heroSubtitleEn || formData.shortDescriptionEn}
              onChange={(e) => onChange({ ...formData, heroSubtitleEn: e.target.value, shortDescriptionEn: e.target.value })}
              className="text-xs min-h-[60px]"
            />
          </div>

          <div className="space-y-1.5">
            <Label className="text-xs font-semibold">Subtitle / Description (Hindi)</Label>
            <Textarea
              placeholder="उदा. विशेषज्ञ फार्मास्युटिकल देखभाल के साथ गुणवत्तापूर्ण दवाएं"
              value={formData.heroSubtitleHi || formData.shortDescriptionHi}
              onChange={(e) => onChange({ ...formData, heroSubtitleHi: e.target.value, shortDescriptionHi: e.target.value })}
              className="text-xs min-h-[60px]"
            />
          </div>
        </div>

        {/* Order & Flags */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2 border-t border-border">
          <div className="space-y-1.5">
            <Label className="text-xs font-semibold">Display Order</Label>
            <Input
              type="number"
              value={formData.order ?? 24}
              onChange={(e) => onChange({ ...formData, order: Number(e.target.value) || 0 })}
              className="text-xs h-8 w-24"
            />
          </div>

          <div className="flex items-center gap-2 pt-5">
            <label className="flex items-center gap-2 text-xs font-medium cursor-pointer">
              <input
                type="checkbox"
                checked={formData.isActive}
                onChange={(e) => onChange({ ...formData, isActive: e.target.checked })}
                className="rounded size-4 text-primary"
              />
              Department Active
            </label>
          </div>

          <div className="flex items-center gap-2 pt-5">
            <label className="flex items-center gap-2 text-xs font-medium cursor-pointer">
              <input
                type="checkbox"
                checked={formData.isFeatured}
                onChange={(e) => onChange({ ...formData, isFeatured: e.target.checked })}
                className="rounded size-4 text-primary"
              />
              Featured on Homepage
            </label>
          </div>
        </div>
      </div>
    );
  }

  // -------------------------------------------------------------
  // TAB 2: Key Offerings Cards (Directly below main heading)
  // -------------------------------------------------------------
  if (activeTab === "support-services") {
    const servicesList: SupportServiceOfferItem[] = formData.supportServicesList || [];

    const addService = () => {
      const updated = [
        ...servicesList,
        {
          id: `s-${Date.now().toString().slice(-4)}`,
          titleEn: "",
          titleHi: "",
          descriptionEn: "",
          descriptionHi: "",
          iconKey: "FaPills",
        },
      ];
      onChange({ ...formData, supportServicesList: updated });
    };

    const updateService = (idx: number, patch: Partial<SupportServiceOfferItem>) => {
      const updated = [...servicesList];
      updated[idx] = { ...updated[idx], ...patch };
      onChange({ ...formData, supportServicesList: updated });
    };

    const removeService = (idx: number) => {
      const updated = servicesList.filter((_, i) => i !== idx);
      onChange({ ...formData, supportServicesList: updated });
    };

    return (
      <div className="space-y-5">
        <div className="flex items-center justify-between pb-2 border-b border-border">
          <div>
            <h3 className="text-sm font-semibold text-foreground">Service Offerings Cards ({servicesList.length})</h3>
            <p className="text-xs text-muted-foreground mt-0.5">
              Rendered as light blue cards under the page headline (e.g. Outpatient Pharmacy &amp; Clinical Pharmacy).
            </p>
          </div>
          <Button size="sm" onClick={addService} className="h-8 gap-1.5 text-xs font-semibold">
            <Plus className="size-3.5" /> Add Service Card
          </Button>
        </div>

        {servicesList.length === 0 ? (
          <div className="py-12 text-center rounded-xl border border-dashed border-border bg-muted/20">
            <p className="text-xs text-muted-foreground mb-3">No service cards configured yet.</p>
            <Button size="sm" variant="outline" onClick={addService} className="h-8 text-xs">
              <Plus className="size-3.5 mr-1.5" /> Add First Card
            </Button>
          </div>
        ) : (
          <div className="space-y-4">
            {servicesList.map((svc, idx) => {
              const matchedIcon = SUPPORT_ICON_OPTIONS.find((o) => o.key === svc.iconKey) || SUPPORT_ICON_OPTIONS[0];
              const IconComp = matchedIcon.Icon;

              return (
                <Card key={idx} className="border-border bg-card/60 shadow-xs">
                  <CardContent className="p-4 space-y-3">
                    <div className="flex items-center justify-between border-b border-border/70 pb-2">
                      <div className="flex items-center gap-2">
                        <Badge variant="outline" className="text-[11px] font-semibold bg-blue-50 text-blue-700 border-blue-200">
                          Card #{idx + 1}
                        </Badge>
                        <span className="text-xs font-semibold text-foreground truncate max-w-xs">
                          {svc.titleEn || "Untitled Service"}
                        </span>
                      </div>
                      <div className="flex items-center gap-1">
                        <Button
                          size="icon"
                          variant="ghost"
                          className="size-7 text-muted-foreground hover:text-foreground"
                          onClick={() => {
                            const copy = [...servicesList];
                            const clone = { ...copy[idx], id: `svc-${Date.now().toString().slice(-4)}` };
                            copy.splice(idx + 1, 0, clone);
                            onChange({ ...formData, supportServicesList: copy });
                          }}
                          title="Duplicate Service"
                        >
                          <Copy className="size-3.5" />
                        </Button>
                        <Button
                          size="icon"
                          variant="ghost"
                          className="size-7"
                          disabled={idx === 0}
                          onClick={() => onChange({ ...formData, supportServicesList: moveItem(servicesList, idx, "up") })}
                        >
                          <ArrowUp className="size-3.5" />
                        </Button>
                        <Button
                          size="icon"
                          variant="ghost"
                          className="size-7"
                          disabled={idx === servicesList.length - 1}
                          onClick={() => onChange({ ...formData, supportServicesList: moveItem(servicesList, idx, "down") })}
                        >
                          <ArrowDown className="size-3.5" />
                        </Button>
                        <Button size="icon" variant="ghost" className="size-7 text-destructive hover:bg-destructive/10" onClick={() => removeService(idx)}>
                          <Trash2 className="size-3.5" />
                        </Button>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <div className="space-y-1">
                        <Label className="text-[11px] font-medium flex items-center gap-1.5">
                          <IconComp className="size-3.5 text-blue-600" /> Icon
                        </Label>
                        <select
                          value={svc.iconKey || "FaPills"}
                          onChange={(e) => updateService(idx, { iconKey: e.target.value })}
                          className="w-full h-8 px-2 text-xs rounded-md border border-input bg-background"
                        >
                          {SUPPORT_ICON_OPTIONS.map((opt) => (
                            <option key={opt.key} value={opt.key}>
                              {opt.label}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div className="space-y-1">
                        <Label className="text-[11px] font-medium">Card Title (English) *</Label>
                        <Input
                          placeholder="e.g. Outpatient Pharmacy"
                          value={svc.titleEn}
                          onChange={(e) => updateService(idx, { titleEn: e.target.value })}
                          className="h-8 text-xs"
                        />
                      </div>

                      <div className="space-y-1">
                        <Label className="text-[11px] font-medium">Card Title (Hindi) *</Label>
                        <Input
                          placeholder="उदा. ओपीडी फार्मेसी"
                          value={svc.titleHi}
                          onChange={(e) => updateService(idx, { titleHi: e.target.value })}
                          className="h-8 text-xs"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div className="space-y-1">
                        <Label className="text-[11px] font-medium">Description (English)</Label>
                        <Input
                          placeholder="e.g. 24/7 medication dispensing"
                          value={svc.descriptionEn}
                          onChange={(e) => updateService(idx, { descriptionEn: e.target.value })}
                          className="h-8 text-xs"
                        />
                      </div>

                      <div className="space-y-1">
                        <Label className="text-[11px] font-medium">Description (Hindi)</Label>
                        <Input
                          placeholder="उदा. 24/7 दवा वितरण सेवा"
                          value={svc.descriptionHi}
                          onChange={(e) => updateService(idx, { descriptionHi: e.target.value })}
                          className="h-8 text-xs"
                        />
                      </div>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}
      </div>
    );
  }

  // -------------------------------------------------------------
  // TAB 3: Why Choose Us (Numbered Cards)
  // -------------------------------------------------------------
  if (activeTab === "support-why") {
    const whyItems: SupportWhyChooseItem[] = formData.supportWhyChooseItems || [];

    const addItem = () => {
      const nextBadge = String(whyItems.length + 1);
      const updated = [
        ...whyItems,
        {
          badge: nextBadge,
          titleEn: "",
          titleHi: "",
          descriptionEn: "",
          descriptionHi: "",
        },
      ];
      onChange({ ...formData, supportWhyChooseItems: updated });
    };

    const updateItem = (idx: number, patch: Partial<SupportWhyChooseItem>) => {
      const updated = [...whyItems];
      updated[idx] = { ...updated[idx], ...patch };
      onChange({ ...formData, supportWhyChooseItems: updated });
    };

    const removeItem = (idx: number) => {
      const updated = whyItems.filter((_, i) => i !== idx);
      onChange({ ...formData, supportWhyChooseItems: updated });
    };

    return (
      <div className="space-y-5">
        <div className="p-3.5 bg-blue-50/70 border border-blue-200/80 rounded-xl text-xs text-blue-900 space-y-1">
          <span className="font-semibold flex items-center gap-2">
            <Award className="size-4 text-blue-600" /> &quot;Why Choose&quot; Container Section (Image 2)
          </span>
          <span className="text-blue-800/90 leading-relaxed block">
            Renders inside the large light-blue box with numbered circular badges (1, 2, 3) and descriptive paragraphs.
          </span>
        </div>

        {/* Section Heading EN/HI */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <Label className="text-xs font-semibold">Section Heading (English) *</Label>
            <Input
              placeholder="e.g. Why Our Pharmacy?"
              value={formData.supportWhyChooseTitleEn || ""}
              onChange={(e) => onChange({ ...formData, supportWhyChooseTitleEn: e.target.value })}
              className="text-xs h-8"
            />
          </div>

          <div className="space-y-1.5">
            <Label className="text-xs font-semibold">Section Heading (Hindi) *</Label>
            <Input
              placeholder="उदा. हमारी फार्मेसी क्यों चुनें?"
              value={formData.supportWhyChooseTitleHi || ""}
              onChange={(e) => onChange({ ...formData, supportWhyChooseTitleHi: e.target.value })}
              className="text-xs h-8"
            />
          </div>
        </div>

        <div className="flex items-center justify-between pt-2 pb-1 border-b border-border">
          <span className="text-xs font-semibold text-foreground">Numbered Highlight Items ({whyItems.length})</span>
          <Button size="sm" onClick={addItem} className="h-8 gap-1.5 text-xs font-semibold">
            <Plus className="size-3.5" /> Add Highlight Item
          </Button>
        </div>

        {whyItems.length === 0 ? (
          <div className="py-10 text-center rounded-xl border border-dashed border-border bg-muted/20">
            <p className="text-xs text-muted-foreground mb-3">No highlight items added yet.</p>
            <Button size="sm" variant="outline" onClick={addItem} className="h-8 text-xs">
              <Plus className="size-3.5 mr-1.5" /> Add First Item
            </Button>
          </div>
        ) : (
          <div className="space-y-3.5">
            {whyItems.map((item, idx) => (
              <Card key={idx} className="border-border bg-card/60 shadow-xs">
                <CardContent className="p-3.5 space-y-3">
                  <div className="flex items-center justify-between border-b border-border/70 pb-2">
                    <div className="flex items-center gap-2">
                      <span className="flex items-center justify-center size-5 rounded-full bg-blue-600 text-white text-[10px] font-bold">
                        {item.badge || idx + 1}
                      </span>
                      <span className="text-xs font-semibold text-foreground truncate max-w-xs">
                        {item.titleEn || `Item #${idx + 1}`}
                      </span>
                    </div>
                    <div className="flex items-center gap-1">
                      <Button
                        size="icon"
                        variant="ghost"
                        className="size-7 text-muted-foreground hover:text-foreground"
                        onClick={() => {
                          const copy = [...whyItems];
                          const clone = { ...copy[idx], badge: `${copy.length + 1}` };
                          copy.splice(idx + 1, 0, clone);
                          onChange({ ...formData, supportWhyChooseItems: copy });
                        }}
                        title="Duplicate Item"
                      >
                        <Copy className="size-3.5" />
                      </Button>
                      <Button
                        size="icon"
                        variant="ghost"
                        className="size-7"
                        disabled={idx === 0}
                        onClick={() => onChange({ ...formData, supportWhyChooseItems: moveItem(whyItems, idx, "up") })}
                      >
                        <ArrowUp className="size-3.5" />
                      </Button>
                      <Button
                        size="icon"
                        variant="ghost"
                        className="size-7"
                        disabled={idx === whyItems.length - 1}
                        onClick={() => onChange({ ...formData, supportWhyChooseItems: moveItem(whyItems, idx, "down") })}
                      >
                        <ArrowDown className="size-3.5" />
                      </Button>
                      <Button size="icon" variant="ghost" className="size-7 text-destructive hover:bg-destructive/10" onClick={() => removeItem(idx)}>
                        <Trash2 className="size-3.5" />
                      </Button>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-5 gap-3">
                    <div className="sm:col-span-1 space-y-1">
                      <Label className="text-[11px] font-medium">Badge Number</Label>
                      <Input
                        value={item.badge}
                        onChange={(e) => updateItem(idx, { badge: e.target.value })}
                        className="h-8 text-xs"
                      />
                    </div>
                    <div className="sm:col-span-2 space-y-1">
                      <Label className="text-[11px] font-medium">Title (English) *</Label>
                      <Input
                        placeholder="e.g. 24/7 Availability"
                        value={item.titleEn}
                        onChange={(e) => updateItem(idx, { titleEn: e.target.value })}
                        className="h-8 text-xs"
                      />
                    </div>
                    <div className="sm:col-span-2 space-y-1">
                      <Label className="text-[11px] font-medium">Title (Hindi) *</Label>
                      <Input
                        placeholder="उदा. 24/7 उपलब्धता"
                        value={item.titleHi}
                        onChange={(e) => updateItem(idx, { titleHi: e.target.value })}
                        className="h-8 text-xs"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div className="space-y-1">
                      <Label className="text-[11px] font-medium">Description (English)</Label>
                      <Input
                        placeholder="e.g. Round-the-clock emergency services"
                        value={item.descriptionEn}
                        onChange={(e) => updateItem(idx, { descriptionEn: e.target.value })}
                        className="h-8 text-xs"
                      />
                    </div>
                    <div className="space-y-1">
                      <Label className="text-[11px] font-medium">Description (Hindi)</Label>
                      <Input
                        placeholder="उदा. चौबीसों घंटे आपातकालीन दवा सेवाएँ"
                        value={item.descriptionHi}
                        onChange={(e) => updateItem(idx, { descriptionHi: e.target.value })}
                        className="h-8 text-xs"
                      />
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    );
  }

  // -------------------------------------------------------------
  // TAB 4: Guidelines & FAQs (Two-Column Section)
  // -------------------------------------------------------------
  if (activeTab === "support-guidelines") {
    const tipsEn: string[] = formData.supportGuidelinesTipsEn || [];
    const tipsHi: string[] = formData.supportGuidelinesTipsHi || [];
    const faqs: SupportFaqItem[] = formData.supportFaqsItems || [];

    const addBullet = () => {
      if (!newTipEn.trim() && !newTipHi.trim()) return;
      const updatedEn = [...tipsEn, newTipEn.trim() || newTipHi.trim()];
      const updatedHi = [...tipsHi, newTipHi.trim() || newTipEn.trim()];
      onChange({
        ...formData,
        supportGuidelinesTipsEn: updatedEn,
        supportGuidelinesTipsHi: updatedHi,
      });
      setNewTipEn("");
      setNewTipHi("");
    };

    const removeBullet = (idx: number) => {
      const updatedEn = tipsEn.filter((_, i) => i !== idx);
      const updatedHi = tipsHi.filter((_, i) => i !== idx);
      onChange({
        ...formData,
        supportGuidelinesTipsEn: updatedEn,
        supportGuidelinesTipsHi: updatedHi,
      });
    };

    const addFaq = () => {
      const updated = [
        ...faqs,
        {
          questionEn: "",
          questionHi: "",
          answerEn: "",
          answerHi: "",
        },
      ];
      onChange({ ...formData, supportFaqsItems: updated });
    };

    const updateFaq = (idx: number, patch: Partial<SupportFaqItem>) => {
      const updated = [...faqs];
      updated[idx] = { ...updated[idx], ...patch };
      onChange({ ...formData, supportFaqsItems: updated });
    };

    const removeFaq = (idx: number) => {
      const updated = faqs.filter((_, i) => i !== idx);
      onChange({ ...formData, supportFaqsItems: updated });
    };

    return (
      <div className="space-y-6">
        {/* Left Column: Preparation Guidelines */}
        <div className="p-4 rounded-xl border border-border bg-card/60 space-y-4">
          <div className="flex items-center gap-2 border-b border-border/70 pb-2.5">
            <ListOrdered className="size-4 text-blue-600" />
            <span className="text-xs font-bold text-foreground">Column 1: Preparation Guidelines (Left Column)</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1">
              <Label className="text-[11px] font-semibold">Guidelines Heading (English)</Label>
              <Input
                placeholder="e.g. Preparation Guidelines"
                value={formData.supportGuidelinesTitleEn || "Preparation Guidelines"}
                onChange={(e) => onChange({ ...formData, supportGuidelinesTitleEn: e.target.value })}
                className="h-8 text-xs"
              />
            </div>
            <div className="space-y-1">
              <Label className="text-[11px] font-semibold">Guidelines Heading (Hindi)</Label>
              <Input
                placeholder="उदा. तैयारी दिशानिर्देश"
                value={formData.supportGuidelinesTitleHi || "तैयारी दिशानिर्देश"}
                onChange={(e) => onChange({ ...formData, supportGuidelinesTitleHi: e.target.value })}
                className="h-8 text-xs"
              />
            </div>
          </div>

          {/* Quick Add Bullet */}
          <div className="p-3 rounded-lg border border-border/80 bg-muted/30 space-y-2">
            <span className="text-[11px] font-semibold text-muted-foreground block">+ Add New Guideline Bullet</span>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <Input
                placeholder="English bullet (e.g. Carry valid prescription)"
                value={newTipEn}
                onChange={(e) => setNewTipEn(e.target.value)}
                className="h-7 text-xs"
              />
              <Input
                placeholder="Hindi bullet (उदा. वैध डॉक्टर का पर्चा साथ लाएं)"
                value={newTipHi}
                onChange={(e) => setNewTipHi(e.target.value)}
                className="h-7 text-xs"
              />
            </div>
            <div className="flex justify-end pt-1">
              <Button size="sm" onClick={addBullet} className="h-7 text-xs font-semibold px-3">
                <Plus className="size-3 mr-1" /> Add Bullet
              </Button>
            </div>
          </div>

          {/* Bullet List */}
          <div className="space-y-2">
            {tipsEn.map((tip, idx) => (
              <div key={idx} className="flex items-center gap-2 p-2 rounded-md border border-border bg-background text-xs">
                <span className="text-blue-600 font-bold shrink-0">•</span>
                <div className="flex-1 grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <Input
                    value={tip}
                    onChange={(e) => {
                      const updated = [...tipsEn];
                      updated[idx] = e.target.value;
                      onChange({ ...formData, supportGuidelinesTipsEn: updated });
                    }}
                    className="h-6 text-[11px]"
                  />
                  <Input
                    value={tipsHi[idx] || ""}
                    onChange={(e) => {
                      const updated = [...tipsHi];
                      updated[idx] = e.target.value;
                      onChange({ ...formData, supportGuidelinesTipsHi: updated });
                    }}
                    className="h-6 text-[11px]"
                    placeholder="Hindi translation"
                  />
                </div>
                <div className="flex items-center gap-0.5">
                  <Button
                    size="icon"
                    variant="ghost"
                    className="size-6"
                    disabled={idx === 0}
                    onClick={() => {
                      onChange({
                        ...formData,
                        supportGuidelinesTipsEn: moveItem(tipsEn, idx, "up"),
                        supportGuidelinesTipsHi: moveItem(tipsHi, idx, "up"),
                      });
                    }}
                  >
                    <ArrowUp className="size-3" />
                  </Button>
                  <Button
                    size="icon"
                    variant="ghost"
                    className="size-6"
                    disabled={idx === tipsEn.length - 1}
                    onClick={() => {
                      onChange({
                        ...formData,
                        supportGuidelinesTipsEn: moveItem(tipsEn, idx, "down"),
                        supportGuidelinesTipsHi: moveItem(tipsHi, idx, "down"),
                      });
                    }}
                  >
                    <ArrowDown className="size-3" />
                  </Button>
                  <Button size="icon" variant="ghost" className="size-6 text-destructive" onClick={() => removeBullet(idx)}>
                    <Trash2 className="size-3" />
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Right Column: FAQs */}
        <div className="p-4 rounded-xl border border-border bg-card/60 space-y-4">
          <div className="flex items-center justify-between border-b border-border/70 pb-2.5">
            <div className="flex items-center gap-2">
              <HelpCircle className="size-4 text-blue-600" />
              <span className="text-xs font-bold text-foreground">Column 2: Frequently Asked Questions (Right Column)</span>
            </div>
            <Button size="sm" onClick={addFaq} className="h-7 text-xs font-semibold">
              <Plus className="size-3 mr-1" /> Add FAQ
            </Button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1">
              <Label className="text-[11px] font-semibold">FAQs Heading (English)</Label>
              <Input
                placeholder="e.g. FAQs"
                value={formData.supportFaqsTitleEn || "FAQs"}
                onChange={(e) => onChange({ ...formData, supportFaqsTitleEn: e.target.value })}
                className="h-8 text-xs"
              />
            </div>
            <div className="space-y-1">
              <Label className="text-[11px] font-semibold">FAQs Heading (Hindi)</Label>
              <Input
                placeholder="उदा. अक्सर पूछे जाने वाले सवाल"
                value={formData.supportFaqsTitleHi || "अक्सर पूछे जाने वाले सवाल"}
                onChange={(e) => onChange({ ...formData, supportFaqsTitleHi: e.target.value })}
                className="h-8 text-xs"
              />
            </div>
          </div>

          <div className="space-y-3">
            {faqs.map((faq, idx) => (
              <Card key={idx} className="border-border bg-background shadow-none">
                <CardContent className="p-3 space-y-2">
                  <div className="flex items-center justify-between pb-1.5 border-b border-border/60">
                    <span className="text-[11px] font-semibold text-primary">FAQ #{idx + 1}</span>
                    <div className="flex items-center gap-1">
                      <Button
                        size="icon"
                        variant="ghost"
                        className="size-6"
                        disabled={idx === 0}
                        onClick={() => onChange({ ...formData, supportFaqsItems: moveItem(faqs, idx, "up") })}
                      >
                        <ArrowUp className="size-3" />
                      </Button>
                      <Button
                        size="icon"
                        variant="ghost"
                        className="size-6"
                        disabled={idx === faqs.length - 1}
                        onClick={() => onChange({ ...formData, supportFaqsItems: moveItem(faqs, idx, "down") })}
                      >
                        <ArrowDown className="size-3" />
                      </Button>
                      <Button size="icon" variant="ghost" className="size-6 text-destructive" onClick={() => removeFaq(idx)}>
                        <Trash2 className="size-3" />
                      </Button>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    <Input
                      placeholder="Question (English)"
                      value={faq.questionEn}
                      onChange={(e) => updateFaq(idx, { questionEn: e.target.value })}
                      className="h-7 text-xs"
                    />
                    <Input
                      placeholder="प्रश्न (Hindi)"
                      value={faq.questionHi}
                      onChange={(e) => updateFaq(idx, { questionHi: e.target.value })}
                      className="h-7 text-xs"
                    />
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    <Textarea
                      placeholder="Answer (English)"
                      value={faq.answerEn}
                      onChange={(e) => updateFaq(idx, { answerEn: e.target.value })}
                      className="min-h-[50px] text-xs"
                    />
                    <Textarea
                      placeholder="उत्तर (Hindi)"
                      value={faq.answerHi}
                      onChange={(e) => updateFaq(idx, { answerHi: e.target.value })}
                      className="min-h-[50px] text-xs"
                    />
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </div>
    );
  }

  // -------------------------------------------------------------
  // TAB 5: Bottom CTA & Actions (Buttons)
  // -------------------------------------------------------------
  if (activeTab === "support-cta") {
    const buttons: SupportCTAButton[] =
      formData.supportCtaButtons && formData.supportCtaButtons.length >= 2
        ? formData.supportCtaButtons
        : [
            {
              textEn: "Emergency Meds: +91 7234006595",
              textHi: "इमरजेंसी दवाएं: +91 7234006595",
              variant: "default",
              href: "tel:+917234006595",
            },
            {
              textEn: "Request Callback",
              textHi: "कॉलबैक का अनुरोध करें",
              variant: "outline",
              href: "/contact",
            },
          ];

    const updateBtn = (idx: number, patch: Partial<SupportCTAButton>) => {
      const copy = [...buttons];
      copy[idx] = { ...copy[idx], ...patch };
      onChange({ ...formData, supportCtaButtons: copy });
    };

    return (
      <div className="space-y-6">
        <div className="p-3.5 bg-blue-50/70 border border-blue-200/80 rounded-xl text-xs text-blue-900 space-y-1">
          <span className="font-semibold flex items-center gap-2">
            <Phone className="size-4 text-blue-600" /> Bottom CTA Section &amp; Action Buttons (Image 2)
          </span>
          <span className="text-blue-800/90 leading-relaxed block">
            Controls the headline, descriptive note, and both call-to-action buttons (Primary solid blue and Secondary white outline).
          </span>
        </div>

        {/* CTA Heading & Description */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <Label className="text-xs font-semibold">CTA Heading (English) *</Label>
            <Input
              placeholder="e.g. Pharmacy Services"
              value={formData.supportCtaTitleEn || formData.nameEn}
              onChange={(e) => onChange({ ...formData, supportCtaTitleEn: e.target.value })}
              className="text-xs h-8"
            />
          </div>

          <div className="space-y-1.5">
            <Label className="text-xs font-semibold">CTA Heading (Hindi) *</Label>
            <Input
              placeholder="उदा. फार्मेसी सेवाएँ"
              value={formData.supportCtaTitleHi || formData.nameHi}
              onChange={(e) => onChange({ ...formData, supportCtaTitleHi: e.target.value })}
              className="text-xs h-8"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <Label className="text-xs font-semibold">CTA Subtitle / Description (English)</Label>
            <Textarea
              placeholder="e.g. Get your medications safely and conveniently"
              value={formData.supportCtaDescEn || ""}
              onChange={(e) => onChange({ ...formData, supportCtaDescEn: e.target.value })}
              className="text-xs min-h-[60px]"
            />
          </div>

          <div className="space-y-1.5">
            <Label className="text-xs font-semibold">CTA Subtitle / Description (Hindi)</Label>
            <Textarea
              placeholder="उदा. अपनी दवाएं सुरक्षित और सुविधाजनक तरीके से प्राप्त करें"
              value={formData.supportCtaDescHi || ""}
              onChange={(e) => onChange({ ...formData, supportCtaDescHi: e.target.value })}
              className="text-xs min-h-[60px]"
            />
          </div>
        </div>

        {/* Button 1 (Primary Solid Blue in Image 2) */}
        <div className="p-4 rounded-xl border border-blue-200 bg-blue-50/40 space-y-3">
          <div className="flex items-center justify-between border-b border-blue-200 pb-2">
            <Badge className="bg-blue-600 text-white font-semibold text-[11px]">Button 1: Primary Action</Badge>
            <span className="text-[10px] text-muted-foreground">e.g. Direct Emergency Helpline dialer</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1">
              <Label className="text-[11px] font-medium">Button Text (English) *</Label>
              <Input
                placeholder="e.g. Emergency Meds: +91 7234006595"
                value={buttons[0]?.textEn || ""}
                onChange={(e) => updateBtn(0, { textEn: e.target.value })}
                className="h-8 text-xs bg-background"
              />
            </div>
            <div className="space-y-1">
              <Label className="text-[11px] font-medium">Button Text (Hindi) *</Label>
              <Input
                placeholder="उदा. इमरजेंसी दवाएं: +91 7234006595"
                value={buttons[0]?.textHi || ""}
                onChange={(e) => updateBtn(0, { textHi: e.target.value })}
                className="h-8 text-xs bg-background"
              />
            </div>
          </div>

          <div className="space-y-1">
            <Label className="text-[11px] font-medium">Button Link / Phone URL (href) *</Label>
            <Input
              placeholder="e.g. tel:+917234006595 or /contact"
              value={buttons[0]?.href || "tel:+917234006595"}
              onChange={(e) => updateBtn(0, { href: e.target.value })}
              className="h-8 text-xs bg-background font-mono"
            />
          </div>
        </div>

        {/* Button 2 (Secondary Outline in Image 2) */}
        <div className="p-4 rounded-xl border border-border bg-card space-y-3">
          <div className="flex items-center justify-between border-b border-border pb-2">
            <Badge variant="outline" className="border-blue-600 text-blue-600 font-semibold text-[11px]">
              Button 2: Secondary Action (Outline)
            </Badge>
            <span className="text-[10px] text-muted-foreground">e.g. Request Callback modal or contact page</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1">
              <Label className="text-[11px] font-medium">Button Text (English) *</Label>
              <Input
                placeholder="e.g. Request Callback"
                value={buttons[1]?.textEn || ""}
                onChange={(e) => updateBtn(1, { textEn: e.target.value })}
                className="h-8 text-xs bg-background"
              />
            </div>
            <div className="space-y-1">
              <Label className="text-[11px] font-medium">Button Text (Hindi) *</Label>
              <Input
                placeholder="उदा. कॉलबैक का अनुरोध करें"
                value={buttons[1]?.textHi || ""}
                onChange={(e) => updateBtn(1, { textHi: e.target.value })}
                className="h-8 text-xs bg-background"
              />
            </div>
          </div>

          <div className="space-y-1">
            <Label className="text-[11px] font-medium">Button Link / Action URL (href) *</Label>
            <Input
              placeholder="e.g. /contact"
              value={buttons[1]?.href || "/contact"}
              onChange={(e) => updateBtn(1, { href: e.target.value })}
              className="h-8 text-xs bg-background font-mono"
            />
          </div>
        </div>
      </div>
    );
  }

  return null;
}

