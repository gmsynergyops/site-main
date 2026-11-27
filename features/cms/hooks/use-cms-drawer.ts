"use client";

import { useState, useRef } from "react";
import { toast } from "sonner";
import { getDraftKey } from "@features/cms/constants/cms-pages";
import type { CmsDrawerForm, CmsBlock } from "@features/cms/types/cms-editor.types";
import {
  addBilingualArrayItem,
  removeBilingualArrayItem,
  moveBilingualArrayItem,
  updateBilingualArrayItemField,
} from "@features/cms/lib/cms-bilingual-sync";

interface UseCmsDrawerProps {
  selectedPage: string;
  onSavedSuccess: () => void;
  refreshDraftKeys: () => void;
}

export function useCmsDrawer({
  selectedPage,
  onSavedSuccess,
  refreshDraftKeys,
}: UseCmsDrawerProps) {
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [editingBlock, setEditingBlock] = useState<CmsBlock | null>(null);
  const [activeLang, setActiveLang] = useState<"en" | "hi">("en");
  const [editorMode, setEditorMode] = useState<"visual" | "raw">("visual");
  const [rawJsonText, setRawJsonText] = useState("");
  const [rawJsonError, setRawJsonError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [drawerHasDraft, setDrawerHasDraft] = useState(false);

  // Unsaved changes guardrail
  const initialJsonRef = useRef<string>("");
  const [unsavedConfirmOpen, setUnsavedConfirmOpen] = useState(false);

  // Form states inside Drawer
  const [drawerForm, setDrawerForm] = useState<CmsDrawerForm>({
    sectionKey: "",
    title: "",
    order: 1,
    contentEn: {},
    contentHi: {},
  });

  const handleOpenEdit = (block: CmsBlock) => {
    setEditingBlock(block);
    const cEn = JSON.parse(JSON.stringify(block.contentEn || {}));
    const cHi = JSON.parse(JSON.stringify(block.contentHi || {}));

    const initialFormData: CmsDrawerForm = {
      sectionKey: block.sectionKey,
      title: block.title,
      order: block.order || 1,
      contentEn: cEn,
      contentHi: cHi,
    };
    setDrawerForm(initialFormData);
    initialJsonRef.current = JSON.stringify(initialFormData);

    const draftKey = getDraftKey(selectedPage, block.sectionKey);
    try {
      const saved = localStorage.getItem(draftKey);
      setDrawerHasDraft(!!saved);
    } catch {
      setDrawerHasDraft(false);
    }

    setRawJsonText(JSON.stringify(cEn, null, 2));
    setRawJsonError(null);
    setEditorMode("visual");
    setActiveLang("en");
    setIsDrawerOpen(true);
  };

  const isFormDirty = () => {
    if (!initialJsonRef.current) return false;
    try {
      return JSON.stringify(drawerForm) !== initialJsonRef.current;
    } catch {
      return false;
    }
  };

  const handleDrawerCloseAttempt = () => {
    if (isFormDirty()) {
      setUnsavedConfirmOpen(true);
    } else {
      setIsDrawerOpen(false);
    }
  };

  const handleAddNewVacancy = (currentBlocksCount: number) => {
    const newId = `vac-${Date.now().toString().slice(-4)}`;
    const newVacancyBlock: CmsBlock = {
      pageSlug: "careers-vacancies",
      sectionKey: newId,
      title: "New Job Opening",
      order: currentBlocksCount + 1,
      status: "published",
      contentEn: {
        id: newId,
        slug: `new-job-${Date.now().toString().slice(-4)}`,
        title: "New Job Opening",
        department: "Clinical Oncology",
        location: "Gorakhpur (Main Hospital)",
        type: "Full-time",
        experience: "1+ Years Post Qualification",
        openings: 1,
        salary: "Best in Industry / Negotiable",
        overview: "Detailed overview of the job role and patient care mission...",
        responsibilities: [
          "Deliver compassionate and evidence-based patient consultations",
          "Collaborate with multidisciplinary clinical teams and tumor board",
        ],
        qualifications: [
          "Relevant medical degree or qualification from an accredited institution",
          "Valid registration with State Medical Council or National Medical Commission",
        ],
        benefits: [
          "State-of-the-art diagnostic and clinical infrastructure",
          "Comprehensive family health insurance and CME allowance",
        ],
        status: "active",
        isFeatured: false,
      },
      contentHi: {
        id: newId,
        slug: `new-job-${Date.now().toString().slice(-4)}`,
        title: "नया पद / भर्ती",
        department: "क्लिनिकल ऑन्कोलॉजी",
        location: "गोरखपुर (मुख्य अस्पताल)",
        type: "पूर्णकालिक",
        experience: "1+ वर्ष",
        openings: 1,
        salary: "उद्योग के अनुसार सर्वोत्तम",
        overview: "पद का विस्तृत विवरण...",
        responsibilities: [
          "मरीजों की समर्पित और साक्ष्य-आधारित देखभाल",
          "मल्टीडिसिप्लिनरी टीम और ट्यूमर बोर्ड के साथ सहयोग",
        ],
        qualifications: [
          "मान्यता प्राप्त संस्थान से संबंधित मेडिकल डिग्री",
          "मेडिकल काउंसिल के साथ वैध पंजीकरण",
        ],
        benefits: [
          "अत्याधुनिक नैदानिक और चिकित्सीय बुनियादी ढांचा",
          "व्यापक स्वास्थ्य बीमा और निरंतर चिकित्सा शिक्षा सहायता",
        ],
        status: "active",
        isFeatured: false,
      },
    };

    handleOpenEdit(newVacancyBlock);
  };

  const handleLangSwitch = (lang: "en" | "hi") => {
    // If switching language while in raw mode, flush current text first
    if (editorMode === "raw" && !rawJsonError) {
      try {
        const parsed = JSON.parse(rawJsonText);
        setDrawerForm((prev: any) => ({
          ...prev,
          [activeLang === "en" ? "contentEn" : "contentHi"]: parsed,
        }));
      } catch {
        // keep text
      }
    }
    setActiveLang(lang);
    const nextContent = lang === "en" ? drawerForm.contentEn : drawerForm.contentHi;
    setRawJsonText(JSON.stringify(nextContent || {}, null, 2));
    setRawJsonError(null);
  };

  const handleModeSwitch = (mode: "visual" | "raw") => {
    if (mode === "raw") {
      const activeObj = activeLang === "en" ? drawerForm.contentEn : drawerForm.contentHi;
      setRawJsonText(JSON.stringify(activeObj || {}, null, 2));
      setRawJsonError(null);
    } else {
      // Parse raw JSON back to form state
      try {
        const parsed = JSON.parse(rawJsonText);
        setDrawerForm((prev: any) => ({
          ...prev,
          [activeLang === "en" ? "contentEn" : "contentHi"]: parsed,
        }));
        setRawJsonError(null);
      } catch (err: any) {
        toast.error("Invalid JSON syntax: " + err.message);
        return; // stay in raw mode
      }
    }
    setEditorMode(mode);
  };

  const handleRawJsonChange = (val: string) => {
    setRawJsonText(val);
    try {
      const parsed = JSON.parse(val);
      setRawJsonError(null);
      setDrawerForm((prev: any) => ({
        ...prev,
        [activeLang === "en" ? "contentEn" : "contentHi"]: parsed,
      }));
    } catch (err: any) {
      setRawJsonError(err.message);
    }
  };

  // Helper to mutate active language content
  const setField = (field: string, val: any) => {
    const langKey = activeLang === "en" ? "contentEn" : "contentHi";
    setDrawerForm((prev: any) => {
      const updatedLang = { ...(prev[langKey] || {}), [field]: val };
      return { ...prev, [langKey]: updatedLang };
    });
  };

  const setNested = (parent: string, child: string, val: any) => {
    const langKey = activeLang === "en" ? "contentEn" : "contentHi";
    setDrawerForm((prev: any) => {
      const currentParent = prev[langKey]?.[parent] || {};
      const updatedParent = { ...currentParent, [child]: val };
      return {
        ...prev,
        [langKey]: {
          ...(prev[langKey] || {}),
          [parent]: updatedParent,
        },
      };
    });
  };

  // Synchronized bilingual array mutation handlers
  const handleAddArrayItem = (arrayPath: string, itemEn: any, itemHi?: any) => {
    const { nextEn, nextHi } = addBilingualArrayItem({
      contentEn: drawerForm.contentEn,
      contentHi: drawerForm.contentHi,
      arrayPath,
      itemEn,
      itemHi,
    });
    setDrawerForm((prev: any) => ({
      ...prev,
      contentEn: nextEn,
      contentHi: nextHi,
    }));
  };

  const handleRemoveArrayItem = (arrayPath: string, index: number) => {
    const { nextEn, nextHi } = removeBilingualArrayItem({
      contentEn: drawerForm.contentEn,
      contentHi: drawerForm.contentHi,
      arrayPath,
      index,
    });
    setDrawerForm((prev: any) => ({
      ...prev,
      contentEn: nextEn,
      contentHi: nextHi,
    }));
  };

  const handleMoveArrayItem = (arrayPath: string, fromIndex: number, direction: "up" | "down") => {
    const { nextEn, nextHi } = moveBilingualArrayItem({
      contentEn: drawerForm.contentEn,
      contentHi: drawerForm.contentHi,
      arrayPath,
      fromIndex,
      direction,
    });
    setDrawerForm((prev: any) => ({
      ...prev,
      contentEn: nextEn,
      contentHi: nextHi,
    }));
  };

  const handleUpdateArrayItemField = (arrayPath: string, index: number, field: string, value: any) => {
    const { nextEn, nextHi } = updateBilingualArrayItemField({
      contentEn: drawerForm.contentEn,
      contentHi: drawerForm.contentHi,
      arrayPath,
      index,
      field,
      value,
      lang: activeLang,
    });
    setDrawerForm((prev: any) => ({
      ...prev,
      contentEn: nextEn,
      contentHi: nextHi,
    }));
  };

  const handleSaveDraft = () => {
    try {
      const draftKey = getDraftKey(selectedPage, drawerForm.sectionKey);
      localStorage.setItem(
        draftKey,
        JSON.stringify({
          pageSlug: selectedPage,
          form: drawerForm,
          blockKey: drawerForm.sectionKey,
          savedAt: new Date().toISOString(),
        })
      );
      setDrawerHasDraft(true);
      refreshDraftKeys();
      toast.success("Section draft saved locally in browser");
    } catch {
      toast.error("Failed to save draft");
    }
  };

  const handleRestoreDraft = () => {
    try {
      const draftKey = getDraftKey(selectedPage, drawerForm.sectionKey);
      const saved = localStorage.getItem(draftKey);
      if (saved) {
        const parsed = JSON.parse(saved);
        setDrawerForm(parsed.form);
        const nextContent = activeLang === "en" ? parsed.form.contentEn : parsed.form.contentHi;
        setRawJsonText(JSON.stringify(nextContent || {}, null, 2));
        setRawJsonError(null);
        toast.info("Draft restored into editor drawer");
      }
    } catch {
      toast.error("Could not parse draft");
    }
  };

  const handleDiscardDraft = () => {
    const draftKey = getDraftKey(selectedPage, drawerForm.sectionKey);
    localStorage.removeItem(draftKey);
    setDrawerHasDraft(false);
    refreshDraftKeys();
    toast.info("Draft removed");
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (editorMode === "raw" && rawJsonError) {
      toast.error("Please fix the JSON syntax error before saving.");
      return;
    }

    try {
      setSaving(true);
      const res = await fetch("/api/admin/cms/blocks", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          pageSlug: selectedPage,
          sectionKey: drawerForm.sectionKey,
          title: drawerForm.title,
          order: drawerForm.order,
          contentEn: drawerForm.contentEn,
          contentHi: drawerForm.contentHi,
        }),
      });

      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Failed to save block");

      toast.success(json.message || "Section saved and synchronized to live page!");
      const draftKey = getDraftKey(selectedPage, drawerForm.sectionKey);
      localStorage.removeItem(draftKey);
      setDrawerHasDraft(false);
      refreshDraftKeys();
      initialJsonRef.current = "";
      setIsDrawerOpen(false);
      onSavedSuccess();
    } catch (err: any) {
      toast.error(err.message || "Save failed");
    } finally {
      setSaving(false);
    }
  };

  return {
    isDrawerOpen,
    setIsDrawerOpen,
    drawerForm,
    setDrawerForm,
    editingBlock,
    activeLang,
    editorMode,
    rawJsonText,
    rawJsonError,
    saving,
    drawerHasDraft,
    unsavedConfirmOpen,
    setUnsavedConfirmOpen,
    initialJsonRef,
    handleOpenEdit,
    handleAddNewVacancy,
    handleDrawerCloseAttempt,
    handleLangSwitch,
    handleModeSwitch,
    handleRawJsonChange,
    handleSaveDraft,
    handleRestoreDraft,
    handleDiscardDraft,
    handleSubmit,
    setField,
    setNested,
    handleAddArrayItem,
    handleRemoveArrayItem,
    handleMoveArrayItem,
    handleUpdateArrayItemField,
  };
}

