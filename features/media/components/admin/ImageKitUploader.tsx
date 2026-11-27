"use client";

import { useState, useRef, DragEvent, ChangeEvent } from "react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";
import {
  UploadCloud,
  X,
  RefreshCw,
  Image as ImageIcon,
  Video,
  FileText,
  Loader2,
  Trash2,
  CheckCircle2,
  ExternalLink,
  Copy,
  Link2,
} from "lucide-react";
import Image from "next/image";

export interface ImageKitItem {
  url: string;
  fileId?: string;
  name?: string;
  size?: number;
  fileType?: "image" | "video";
}

export interface ImageKitUploaderProps {
  /** Single URL/Item or Array of URLs/Items */
  value?: string | string[] | ImageKitItem | ImageKitItem[] | null;
  /** Callback returning updated value */
  onChange?: (val: any) => void;
  /** Whether multiple files can be uploaded */
  multiple?: boolean;
  /** File accept types: "image/*", "video/*", or "image/*,video/*" */
  accept?: string;
  /** Target folder in ImageKit, defaults to "/hospital-cms" */
  folder?: string;
  /** Label above the uploader */
  label?: string;
  /** Helper text below */
  helperText?: string;
  /** Maximum number of files in multiple mode */
  maxFiles?: number;
  /** Maximum file size in MB (defaults to 50MB) */
  maxSizeMB?: number;
  /** Compact UI mode */
  compact?: boolean;
  className?: string;
}

// Utility: Check if an item represents a video
export function isVideoAsset(item: string | ImageKitItem | undefined | null): boolean {
  if (!item) return false;
  if (typeof item !== "string" && item.fileType) {
    return item.fileType === "video";
  }
  const rawUrl = typeof item === "string" ? item : item.url || "";
  const cleanUrl = rawUrl.split("?")[0].toLowerCase();
  return /\.(mp4|webm|ogg|mov|m4v|mkv|avi)$/i.test(cleanUrl);
}

