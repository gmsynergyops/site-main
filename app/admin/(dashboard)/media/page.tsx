"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Checkbox } from "@/components/ui/checkbox";
import { toast } from "sonner";
import { ConfirmDialog } from "@shared/components/admin/confirm-dialog";
import { AdminSearchInput } from "@shared/components/admin/admin-search-input";
import {
  Image as ImageIcon,
  Video,
  Upload,
  Copy,
  Check,
  Trash2,
  Search,
  Loader2,
  ExternalLink,
  Plus,
  Tag,
  Square,
  CheckSquare,
  MinusSquare,
} from "lucide-react";

import ImageKitUploader from "@features/media/components/admin/ImageKitUploader";

export default function MediaVaultPage() {
  const [assets, setAssets] = useState<any[]>([]);
  const [stats, setStats] = useState<any>({});
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState("all");
  const [showUploadModal, setShowUploadModal] = useState(false);

  // Uploading state
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);

  // Selected asset for inspection
  const [selectedAsset, setSelectedAsset] = useState<any>(null);
  const [altEn, setAltEn] = useState("");
  const [altHi, setAltHi] = useState("");
  const [captionEn, setCaptionEn] = useState("");
  const [captionHi, setCaptionHi] = useState("");
  const [tagsInput, setTagsInput] = useState("");
  const [savingDetails, setSavingDetails] = useState(false);
  const [copiedUrl, setCopiedUrl] = useState(false);

  // Bulk operations state
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [bulkAction, setBulkAction] = useState<"delete" | "tag" | "">("");
  const [bulkTags, setBulkTags] = useState("");
  const [bulkActionLoading, setBulkActionLoading] = useState(false);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [showBulkDeleteDialog, setShowBulkDeleteDialog] = useState(false);

  const allSelected = assets.length > 0 && selectedIds.length === assets.length;
  const partiallySelected = selectedIds.length > 0 && selectedIds.length < assets.length;

  const fetchAssets = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams();
      if (typeFilter !== "all") params.set("fileType", typeFilter);
      if (search) params.set("search", search);

      const res = await fetch(`/api/admin/media?${params.toString()}`);
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);

      setAssets(data.assets || []);
      setStats(data.stats || {});
    } catch (err: any) {
      toast.error(err.message || "Failed to fetch media assets");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAssets();
  }, [typeFilter]);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    const file = files[0];
    try {
      setUploading(true);
      toast.info(`Preparing upload for ${file.name}...`);

      // 1. Get secure ImageKit upload signature
      const authRes = await fetch("/api/admin/media/auth");
      const authData = await authRes.json();
      if (!authRes.ok) throw new Error(authData.error);

      // 2. Direct upload to ImageKit via FormData
      const formData = new FormData();
      formData.append("file", file);
      formData.append("fileName", file.name);
      formData.append("publicKey", authData.publicKey);
      formData.append("signature", authData.signature);
      formData.append("expire", authData.expire);
      formData.append("token", authData.token);
      formData.append("folder", "/hospital-cms");

      const ikRes = await fetch("https://upload.imagekit.io/api/v1/files/upload", {
        method: "POST",
        body: formData,
      });
      const ikData = await ikRes.json();
      if (!ikRes.ok) throw new Error(ikData.message || "Upload to ImageKit failed");

      // 3. Register asset metadata in our MongoDB database
      const isVideo = file.type.startsWith("video");
      const dbRes = await fetch("/api/admin/media", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fileId: ikData.fileId,
          name: ikData.name,
          url: ikData.url,
          thumbnailUrl: ikData.thumbnailUrl || ikData.url,
          fileType: isVideo ? "video" : "image",
          mimeType: file.type,
          size: ikData.size,
          width: ikData.width,
          height: ikData.height,
          altText: {
            en: file.name.replace(/\.[^/.]+$/, "").replace(/-/g, " "),
            hi: "",
          },
          tags: [isVideo ? "video" : "image"],
        }),
      });

      const dbData = await dbRes.json();
      if (!dbRes.ok) throw new Error(dbData.error);

      toast.success(`${file.name} uploaded and hosted on ImageKit!`);
      fetchAssets();
    } catch (err: any) {
      toast.error(err.message || "Upload failed");
    } finally {
      setUploading(false);
      e.target.value = "";
    }
  };

  const openAssetModal = (asset: any) => {
    setSelectedAsset(asset);
    setAltEn(asset.altText?.en || "");
    setAltHi(asset.altText?.hi || "");
    setCaptionEn(asset.caption?.en || "");
    setCaptionHi(asset.caption?.hi || "");
    setTagsInput(asset.tags?.join(", ") || "");
  };

  const handleSaveAssetDetails = async () => {
    if (!selectedAsset) return;
    try {
      setSavingDetails(true);
      const res = await fetch(`/api/admin/media/${selectedAsset._id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          altText: { en: altEn, hi: altHi },
          caption: { en: captionEn, hi: captionHi },
          tags: tagsInput.split(",").map((t) => t.trim()).filter(Boolean),
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);

      toast.success("Media metadata updated");
      setSelectedAsset(null);
      fetchAssets();
    } catch (err: any) {
      toast.error(err.message || "Failed to update details");
    } finally {
      setSavingDetails(false);
    }
  };

  const handleDeleteAsset = async () => {
    if (!selectedAsset) return;

    try {
      const res = await fetch(`/api/admin/media/${selectedAsset._id}`, {
        method: "DELETE",
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);

      toast.success("Asset deleted permanently from ImageKit and database");
      setSelectedAsset(null);
      setShowDeleteDialog(false);
      fetchAssets();
    } catch (err: any) {
      toast.error(err.message || "Failed to delete asset");
    }
  };

  const copyUrl = (url: string) => {
    navigator.clipboard.writeText(url);
    setCopiedUrl(true);
    toast.success("CDN URL copied!");
    setTimeout(() => setCopiedUrl(false), 2000);
  };

  // Bulk operations
  const handleSelectAll = () => {
    if (allSelected) {
      setSelectedIds([]);
    } else {
      setSelectedIds(assets.map((a) => a._id));
    }
  };

  const handleSelectOne = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const handleBulkDelete = async () => {
    if (selectedIds.length === 0) return;

    try {
      setBulkActionLoading(true);
      for (const id of selectedIds) {
        const res = await fetch(`/api/admin/media/${id}`, { method: "DELETE" });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error);
      }
      toast.success(`${selectedIds.length} asset(s) deleted permanently`);
      setSelectedIds([]);
      setShowBulkDeleteDialog(false);
      fetchAssets();
    } catch (err: any) {
      toast.error(err.message || "Failed to delete assets");
    } finally {
      setBulkActionLoading(false);
      setBulkAction("");
    }
  };

  const handleBulkTag = async () => {
    if (selectedIds.length === 0 || !bulkTags.trim()) return;

    try {
      setBulkActionLoading(true);
      const tags = bulkTags.split(",").map((t) => t.trim()).filter(Boolean);
      for (const id of selectedIds) {
        const asset = assets.find((a) => a._id === id);
        if (!asset) continue;
        const existingTags = asset.tags || [];
        const newTags = [...new Set([...existingTags, ...tags])];
        const res = await fetch(`/api/admin/media/${id}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ tags: newTags }),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error);
      }
      toast.success(`Tags added to ${selectedIds.length} asset(s)`);
      setSelectedIds([]);
      setBulkTags("");
      fetchAssets();
    } catch (err: any) {
      toast.error(err.message || "Failed to add tags");
    } finally {
      setBulkActionLoading(false);
      setBulkAction("");
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-foreground flex items-center gap-2.5">
            <ImageIcon className="w-6 h-6 text-primary" />
            ImageKit Media Vault
          </h1>
          <p className="text-xs sm:text-sm text-muted-foreground mt-0.5">
            Upload images and videos, manage multilingual SEO Alt texts (Hindi/English), and use optimized CDN URLs.
          </p>
        </div>

        {/* Upload Trigger Button */}
        <div>
          <Button
            type="button"
            onClick={() => setShowUploadModal(true)}
            className="inline-flex items-center gap-2 bg-primary hover:bg-primary/90 text-primary-foreground px-4 py-2 rounded-lg text-xs font-semibold shadow-xs transition-all"
          >
            <Upload className="w-4 h-4" /> Upload Images &amp; Videos
          </Button>
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div className="flex items-center gap-2">
          <Button
            size="sm"
            type="button"
            variant={typeFilter === "all" ? "default" : "outline"}
            onClick={() => setTypeFilter("all")}
            className={`text-xs h-8 ${typeFilter === "all" ? "bg-primary text-primary-foreground" : "border-border bg-card text-muted-foreground hover:bg-muted"}`}
          >
            All Media ({stats.total ?? 0})
          </Button>
          <Button
            size="sm"
            type="button"
            variant={typeFilter === "image" ? "default" : "outline"}
            onClick={() => setTypeFilter("image")}
            className={`text-xs h-8 ${typeFilter === "image" ? "bg-primary text-primary-foreground" : "border-border bg-card text-muted-foreground hover:bg-muted"}`}
          >
            Images ({stats.images ?? 0})
          </Button>
          <Button
            size="sm"
            type="button"
            variant={typeFilter === "video" ? "default" : "outline"}
            onClick={() => setTypeFilter("video")}
            className={`text-xs h-8 ${typeFilter === "video" ? "bg-primary text-primary-foreground" : "border-border bg-card text-muted-foreground hover:bg-muted"}`}
          >
            Videos ({stats.videos ?? 0})
          </Button>
        </div>

        {/* Search Input */}
        <div className="w-full sm:w-72">
          <AdminSearchInput
            label="Search media vault by name, tag, or alt text"
            placeholder="Search by name, tag, alt text..."
            value={search}
            onChange={setSearch}
            onKeyDown={(e) => e.key === "Enter" && fetchAssets()}
            onClear={() => {
              setSearch("");
              fetchAssets();
            }}
          />
        </div>
      </div>

      {/* Bulk Actions Bar */}
      {selectedIds.length > 0 && (
        <div className="p-3 bg-slate-50 dark:bg-slate-800/50 rounded-xl border border-slate-200 dark:border-slate-700 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3 flex-wrap">
            <span className="text-xs font-medium text-slate-700 dark:text-slate-300">
              {selectedIds.length} selected
            </span>
            <Button
              size="sm"
              variant="outline"
              onClick={() => setShowBulkDeleteDialog(true)}
              className="text-xs h-7 text-rose-600 border-rose-200 hover:bg-rose-50"
            >
              <Trash2 className="w-3.5 h-3.5 mr-1" /> Delete
            </Button>
            <Button
              size="sm"
              variant="outline"
              onClick={() => setBulkAction("tag")}
              className="text-xs h-7"
            >
              <Tag className="w-3.5 h-3.5 mr-1" /> Add Tags
            </Button>
            <Button
              size="sm"
              variant="ghost"
              onClick={() => setSelectedIds([])}
              className="text-xs h-7"
            >
              Clear Selection
            </Button>
          </div>
          {bulkAction === "tag" && (
            <div className="flex items-center gap-2 w-full sm:w-auto">
              <Input
                placeholder="Tags (comma separated)"
                value={bulkTags}
                onChange={(e) => setBulkTags(e.target.value)}
                className="text-xs h-8 w-48"
              />
              <Button
                size="sm"
                onClick={handleBulkTag}
                disabled={bulkActionLoading || !bulkTags.trim()}
                className="h-8 bg-primary hover:bg-primary/90 text-primary-foreground text-xs"
              >
                {bulkActionLoading ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin mr-1.5" />
                    Applying...
                  </>
                ) : (
                  "Apply Tags"
                )}
              </Button>
              <Button
                size="sm"
                variant="ghost"
                onClick={() => setBulkAction("")}
                className="h-8 text-xs"
              >
                Cancel
              </Button>
            </div>
          )}
        </div>
      )}

      {/* Media Grid */}
      {loading ? (
        <div className="p-16 text-center text-xs text-muted-foreground flex flex-col items-center gap-2">
          <Loader2 className="w-6 h-6 animate-spin text-primary" />
          Loading ImageKit media library...
        </div>
      ) : assets.length === 0 ? (
        <div className="p-16 text-center rounded-2xl border-2 border-dashed border-border bg-card">
          <ImageIcon className="w-10 h-10 text-muted-foreground/40 mx-auto mb-2" />
          <div className="text-sm font-semibold text-foreground">No media assets found</div>
          <p className="text-xs text-muted-foreground mt-1 max-w-sm mx-auto">
            Click &quot;Upload New Asset&quot; to upload your hospital banners, doctor portraits, or infrastructure videos to ImageKit.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
          {assets.map((asset) => (
            <Card
              key={asset._id}
              onClick={(e) => {
                // Don't open modal if clicking on checkbox
                const target = e.target as HTMLElement;
                if (target.closest('[role="checkbox"]')) return;
                openAssetModal(asset);
              }}
              className="group cursor-pointer rounded-xl border-border overflow-hidden hover:border-primary hover:shadow-md transition-all relative bg-card"
            >
              <div className="aspect-square bg-muted/40 relative overflow-hidden flex items-center justify-center">
                {/* Selection checkbox */}
                <div className="absolute top-2 left-2 z-10">
                  <Checkbox
                    checked={selectedIds.includes(asset._id)}
                    onCheckedChange={() => handleSelectOne(asset._id)}
                    onClick={(e) => e.stopPropagation()}
                    className="h-4 w-4 rounded border-border text-primary focus:ring-primary bg-card"
                  />
                </div>
                {asset.fileType === "video" ? (
                  <div className="flex flex-col items-center gap-1 text-slate-500 dark:text-slate-400">
                    <Video className="w-8 h-8 text-teal-600 dark:text-teal-400" />
                    <span className="text-[10px] font-semibold uppercase">Video</span>
                  </div>
                ) : (
                  <img
                    src={`${asset.thumbnailUrl}?tr=w-300,h-300,fo-auto`}
                    alt={asset.altText?.en || asset.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                )}
                {asset.fileType === "video" && (
                  <Badge className="absolute top-2 right-2 bg-slate-900/80 dark:bg-slate-950/80 text-white text-[9px] px-1.5 py-0">
                    Video
                  </Badge>
                )}
              </div>

              <div className="p-2.5">
                <div className="text-xs font-semibold text-slate-800 dark:text-slate-200 truncate" title={asset.name}>
                  {asset.name}
                </div>
                <div className="text-[10px] text-slate-400 dark:text-slate-500 flex items-center justify-between mt-1">
                  <span>{(asset.size / 1024).toFixed(0)} KB</span>
                  {asset.altText?.hi && (
                    <Badge variant="outline" className="text-[9px] px-1 py-0 border-teal-200 dark:border-teal-700 text-teal-700 dark:text-teal-400">
                      HI + EN
                    </Badge>
                  )}
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}

      {/* Asset Inspector Modal */}
      {selectedAsset && (
        <Dialog open={Boolean(selectedAsset)} onOpenChange={() => setSelectedAsset(null)}>
          <DialogContent className="sm:max-w-xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle className="text-base truncate">{selectedAsset.name}</DialogTitle>
              <DialogDescription className="text-xs text-slate-400">
                Manage metadata, Hindi/English alt tags, and copy CDN links.
              </DialogDescription>
            </DialogHeader>

            {/* Media Preview */}
            <div className="aspect-video bg-slate-900 rounded-lg overflow-hidden flex items-center justify-center my-2">
              {selectedAsset.fileType === "video" ? (
                <video
                  src={selectedAsset.url}
                  controls
                  className="w-full h-full object-contain"
                />
              ) : (
                <img
                  src={selectedAsset.url}
                  alt={selectedAsset.altText?.en || selectedAsset.name}
                  className="w-full h-full object-contain"
                />
              )}
            </div>

            {/* CDN Link Box */}
            <div className="space-y-1">
              <Label className="text-xs font-semibold text-slate-700">ImageKit CDN URL</Label>
              <div className="flex gap-2">
                <Input
                  readOnly
                  value={selectedAsset.url}
                  className="text-xs font-mono h-8 bg-slate-50 border-slate-200"
                />
                <Button
                  size="sm"
                  onClick={() => copyUrl(selectedAsset.url)}
                  className="h-8 px-3 text-xs bg-primary hover:bg-primary/90 text-primary-foreground gap-1"
                >
                  {copiedUrl ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                  {copiedUrl ? "Copied" : "Copy"}
                </Button>
              </div>
            </div>

            {/* Bilingual Alt Text & Captions */}
            <Tabs defaultValue="english" className="w-full pt-2">
              <TabsList className="grid grid-cols-2 h-8 text-xs">
                <TabsTrigger value="english" className="text-xs">
                  English Metadata
                </TabsTrigger>
                <TabsTrigger value="hindi" className="text-xs">
                  Hindi Metadata (हिंदी)
                </TabsTrigger>
              </TabsList>

              <TabsContent value="english" className="space-y-3 pt-3">
                <div className="space-y-1">
                  <Label className="text-xs font-semibold">English Alt Text (SEO)</Label>
                  <Input
                    placeholder="e.g. Modern Robotic Surgery Suite at Synergy Hospital"
                    value={altEn}
                    onChange={(e) => setAltEn(e.target.value)}
                    className="text-xs h-8"
                  />
                </div>
                <div className="space-y-1">
                  <Label className="text-xs font-semibold">English Caption</Label>
                  <Input
                    placeholder="e.g. Purvanchal's most advanced robotic oncology OT"
                    value={captionEn}
                    onChange={(e) => setCaptionEn(e.target.value)}
                    className="text-xs h-8"
                  />
                </div>
              </TabsContent>

              <TabsContent value="hindi" className="space-y-3 pt-3">
                <div className="space-y-1">
                  <Label className="text-xs font-semibold">हिंदी ऑल्ट टेक्स्ट (Alt Text)</Label>
                  <Input
                    placeholder="e.g. सिनर्जी अस्पताल गोरखपुर का आधुनिक रोबोटिक सर्जरी विभाग"
                    value={altHi}
                    onChange={(e) => setAltHi(e.target.value)}
                    className="text-xs h-8"
                  />
                </div>
                <div className="space-y-1">
                  <Label className="text-xs font-semibold">हिंदी कैप्शन (Caption)</Label>
                  <Input
                    placeholder="e.g. पूर्वांचल का सबसे उन्नत कैंसर संस्थान"
                    value={captionHi}
                    onChange={(e) => setCaptionHi(e.target.value)}
                    className="text-xs h-8"
                  />
                </div>
              </TabsContent>
            </Tabs>

            <div className="space-y-1 pt-1">
              <Label className="text-xs font-semibold">Tags (comma separated)</Label>
              <Input
                placeholder="doctors, oncology, infrastructure, gorakhpur"
                value={tagsInput}
                onChange={(e) => setTagsInput(e.target.value)}
                className="text-xs h-8"
              />
            </div>

            <DialogFooter className="flex items-center justify-between sm:justify-between pt-4 border-t border-slate-100">
              <Button
                type="button"
                variant="ghost"
                onClick={() => setShowDeleteDialog(true)}
                className="text-xs text-rose-600 hover:text-rose-700 hover:bg-rose-50 gap-1.5"
              >
                <Trash2 className="w-3.5 h-3.5" /> Delete Asset
              </Button>

              <div className="flex gap-2">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setSelectedAsset(null)}
                  className="text-xs"
                >
                  Cancel
                </Button>
                <Button
                  type="button"
                  onClick={handleSaveAssetDetails}
                  disabled={savingDetails}
                  className="bg-primary hover:bg-primary/90 text-primary-foreground text-xs"
                >
                  {savingDetails ? (
                    <>
                      <Loader2 className="w-3.5 h-3.5 animate-spin mr-1.5" />
                      Saving...
                    </>
                  ) : (
                    "Save Metadata"
                  )}
                </Button>
              </div>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      )}

      {/* Upload Modal Dialog */}
      <Dialog
        open={showUploadModal}
        onOpenChange={(open) => {
          setShowUploadModal(open);
          if (!open) fetchAssets();
        }}
      >
        <DialogContent className="sm:max-w-xl">
          <DialogHeader>
            <DialogTitle className="text-base font-bold flex items-center gap-2">
              <Upload className="w-5 h-5 text-teal-700" />
              Upload Images &amp; Videos to ImageKit
            </DialogTitle>
            <DialogDescription className="text-xs text-slate-500">
              Files are automatically uploaded to your ImageKit CDN folder (/hospital-cms) and registered in the Media Vault.
            </DialogDescription>
          </DialogHeader>

          <div className="py-2">
            <ImageKitUploader
              multiple={true}
              folder="/hospital-cms"
              accept="image/*,video/*"
              label="Select or drag media files"
              helperText="Supported: JPG, PNG, WEBP, AVIF, GIF, SVG, MP4, WEBM, MOV (Max 50MB)"
              onChange={() => {
                fetchAssets();
              }}
            />
          </div>

          <DialogFooter>
            <Button
              type="button"
              onClick={() => {
                setShowUploadModal(false);
                fetchAssets();
              }}
              className="bg-primary hover:bg-primary/90 text-primary-foreground text-xs"
            >
              Done &amp; Refresh Vault
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Single Asset Delete Confirm Dialog */}
      <ConfirmDialog
        isOpen={showDeleteDialog}
        onClose={() => setShowDeleteDialog(false)}
        onConfirm={handleDeleteAsset}
        title="Delete Media Asset?"
        description={
          selectedAsset ? (
            <span>
              Are you sure you want to delete{" "}
              <strong className="text-foreground">{selectedAsset.titleEn || selectedAsset.fileName || "this asset"}</strong>?
              This file will be permanently removed from the hospital&apos;s ImageKit CDN vault and database. Any website pages referencing this image URL will fail to load it.
            </span>
          ) : (
            "Delete this media asset?"
          )
        }
        confirmLabel="Delete Asset"
        cancelLabel="Keep Asset"
        variant="destructive"
      />

      {/* Bulk Delete Confirm Dialog */}
      <ConfirmDialog
        isOpen={showBulkDeleteDialog}
        onClose={() => setShowBulkDeleteDialog(false)}
        onConfirm={handleBulkDelete}
        loading={bulkActionLoading}
        title="Permanently Delete Selected Assets?"
        description={
          <span>
            You are about to permanently delete{" "}
            <strong className="text-destructive font-bold">{selectedIds.length} media asset(s)</strong> from
            ImageKit CDN and MongoDB. This action cannot be undone.
          </span>
        }
        confirmLabel={`Delete ${selectedIds.length} Assets`}
        cancelLabel="Cancel"
        variant="destructive"
      />
    </div>
  );
}
