"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import { Layers, Loader2, RotateCcw, Plus } from "lucide-react";
import { AdminSearchInput } from "@shared/components/admin/admin-search-input";
import { ConfirmDialog } from "@shared/components/admin/confirm-dialog";
import { AVAILABLE_PAGES } from "@features/cms/constants/cms-pages";
import type { CmsBlock } from "@features/cms/types/cms-editor.types";
import { useCmsDrawer } from "@features/cms/hooks/use-cms-drawer";
import { CmsPageHeader } from "@features/cms/components/admin/page-list/CmsPageHeader";
import { CmsDraftAlert } from "@features/cms/components/admin/page-list/CmsDraftAlert";
import { CmsPageSelector } from "@features/cms/components/admin/page-list/CmsPageSelector";
import { CmsSectionBlockCard } from "@features/cms/components/admin/page-list/CmsSectionBlockCard";
import { CmsSectionDrawer } from "@features/cms/components/admin/drawer/CmsSectionDrawer";

export default function CMSPageSectionsManager() {
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [selectedPage, setSelectedPage] = useState("home");
  const [blocks, setBlocks] = useState<CmsBlock[]>([]);
  const [loading, setLoading] = useState(true);
  const [resyncing, setResyncing] = useState(false);
  const [search, setSearch] = useState("");
  const [draftBlockKeys, setDraftBlockKeys] = useState<Set<string>>(new Set());

  // Deletion confirm states
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);
  const [blockToDelete, setBlockToDelete] = useState<CmsBlock | null>(null);
  const [deleting, setDeleting] = useState(false);

  const refreshDraftKeys = () => {
    try {
      const keys = new Set<string>();
      for (let i = 0; i < localStorage.length; i++) {
        const k = localStorage.key(i);
        if (k && k.startsWith(`admin_cms_draft_${selectedPage}_`)) {
          const sectionKey = k.replace(`admin_cms_draft_${selectedPage}_`, "");
          keys.add(sectionKey);
        }
      }
      setDraftBlockKeys(keys);
    } catch {
      // Ignored
    }
  };

  const loadBlocks = async (pageSlug: string, resync = false) => {
    try {
      if (resync) setResyncing(true);
      else setLoading(true);

      const url = `/api/admin/cms/blocks?pageSlug=${encodeURIComponent(pageSlug)}${
        resync ? "&resync=true" : ""
      }`;
      const res = await fetch(url);
      const data = await res.json();
      if (data.blocks && Array.isArray(data.blocks)) {
        const cleaned = pageSlug === "home"
          ? data.blocks.filter((b: CmsBlock) => b.sectionKey !== "ayushman")
          : pageSlug === "the-synergy-story"
          ? data.blocks.filter((b: CmsBlock) => b.sectionKey !== "mission" && b.sectionKey !== "hero" && b.sectionKey !== "vision" && b.sectionKey !== "excellence" && b.sectionKey !== "futureVision")
          : pageSlug === "contact"
          ? data.blocks.filter((b: CmsBlock) => b.sectionKey !== "hero" && b.sectionKey !== "locations")
          : data.blocks;
        setBlocks(cleaned);
      } else {
        setBlocks([]);
      }
      if (resync) {
        toast.success(`Resynchronized CMS blocks for ${pageSlug} from MongoDB`);
      }
    } catch (err: any) {
      toast.error("Failed to load blocks: " + err.message);
    } finally {
      setLoading(false);
      setResyncing(false);
    }
  };

  useEffect(() => {
    loadBlocks(selectedPage);
    refreshDraftKeys();
  }, [selectedPage]);

  // Hook for Drawer, Schema Form, and Synchronized bilingual mutations
  const drawer = useCmsDrawer({
    selectedPage,
    onSavedSuccess: () => loadBlocks(selectedPage),
    refreshDraftKeys,
  });

  const handleDeleteBlock = async () => {
    if (!blockToDelete) return;
    setDeleting(true);
    try {
      const res = await fetch(
        `/api/admin/cms/blocks?pageSlug=${encodeURIComponent(selectedPage)}&sectionKey=${encodeURIComponent(blockToDelete.sectionKey)}`,
        { method: "DELETE" }
      );
      const data = await res.json();
      if (res.ok && data.success) {
        toast.success(`Deleted ${blockToDelete.title || blockToDelete.sectionKey} successfully`);
        setBlocks((prev) => prev.filter((b) => b.sectionKey !== blockToDelete.sectionKey));
        setDeleteConfirmOpen(false);
        setBlockToDelete(null);
      } else {
        toast.error(data.error || "Failed to delete block");
      }
    } catch (err: any) {
      toast.error("Error deleting block: " + (err.message || "Unknown error"));
    } finally {
      setDeleting(false);
    }
  };

  const currentPageObj = AVAILABLE_PAGES.find((p) => p.slug === selectedPage) || AVAILABLE_PAGES[0];

  const filteredBlocks = blocks.filter((b) => {
    if (!search.trim()) return true;
    const q = search.toLowerCase();
    return (
      b.title?.toLowerCase().includes(q) ||
      b.sectionKey?.toLowerCase().includes(q) ||
      JSON.stringify(b.contentEn)?.toLowerCase().includes(q)
    );
  });

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-16">
      {/* Top Header */}
      <CmsPageHeader
        currentPageObj={currentPageObj}
        resyncing={resyncing}
        onResync={() => loadBlocks(selectedPage, true)}
      />

      {/* Draft Recovery Alert for Current Page */}
      <CmsDraftAlert draftBlockKeys={draftBlockKeys} />

      {/* Category Filter Tabs & Dedicated Page Selection Hub Grid */}
      <CmsPageSelector
        selectedCategory={selectedCategory}
        onSelectCategory={setSelectedCategory}
        selectedPage={selectedPage}
        onSelectPage={setSelectedPage}
      />

      {/* Search & Section Count Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
        <div className="flex items-center gap-3">
          <h3 className="font-semibold text-base flex items-center gap-2">
            <span>{currentPageObj.label} Section Modules</span>
            <Badge variant="secondary" className="font-mono text-xs">
              {filteredBlocks.length} sections
            </Badge>
          </h3>
          {selectedPage === "careers-vacancies" && (
            <Button
              size="sm"
              onClick={() => drawer.handleAddNewVacancy(blocks.length)}
              className="h-8 text-xs bg-primary text-primary-foreground font-semibold flex items-center gap-1.5 shadow-sm"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add New Vacancy</span>
            </Button>
          )}
        </div>

        <AdminSearchInput
          value={search}
          onChange={setSearch}
          placeholder="Search section or content..."
          label="Search section modules by name or content"
          className="w-64"
        />
      </div>

      {/* Blocks Grid */}
      {loading ? (
        <div className="flex items-center justify-center p-20 text-muted-foreground">
          <Loader2 className="w-6 h-6 animate-spin mr-2" />
          Loading page sections...
        </div>
      ) : filteredBlocks.length === 0 ? (
        <Card className="p-12 text-center text-muted-foreground">
          <Layers className="w-12 h-12 mx-auto mb-3 opacity-30" />
          <p className="text-base font-semibold">No section blocks found for this page</p>
          <Button
            variant="outline"
            size="sm"
            onClick={() => loadBlocks(selectedPage, true)}
            className="mt-4 text-xs"
          >
            <RotateCcw className="w-3.5 h-3.5 mr-1.5" />
            Load from Norms JSON
          </Button>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredBlocks.map((block) => (
            <CmsSectionBlockCard
              key={block.sectionKey}
              block={block}
              hasDraft={draftBlockKeys.has(block.sectionKey)}
              isVacanciesPage={selectedPage === "careers-vacancies"}
              onEdit={drawer.handleOpenEdit}
              onDelete={(b) => {
                setBlockToDelete(b);
                setDeleteConfirmOpen(true);
              }}
            />
          ))}
        </div>
      )}

      {/* Schema-Aware Section Studio Drawer */}
      <CmsSectionDrawer
        isOpen={drawer.isDrawerOpen}
        onOpenChange={drawer.setIsDrawerOpen}
        onSubmit={drawer.handleSubmit}
        drawerForm={drawer.drawerForm}
        setDrawerForm={drawer.setDrawerForm}
        selectedPage={selectedPage}
        editorMode={drawer.editorMode}
        handleModeSwitch={drawer.handleModeSwitch}
        activeLang={drawer.activeLang}
        handleLangSwitch={drawer.handleLangSwitch}
        rawJsonText={drawer.rawJsonText}
        rawJsonError={drawer.rawJsonError}
        handleRawJsonChange={drawer.handleRawJsonChange}
        drawerHasDraft={drawer.drawerHasDraft}
        handleRestoreDraft={drawer.handleRestoreDraft}
        handleDiscardDraft={drawer.handleDiscardDraft}
        handleSaveDraft={drawer.handleSaveDraft}
        handleDrawerCloseAttempt={drawer.handleDrawerCloseAttempt}
        saving={drawer.saving}
        setField={drawer.setField}
        setNested={drawer.setNested}
        handleAddArrayItem={drawer.handleAddArrayItem}
        handleRemoveArrayItem={drawer.handleRemoveArrayItem}
        handleMoveArrayItem={drawer.handleMoveArrayItem}
        handleUpdateArrayItemField={drawer.handleUpdateArrayItemField}
      />

      {/* Delete Confirmation */}
      <ConfirmDialog
        open={deleteConfirmOpen}
        onOpenChange={setDeleteConfirmOpen}
        title="Delete Job Opening"
        description={`Are you sure you want to permanently delete "${blockToDelete?.title || blockToDelete?.sectionKey}"? This will remove the opening from MongoDB and sync to vacancies.json on disk.`}
        confirmText="Delete Opening"
        variant="destructive"
        loading={deleting}
        onConfirm={handleDeleteBlock}
      />

      {/* Unsaved Changes Guardrail Dialog */}
      <ConfirmDialog
        open={drawer.unsavedConfirmOpen}
        onOpenChange={drawer.setUnsavedConfirmOpen}
        title="Discard Unsaved Changes?"
        description="You have unsaved changes in this section module. If you close now without saving or syncing, these changes will not be saved to disk. Would you like to discard these changes or keep editing?"
        confirmText="Discard Changes"
        cancelText="Keep Editing"
        variant="destructive"
        onConfirm={() => {
          drawer.setUnsavedConfirmOpen(false);
          drawer.initialJsonRef.current = "";
          drawer.setIsDrawerOpen(false);
        }}
      />
    </div>
  );
}