export function ImageKitUploader({
  value,
  onChange,
  multiple = false,
  accept = "image/*,video/*",
  folder = "/hospital-cms",
  label,
  helperText,
  maxFiles = 10,
  maxSizeMB = 50,
  compact = false,
  className = "",
}: ImageKitUploaderProps) {
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [currentFileName, setCurrentFileName] = useState("");
  const [isDragging, setIsDragging] = useState(false);
  const [showManualUrlInput, setShowManualUrlInput] = useState(false);
  const [manualUrl, setManualUrl] = useState("");

  const fileInputRef = useRef<HTMLInputElement>(null);
  const replaceIndexRef = useRef<number | null>(null);

  // Normalize value to array of items
  const getNormalizedItems = (): ImageKitItem[] => {
    if (!value) return [];
    if (Array.isArray(value)) {
      return value
        .map((item) => {
          if (!item) return null;
          if (typeof item === "string") {
            return {
              url: item,
              fileType: isVideoAsset(item) ? "video" : "image",
            } as ImageKitItem;
          }
          return {
            ...item,
            fileType: item.fileType || (isVideoAsset(item.url) ? "video" : "image"),
          } as ImageKitItem;
        })
        .filter(Boolean) as ImageKitItem[];
    }
    if (typeof value === "string") {
      return [
        {
          url: value,
          fileType: isVideoAsset(value) ? "video" : "image",
        },
      ];
    }
    return [
      {
        ...value,
        fileType: value.fileType || (isVideoAsset(value.url) ? "video" : "image"),
      },
    ];
  };

  const items = getNormalizedItems();

  // Helper to delete from ImageKit backend
  const deleteFromImageKit = async (identifier: string, explicitFileId?: string): Promise<boolean> => {
    if (!identifier && !explicitFileId) return false;
    try {
      const param = explicitFileId
        ? `fileId=${encodeURIComponent(explicitFileId)}`
        : identifier.startsWith("file_") ||
          (identifier.length > 20 && !identifier.startsWith("http"))
        ? `fileId=${encodeURIComponent(identifier)}`
        : `url=${encodeURIComponent(identifier)}`;

      const res = await fetch(`/api/admin/media?${param}`, { method: "DELETE" });
      return res.ok;
    } catch (err) {
      console.warn("Failed to delete from ImageKit:", err);
      return false;
    }
  };

  // Upload a single file via XHR with real-time progress
  const uploadSingleFile = (
    file: File,
    onProgress: (pct: number) => void
  ): Promise<ImageKitItem> => {
    return new Promise(async (resolve, reject) => {
      try {
        // Validate file size
        const fileSizeMB = file.size / (1024 * 1024);
        if (fileSizeMB > maxSizeMB) {
          throw new Error(
            `File "${file.name}" is ${fileSizeMB.toFixed(1)}MB. Max allowed size is ${maxSizeMB}MB.`
          );
        }

        // 1. Get secure upload signature
        const authRes = await fetch("/api/admin/media/auth");
        const authData = await authRes.json();
        if (!authRes.ok) {
          throw new Error(authData.error || "Failed to get upload signature");
        }

        const formData = new FormData();
        formData.append("file", file);
        formData.append("fileName", file.name);
        formData.append("publicKey", authData.publicKey);
        formData.append("signature", authData.signature);
        formData.append("expire", authData.expire);
        formData.append("token", authData.token);
        formData.append("folder", folder);

        const xhr = new XMLHttpRequest();
        xhr.open("POST", "https://upload.imagekit.io/api/v1/files/upload");

        xhr.upload.onprogress = (event) => {
          if (event.lengthComputable) {
            const percent = Math.round((event.loaded / event.total) * 100);
            onProgress(percent);
          }
        };

        xhr.onload = async () => {
          if (xhr.status >= 200 && xhr.status < 300) {
            try {
              const ikData = JSON.parse(xhr.responseText);
              const isVideo = file.type.startsWith("video") || isVideoAsset(ikData.url);

              // Register in database in background
              try {
                await fetch("/api/admin/media", {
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
                    tags: [isVideo ? "video" : "image", "cms-direct-upload"],
                  }),
                });
              } catch (dbErr) {
                console.warn("Database media registration error:", dbErr);
              }

              resolve({
                url: ikData.url,
                fileId: ikData.fileId,
                name: ikData.name,
                size: ikData.size,
                fileType: isVideo ? "video" : "image",
              });
            } catch (parseErr) {
              reject(new Error("Invalid response received from ImageKit"));
            }
          } else {
            try {
              const err = JSON.parse(xhr.responseText);
              reject(new Error(err.message || "Upload to ImageKit failed"));
            } catch {
              reject(new Error(`Upload failed with HTTP ${xhr.status}`));
            }
          }
        };

        xhr.onerror = () => reject(new Error("Network connection error to ImageKit CDN"));
        xhr.send(formData);
      } catch (err: any) {
        reject(err);
      }
    });
  };

  // Reusable file processing for input change or drag-and-drop
  const processFiles = async (files: FileList | File[]) => {
    const fileList = Array.from(files);
    if (fileList.length === 0) return;

    try {
      setUploading(true);

      // REPLACE MODE: If replacing a specific existing file
      if (replaceIndexRef.current !== null) {
        const replaceIdx = replaceIndexRef.current;
        const oldItem = items[replaceIdx];
        const newFile = fileList[0];

        setCurrentFileName(newFile.name);
        setProgress(0);

        // Delete old file from ImageKit in background if possible
        if (oldItem?.url || oldItem?.fileId) {
          deleteFromImageKit(oldItem.url, oldItem.fileId).catch(() => {});
        }

        const uploaded = await uploadSingleFile(newFile, (pct) => setProgress(pct));

        if (!multiple) {
          if (typeof value === "string") {
            onChange?.(uploaded.url);
          } else {
            onChange?.(uploaded);
          }
        } else {
          const updated = [...items];
          updated[replaceIdx] = uploaded;
          if (Array.isArray(value) && typeof value[0] === "string") {
            onChange?.(updated.map((i) => i.url));
          } else {
            onChange?.(updated);
          }
        }

        toast.success(`File replaced on ImageKit: ${newFile.name}`);
        replaceIndexRef.current = null;
      }
      // SINGLE MODE
      else if (!multiple) {
        const file = fileList[0];
        setCurrentFileName(file.name);
        setProgress(0);

        // If a previous single item exists, remove it from ImageKit
        if (items.length > 0 && (items[0]?.url || items[0]?.fileId)) {
          deleteFromImageKit(items[0].url, items[0].fileId).catch(() => {});
        }

        const uploaded = await uploadSingleFile(file, (pct) => setProgress(pct));

        if (typeof value === "string" || value === undefined || value === null) {
          onChange?.(uploaded.url);
        } else {
          onChange?.(uploaded);
        }

        toast.success(`Uploaded to ImageKit: ${file.name}`);
      }
      // MULTIPLE MODE
      else {
        const remainingCapacity = maxFiles - items.length;
        const filesToUpload = fileList.slice(0, remainingCapacity);

        if (filesToUpload.length < fileList.length) {
          toast.info(`Max limit is ${maxFiles} files. Uploading first ${filesToUpload.length}.`);
        }

        const newUploadedItems: ImageKitItem[] = [];

        for (let i = 0; i < filesToUpload.length; i++) {
          const file = filesToUpload[i];
          setCurrentFileName(`(${i + 1}/${filesToUpload.length}) ${file.name}`);
          setProgress(0);

          const uploaded = await uploadSingleFile(file, (pct) => setProgress(pct));
          newUploadedItems.push(uploaded);
        }

        const updated = [...items, ...newUploadedItems];
        if (Array.isArray(value) && typeof value[0] === "string") {
          onChange?.(updated.map((i) => i.url));
        } else {
          onChange?.(updated);
        }

        toast.success(`${newUploadedItems.length} file(s) uploaded to ImageKit!`);
      }
    } catch (err: any) {
      toast.error(err.message || "Failed to upload to ImageKit");
    } finally {
      setUploading(false);
      setProgress(0);
      setCurrentFileName("");
      replaceIndexRef.current = null;
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  const handleFilesSelected = (e: ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      processFiles(e.target.files);
    }
  };

  // Drag and Drop Handlers
  const handleDragOver = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    if (!uploading) setIsDragging(true);
  };

  const handleDragLeave = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  };

  const handleDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    if (!uploading && e.dataTransfer.files?.length) {
      processFiles(e.dataTransfer.files);
    }
  };

  // Trigger file replacement
  const handleTriggerReplace = (index: number) => {
    replaceIndexRef.current = index;
    fileInputRef.current?.click();
  };

  // Remove file from ImageKit and UI
  const handleRemove = async (index: number) => {
    const itemToRemove = items[index];
    if (!itemToRemove) return;

    try {
      toast.info("Deleting file from ImageKit...");
      await deleteFromImageKit(itemToRemove.url, itemToRemove.fileId);

      if (!multiple) {
        if (typeof value === "object" && value !== null && !Array.isArray(value)) {
          onChange?.(null);
        } else {
          onChange?.("");
        }
      } else {
        const updated = items.filter((_, idx) => idx !== index);
        if (Array.isArray(value) && typeof value[0] === "string") {
          onChange?.(updated.map((i) => i.url));
        } else {
          onChange?.(updated);
        }
      }

      toast.success("File deleted from ImageKit and database");
    } catch (err: any) {
      toast.error("Failed to delete file from ImageKit");
    }
  };

  const copyUrl = (url: string) => {
    navigator.clipboard.writeText(url);
    toast.success("ImageKit CDN URL copied to clipboard!");
  };

  // Handle manual URL addition
  const handleAddManualUrl = () => {
    if (!manualUrl.trim()) return;
    const isVid = isVideoAsset(manualUrl.trim());
    const newItem: ImageKitItem = {
      url: manualUrl.trim(),
      fileType: isVid ? "video" : "image",
      name: manualUrl.trim().split("/").pop() || "media-asset",
    };

    if (!multiple) {
      if (typeof value === "string" || value === undefined || value === null) {
        onChange?.(newItem.url);
      } else {
        onChange?.(newItem);
      }
    } else {
      const updated = [...items, newItem];
      if (Array.isArray(value) && typeof value[0] === "string") {
        onChange?.(updated.map((i) => i.url));
      } else {
        onChange?.(updated);
      }
    }

    setManualUrl("");
    setShowManualUrlInput(false);
    toast.success("Media URL linked successfully");
  };

  return (
    <div className={`w-full ${compact ? "space-y-1.5" : "space-y-2.5"} ${className}`}>
      {/* Hidden File Input */}
      <input
        ref={fileInputRef}
        type="file"
        accept={accept}
        multiple={multiple && replaceIndexRef.current === null}
        onChange={handleFilesSelected}
        className="hidden"
      />

      {/* Header Label & Manual Link Toggle */}
      <div className="flex items-center justify-between">
        {label && <Label className="text-xs font-bold text-slate-800 dark:text-slate-200">{label}</Label>}
        <div className="flex items-center gap-2 ml-auto">
          {items.length > 0 && multiple && (
            <span className="text-[10px] text-slate-400 dark:text-slate-500 font-medium">
              {items.length}/{maxFiles} files
            </span>
          )}
          <button
            type="button"
            onClick={() => setShowManualUrlInput(!showManualUrlInput)}
            className="text-[11px] text-teal-700 dark:text-teal-400 hover:text-teal-800 dark:hover:text-teal-300 flex items-center gap-1 font-medium transition-colors"
          >
            <Link2 className="w-3 h-3" />
            {showManualUrlInput ? "Hide Link" : "Paste URL"}
          </button>
        </div>
      </div>

      {/* Optional Manual URL Input */}
      {showManualUrlInput && (
        <div className="p-2.5 rounded-xl border border-teal-200 dark:border-teal-800/80 bg-teal-50/40 dark:bg-teal-950/40 flex items-center gap-2">
          <Input
            placeholder="https://ik.imagekit.io/synergycancer/..."
            value={manualUrl}
            onChange={(e) => setManualUrl(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                handleAddManualUrl();
              }
            }}
            className="text-xs h-8 bg-white dark:bg-slate-950 border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100 font-mono"
          />
          <Button
            type="button"
            size="sm"
            onClick={handleAddManualUrl}
            className="h-8 text-xs bg-primary hover:bg-primary/90 text-primary-foreground shrink-0"
          >
            Attach
          </Button>
        </div>
      )}

      {/* Uploader Dropzone */}
      {(!items.length || (multiple && items.length < maxFiles)) && (
        <div
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          onClick={() => {
            if (!uploading) {
              replaceIndexRef.current = null;
              fileInputRef.current?.click();
            }
          }}
          className={`border-2 border-dashed rounded-xl transition-all cursor-pointer text-center group ${
            isDragging
              ? "border-teal-500 bg-teal-50/60 dark:bg-teal-950/40 scale-[0.99] shadow-inner"
              : "border-slate-200 dark:border-slate-700 hover:border-teal-500 dark:hover:border-teal-400 hover:bg-teal-50/20 dark:hover:bg-teal-950/20"
          } ${compact ? "p-2.5 py-3" : "p-5"} ${
            uploading ? "opacity-60 pointer-events-none" : ""
          }`}
        >
          <div className={`flex flex-col items-center justify-center ${compact ? "space-y-1.5" : "space-y-2"}`}>
            <div
              className={`${compact ? "w-8 h-8 rounded-lg" : "w-10 h-10 rounded-xl"} flex items-center justify-center group-hover:scale-110 transition-transform shadow-xs ${
                isDragging
                  ? "bg-teal-600 text-white"
                  : "bg-primary/10 text-primary"
              }`}
            >
              <UploadCloud className={`${compact ? "w-4 h-4" : "w-5 h-5"}`} />
            </div>
            <div className="space-y-0.5">
              <p className={`${compact ? "text-[11px]" : "text-xs"} font-semibold text-slate-800 dark:text-slate-200`}>
                {isDragging ? "Drop files here to upload" : `Click to browse or drag & drop ${multiple ? "files" : "file"}`}
              </p>
              <p className={`${compact ? "text-[10px]" : "text-[11px]"} text-slate-400 dark:text-slate-500`}>
                ImageKit CDN Direct Upload • {accept.includes("video") ? "Images & Videos" : "Images only"} (Max {maxSizeMB}MB)
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Live Upload Progress Bar */}
      {uploading && (
        <div className="p-3 rounded-xl border border-teal-200 dark:border-teal-800 bg-teal-50/50 dark:bg-teal-950/40 space-y-2 animate-in fade-in">
          <div className="flex items-center justify-between text-xs font-semibold text-teal-900 dark:text-teal-200">
            <div className="flex items-center gap-2 truncate">
              <Loader2 className="w-3.5 h-3.5 animate-spin text-teal-700 dark:text-teal-400 shrink-0" />
              <span className="truncate">{currentFileName || "Uploading to ImageKit CDN..."}</span>
            </div>
            <span className="font-mono text-teal-800 dark:text-teal-300 shrink-0">{progress}%</span>
          </div>
          {/* Progress track */}
          <div className="w-full bg-teal-100 dark:bg-teal-900 rounded-full h-1.5 overflow-hidden">
            <div
              className="bg-teal-600 h-1.5 rounded-full transition-all duration-150 ease-out"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>
      )}

      {/* Previews List / Grid */}
      {items.length > 0 && (
        <div
          className={
            multiple
              ? "grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3"
              : "space-y-2"
          }
        >
          {items.map((item, idx) => {
            const isVideo = isVideoAsset(item);

            return (
              <div
                key={idx}
                className={`${compact ? "p-2 rounded-lg space-y-2" : "p-3 rounded-xl space-y-2.5"} border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-xs relative group hover:border-slate-300 dark:hover:border-slate-700 transition-colors`}
              >
                {/* Visual Media Container */}
                <div className={`relative aspect-video ${compact ? "max-h-36 sm:max-h-40" : "max-h-56"} w-full rounded-lg overflow-hidden bg-slate-100 dark:bg-slate-950 border border-slate-200/80 dark:border-slate-800 flex items-center justify-center`}>
                  {isVideo ? (
                    <video
                      src={item.url}
                      controls
                      preload="metadata"
                      className="w-full h-full object-contain bg-black"
                    />
                  ) : item.url ? (
                    <Image
                      src={item.url}
                      alt={item.name || "ImageKit asset"}
                      fill
                      unoptimized
                      sizes="320px"
                      className="object-cover"
                    />
                  ) : (
                    <ImageIcon className="w-8 h-8 text-slate-300 dark:text-slate-600" />
                  )}

                  {/* Badge */}
                  <div className="absolute top-1.5 left-1.5 flex items-center gap-1 pointer-events-none">
                    <Badge className={`bg-slate-900/80 text-white backdrop-blur-xs ${compact ? "text-[9px] px-1 py-0" : "text-[10px] px-1.5 py-0"} uppercase`}>
                      {isVideo ? "VIDEO" : "IMAGE"}
                    </Badge>
                  </div>

                  {/* Direct external link */}
                  <a
                    href={item.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`absolute top-1.5 right-1.5 ${compact ? "w-5 h-5" : "w-6 h-6"} rounded-md bg-background/90 text-foreground hover:text-primary flex items-center justify-center shadow-xs transition-colors`}
                    title="Open original file"
                  >
                    <ExternalLink className={`${compact ? "w-3 h-3" : "w-3.5 h-3.5"}`} />
                  </a>
                </div>

                {/* Info & URL Bar */}
                <div className="flex items-center justify-between gap-2 text-xs">
                  <div className="min-w-0 flex-1">
                    <p className={`${compact ? "text-[10px]" : "text-[11px]"} font-mono text-slate-600 dark:text-slate-400 truncate`} title={item.url}>
                      {item.url}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => copyUrl(item.url)}
                    className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 p-1 rounded transition-colors"
                    title="Copy URL"
                  >
                    <Copy className={`${compact ? "w-3 h-3" : "w-3.5 h-3.5"}`} />
                  </button>
                </div>

                {/* Action Controls: Replace and Remove */}
                <div className="flex items-center gap-2 pt-1 border-t border-slate-100 dark:border-slate-800">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => handleTriggerReplace(idx)}
                    disabled={uploading}
                    className={`flex-1 ${compact ? "text-[10px] h-6.5" : "text-[11px] h-7"} gap-1 text-foreground hover:text-primary border-border`}
                  >
                    <RefreshCw className={`${compact ? "w-2.5 h-2.5" : "w-3 h-3"}`} />
                    Replace
                  </Button>

                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => handleRemove(idx)}
                    disabled={uploading}
                    className={`${compact ? "text-[10px] h-6.5" : "text-[11px] h-7"} gap-1 text-rose-600 dark:text-rose-400 hover:text-rose-700 dark:hover:text-rose-300 hover:bg-rose-50 dark:hover:bg-rose-950/40 border-rose-200 dark:border-rose-900/50`}
                  >
                    <Trash2 className={`${compact ? "w-2.5 h-2.5" : "w-3 h-3"}`} />
                    Remove
                  </Button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Helper Text */}
      {helperText && <p className="text-[11px] text-slate-400 dark:text-slate-500">{helperText}</p>}
    </div>
  );
}

export default ImageKitUploader;
