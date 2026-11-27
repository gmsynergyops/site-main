"use client";

import { useState, useEffect } from "react";
import Image from "next/image";
import {
  MessageSquareQuote,
  Plus,
  Search,
  Edit3,
  Trash2,
  Video,
  FileText,
  Star,
  Loader2,
  X,
  Save,
  Play,
  CheckCircle2,
  Filter,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ImageKitUploader } from "@features/media/components/admin/ImageKitUploader";
import { VideoPlayerModal } from "@features/media-center/components/VideoPlayerModal";
import { toast } from "sonner";
import { ConfirmDialog } from "@shared/components/admin/confirm-dialog";
import { AdminSearchInput } from "@shared/components/admin/admin-search-input";

interface TestimonialItem {
  _id?: string;
  type: "written" | "video";
  patientNameEn: string;
  patientNameHi: string;
  storyEn?: string;
  storyHi?: string;
  videoTitleEn?: string;
  videoTitleHi?: string;
  image: string;
  videoUrl?: string;
  rating: number;
  treatmentEn?: string;
  treatmentHi?: string;
  locationEn?: string;
  locationHi?: string;
  order: number;
  isFeatured: boolean;
  isActive: boolean;
}

const EMPTY_TESTIMONIAL: TestimonialItem = {
  type: "written",
  patientNameEn: "",
  patientNameHi: "",
  storyEn: "",
  storyHi: "",
  videoTitleEn: "",
  videoTitleHi: "",
  image: "",
  videoUrl: "",
  rating: 5,
  treatmentEn: "Comprehensive Cancer Care",
  treatmentHi: "कैंसर एवं सुपर-स्पेशलिटी उपचार",
  locationEn: "Gorakhpur",
  locationHi: "गोरखपुर",
  order: 1,
  isFeatured: true,
  isActive: true,
};

export default function TestimonialsAdminPage() {
  const [testimonials, setTestimonials] = useState<TestimonialItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState<"all" | "written" | "video">("all");
  const [selectedItem, setSelectedItem] = useState<TestimonialItem | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [activeModalTab, setActiveModalTab] = useState<"en" | "hi">("en");
  const [deleteTargetTestimonial, setDeleteTargetTestimonial] = useState<{ id: string; name: string } | null>(null);

  // Video preview modal
  const [previewVideo, setPreviewVideo] = useState<{ url: string; title: string } | null>(null);

  const loadTestimonials = async () => {
    try {
      setLoading(true);
      const res = await fetch("/api/admin/testimonials");
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setTestimonials(data.testimonials || []);
    } catch (err: any) {
      toast.error(err.message || "Failed to load testimonials");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadTestimonials();
  }, []);

  const handleOpenAdd = (defaultType: "written" | "video" = "written") => {
    setSelectedItem({
      ...EMPTY_TESTIMONIAL,
      type: defaultType,
      order: testimonials.length + 1,
    });
    setActiveModalTab("en");
    setIsModalOpen(true);
  };

  const handleOpenEdit = (item: TestimonialItem) => {
    setSelectedItem({ ...item });
    setActiveModalTab("en");
    setIsModalOpen(true);
  };

  const handleSave = async () => {
    if (!selectedItem) return;
    if (!selectedItem.patientNameEn.trim() || !selectedItem.patientNameHi.trim()) {
      toast.error("Patient name in both English and Hindi is required.");
      return;
    }
    if (selectedItem.type === "video") {
      if (!selectedItem.image) {
        toast.error("Please upload a video poster thumbnail image.");
        return;
      }
      if (!selectedItem.videoUrl) {
        toast.error("Video file URL is required for video testimonials.");
        return;
      }
    } else {
      if (!selectedItem.storyEn?.trim() || !selectedItem.storyHi?.trim()) {
        toast.error("Written patient review in both English and Hindi is required.");
        return;
      }
    }

    try {
      setSaving(true);
      const payload = {
        ...selectedItem,
        image: selectedItem.type === "written" ? "" : selectedItem.image,
        storyEn: selectedItem.type === "video" ? "" : selectedItem.storyEn,
        storyHi: selectedItem.type === "video" ? "" : selectedItem.storyHi,
      };

      const res = await fetch("/api/admin/testimonials", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);

      toast.success("Patient testimonial saved & published successfully!");
      setIsModalOpen(false);
      setSelectedItem(null);
      loadTestimonials();
    } catch (err: any) {
      toast.error(err.message || "Failed to save testimonial");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string, name: string) => {
    try {
      const res = await fetch(`/api/admin/testimonials?id=${id}`, {
        method: "DELETE",
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      toast.success(`Testimonial of "${name}" deleted`);
      setDeleteTargetTestimonial(null);
      loadTestimonials();
    } catch (err: any) {
      toast.error(err.message || "Failed to delete testimonial");
    }
  };

  const filteredItems = testimonials.filter((t) => {
    const matchesSearch =
      t.patientNameEn.toLowerCase().includes(search.toLowerCase()) ||
      t.patientNameHi.includes(search) ||
      (t.treatmentEn && t.treatmentEn.toLowerCase().includes(search.toLowerCase()));

    const matchesType = typeFilter === "all" || t.type === typeFilter;
    return matchesSearch && matchesType;
  });

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-16">
      {/* Top Header */}
      <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="p-2 rounded-xl bg-teal-50 dark:bg-teal-950/60 text-teal-700 dark:text-teal-400">
              <MessageSquareQuote className="w-5 h-5" />
            </span>
            <div>
              <h1 className="text-xl font-bold text-slate-900 dark:text-slate-100 tracking-tight">
                Patient Testimonials Management
              </h1>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Manage patient recovery stories, written reviews, and direct video testimonial reels.
              </p>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Button
            onClick={() => handleOpenAdd("written")}
            variant="outline"
            className="text-xs gap-1.5 border-slate-300 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            <FileText className="w-4 h-4 text-slate-600 dark:text-slate-400" /> Add Written Story
          </Button>
          <Button
            onClick={() => handleOpenAdd("video")}
            className="bg-teal-700 hover:bg-teal-800 text-white text-xs gap-1.5 shadow-sm"
          >
            <Video className="w-4 h-4" /> Add Video Reel
          </Button>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white dark:bg-slate-900 p-4 rounded-xl border border-slate-200 dark:border-slate-800 shadow-xs flex flex-col sm:flex-row items-center justify-between gap-3">
        <div className="flex flex-col sm:flex-row items-center gap-3 w-full sm:w-auto">
          <AdminSearchInput
            value={search}
            onChange={setSearch}
            placeholder="Search by patient name or treatment..."
            label="Search patient testimonials by name or treatment"
            className="w-full sm:w-80"
          />

          <div className="flex items-center bg-slate-100 dark:bg-slate-800 p-1 rounded-lg w-full sm:w-auto">
            <button
              onClick={() => setTypeFilter("all")}
              className={`px-3 py-1 text-xs rounded-md font-medium transition-all ${
                typeFilter === "all" ? "bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs" : "text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
              }`}
            >
              All ({testimonials.length})
            </button>
            <button
              onClick={() => setTypeFilter("written")}
              className={`px-3 py-1 text-xs rounded-md font-medium transition-all ${
                typeFilter === "written" ? "bg-white dark:bg-slate-900 text-teal-800 dark:text-teal-400 shadow-xs" : "text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
              }`}
            >
              Written ({testimonials.filter((t) => t.type === "written").length})
            </button>
            <button
              onClick={() => setTypeFilter("video")}
              className={`px-3 py-1 text-xs rounded-md font-medium transition-all ${
                typeFilter === "video" ? "bg-white dark:bg-slate-900 text-indigo-800 dark:text-indigo-400 shadow-xs" : "text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
              }`}
            >
              Videos ({testimonials.filter((t) => t.type === "video").length})
            </button>
          </div>
        </div>

        <div className="text-xs text-slate-500 dark:text-slate-400">
          Showing <strong>{filteredItems.length}</strong> items
        </div>
      </div>

      {/* Grid of Testimonials */}
      {loading ? (
        <div className="flex flex-col items-center justify-center py-24 space-y-3">
          <Loader2 className="w-8 h-8 animate-spin text-teal-600" />
          <p className="text-xs text-slate-500 dark:text-slate-400">Loading patient testimonials...</p>
        </div>
      ) : filteredItems.length === 0 ? (
        <Card className="rounded-2xl border-dashed border-2 p-12 text-center bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800">
          <MessageSquareQuote className="w-12 h-12 text-slate-300 dark:text-slate-600 mx-auto mb-3" />
          <h3 className="text-sm font-semibold text-slate-700 dark:text-slate-300">No testimonials found</h3>
          <p className="text-xs text-slate-400 dark:text-slate-500 mt-1">Add a new written review or video testimonial reel.</p>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredItems.map((item, index) => (
            <Card
              key={item._id || index}
              className="rounded-2xl border-slate-200 dark:border-slate-800 shadow-xs overflow-hidden flex flex-col justify-between hover:shadow-md hover:border-teal-300 dark:hover:border-teal-700 transition-all group bg-white dark:bg-slate-900"
            >
              <div>
                {item.type === "video" ? (
                  /* Visual Thumbnail for Video Reels */
                  <div className="relative aspect-video sm:aspect-16/10 bg-slate-100 dark:bg-slate-800 overflow-hidden">
                    <Image
                      src={item.image || "/fallback-image.webp"}
                      alt={item.patientNameEn}
                      fill
                      className="object-cover group-hover:scale-105 transition-transform duration-500"
                      unoptimized
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />

                    {/* Top Badges */}
                    <div className="absolute top-3 inset-x-3 flex items-center justify-between">
                      <Badge className="bg-indigo-600/90 text-white text-[10px] gap-1 backdrop-blur-md">
                        <Video className="w-3 h-3" /> Video Reel
                      </Badge>

                      {item.isActive ? (
                        <Badge className="bg-emerald-600/90 text-white text-[10px]">Active</Badge>
                      ) : (
                        <Badge className="bg-slate-600/90 text-white text-[10px]">Hidden</Badge>
                      )}
                    </div>

                    {/* Play button overlay for video */}
                    {item.videoUrl && (
                      <button
                        onClick={() =>
                          setPreviewVideo({
                            url: item.videoUrl!,
                            title: item.videoTitleEn || item.patientNameEn,
                          })
                        }
                        className="absolute inset-0 m-auto size-12 rounded-full bg-white/90 text-teal-800 flex items-center justify-center shadow-lg group-hover:scale-110 group-hover:bg-teal-600 group-hover:text-white transition-all cursor-pointer"
                        title="Preview Video"
                      >
                        <Play className="size-5 ml-0.5 fill-current" />
                      </button>
                    )}

                    {/* Patient Name at bottom of image */}
                    <div className="absolute bottom-3 inset-x-3 text-white">
                      <h3 className="font-bold text-sm sm:text-base line-clamp-1">{item.patientNameEn}</h3>
                      <p className="text-xs text-slate-200 line-clamp-1">{item.patientNameHi}</p>
                    </div>
                  </div>
                ) : (
                  /* Written Story Header (No Image Required) */
                  <div className="p-4 bg-muted/30 border-b border-border/60">
                    <div className="flex items-center justify-between mb-2.5">
                      <Badge className="bg-teal-600/90 text-white text-[10px] gap-1">
                        <FileText className="w-3 h-3" /> Written Story
                      </Badge>

                      {item.isActive ? (
                        <Badge className="bg-emerald-600/90 text-white text-[10px]">Active</Badge>
                      ) : (
                        <Badge className="bg-slate-600/90 text-white text-[10px]">Hidden</Badge>
                      )}
                    </div>
                    <div>
                      <h3 className="font-bold text-base text-foreground line-clamp-1">{item.patientNameEn}</h3>
                      <p className="text-xs text-muted-foreground line-clamp-1">{item.patientNameHi}</p>
                    </div>
                  </div>
                )}

                {/* Content details */}
                <div className="p-4 space-y-2.5">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-semibold text-teal-700 dark:text-teal-400 line-clamp-1">
                      {item.treatmentEn || "Oncology Care"}
                    </span>
                    <div className="flex items-center text-amber-500 text-xs">
                      {Array.from({ length: item.rating || 5 }).map((_, i) => (
                        <Star key={i} className="size-3 fill-amber-400 text-amber-400" />
                      ))}
                    </div>
                  </div>

                  {item.type === "written" ? (
                    <p className="text-xs text-slate-600 dark:text-slate-300 line-clamp-3 leading-relaxed bg-slate-50 dark:bg-slate-800/60 p-2.5 rounded-xl border border-slate-100 dark:border-slate-700/60 italic">
                      &ldquo;{item.storyEn}&rdquo;
                    </p>
                  ) : (
                    <div className="bg-indigo-50/50 dark:bg-indigo-950/40 p-2.5 rounded-xl border border-indigo-100 dark:border-indigo-900/60 text-xs space-y-1">
                      <p className="font-semibold text-indigo-900 dark:text-indigo-200 line-clamp-1">
                        {item.videoTitleEn || "Patient Video Reel"}
                      </p>
                      <p className="text-[11px] text-indigo-700 dark:text-indigo-400 line-clamp-1 font-mono">
                        {item.videoUrl}
                      </p>
                    </div>
                  )}

                  <div className="text-[11px] text-slate-400 dark:text-slate-500 flex items-center justify-between pt-1">
                    <span>Location: {item.locationEn || "Eastern UP"}</span>
                    <span>Order: #{item.order}</span>
                  </div>
                </div>
              </div>

              {/* Actions Footer */}
              <div className="p-4 pt-0 border-t border-slate-100 dark:border-slate-800 flex items-center justify-end gap-2 bg-slate-50/50 dark:bg-slate-900/80">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handleOpenEdit(item)}
                  className="text-xs h-8 gap-1 border-slate-300 dark:border-slate-700 dark:text-slate-200 hover:bg-teal-50 dark:hover:bg-teal-950/50 hover:text-teal-700 dark:hover:text-teal-300"
                >
                  <Edit3 className="w-3.5 h-3.5" /> Edit
                </Button>
                {item._id && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setDeleteTargetTestimonial({ id: item._id!, name: item.patientNameEn })}
                    aria-label={`Delete testimonial of ${item.patientNameEn}`}
                    className="text-xs h-8 text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 hover:text-rose-700 p-2"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </Button>
                )}
              </div>
            </Card>
          ))}
        </div>
      )}

      {/* Video Modal Preview */}
      {previewVideo && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <div className="bg-black rounded-2xl overflow-hidden max-w-2xl w-full border border-slate-700 relative">
            <button
              type="button"
              onClick={() => setPreviewVideo(null)}
              aria-label="Close video preview"
              className="absolute top-3 right-3 z-10 p-2 rounded-full min-h-[44px] min-w-[44px] flex items-center justify-center bg-black/60 text-white hover:bg-black/90 focus-visible:ring-2 focus-visible:ring-primary focus-visible:outline-hidden"
            >
              <X className="w-4 h-4" />
            </button>
            <div className="p-3 bg-neutral-900 text-white text-xs font-semibold">
              {previewVideo.title}
            </div>
            <video src={previewVideo.url} controls autoPlay className="w-full max-h-[70vh] bg-black" />
          </div>
        </div>
      )}

      {/* Edit / Add Testimonial Modal */}
      {isModalOpen && selectedItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-white dark:bg-slate-900 w-full max-w-3xl max-h-[92vh] rounded-2xl shadow-2xl flex flex-col overflow-hidden border border-slate-200 dark:border-slate-800">
            {/* Header */}
            <div className="p-5 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between bg-slate-50/70 dark:bg-slate-800/60">
              <div className="flex items-center gap-3">
                <span className="p-2 rounded-xl bg-teal-100 dark:bg-teal-950/60 text-teal-800 dark:text-teal-400">
                  <MessageSquareQuote className="w-5 h-5" />
                </span>
                <div>
                  <h3 className="font-bold text-base text-slate-900 dark:text-slate-100">
                    {selectedItem._id ? `Edit Testimonial` : "Add Patient Testimonial"}
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Manage patient reviews, treatment details, and video reels.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                aria-label="Close testimonial dialog"
                className="p-1.5 rounded-lg min-h-[44px] min-w-[44px] sm:min-h-[36px] sm:min-w-[36px] flex items-center justify-center text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors focus-visible:ring-2 focus-visible:ring-primary focus-visible:outline-hidden"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Scrollable Form Body */}
            <div className="p-6 overflow-y-auto space-y-6">
              {/* Type Switcher & Order */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 p-4 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-700/60">
                <div className="space-y-1">
                  <Label className="text-xs font-semibold text-slate-700 dark:text-slate-200">Testimonial Format</Label>
                  <div className="grid grid-cols-2 gap-1 bg-white dark:bg-slate-900 p-1 rounded-lg border border-slate-200 dark:border-slate-700">
                    <button
                      type="button"
                      onClick={() => setSelectedItem({ ...selectedItem, type: "written" })}
                      className={`text-xs py-1.5 rounded-md font-medium flex items-center justify-center gap-1 transition-all ${
                        selectedItem.type === "written"
                          ? "bg-teal-700 text-white shadow-xs"
                          : "text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800"
                      }`}
                    >
                      <FileText className="w-3.5 h-3.5" /> Written
                    </button>
                    <button
                      type="button"
                      onClick={() => setSelectedItem({ ...selectedItem, type: "video" })}
                      className={`text-xs py-1.5 rounded-md font-medium flex items-center justify-center gap-1 transition-all ${
                        selectedItem.type === "video"
                          ? "bg-indigo-700 text-white shadow-xs"
                          : "text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800"
                      }`}
                    >
                      <Video className="w-3.5 h-3.5" /> Video Reel
                    </button>
                  </div>
                </div>

                <div className="space-y-1">
                  <Label className="text-xs font-semibold text-slate-700 dark:text-slate-200">Star Rating</Label>
                  <select
                    value={selectedItem.rating || 5}
                    onChange={(e) =>
                      setSelectedItem({ ...selectedItem, rating: parseInt(e.target.value) || 5 })
                    }
                    className="w-full text-xs h-9 rounded-md border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 px-2"
                  >
                    <option value="5">⭐⭐⭐⭐⭐ (5 Stars)</option>
                    <option value="4">⭐⭐⭐⭐ (4 Stars)</option>
                    <option value="3">⭐⭐⭐ (3 Stars)</option>
                  </select>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div className="space-y-1">
                    <Label className="text-xs font-semibold text-slate-700 dark:text-slate-200">Order</Label>
                    <Input
                      type="number"
                      value={selectedItem.order}
                      onChange={(e) =>
                        setSelectedItem({ ...selectedItem, order: parseInt(e.target.value) || 0 })
                      }
                      className="text-xs h-9 bg-white dark:bg-slate-950 border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100"
                    />
                  </div>
                  <div className="space-y-1">
                    <Label className="text-xs font-semibold text-slate-700 dark:text-slate-200">Status</Label>
                    <select
                      value={selectedItem.isActive ? "true" : "false"}
                      onChange={(e) =>
                        setSelectedItem({ ...selectedItem, isActive: e.target.value === "true" })
                      }
                      className="w-full text-xs h-9 rounded-md border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 px-2"
                    >
                      <option value="true">Active</option>
                      <option value="false">Hidden</option>
                    </select>
                  </div>
                </div>
              </div>

              {/* Media Section: Only for Video Reels */}
              {selectedItem.type === "video" && (
                <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-700/60 bg-white dark:bg-slate-800/40 space-y-4">
                  <span className="text-xs font-bold text-slate-800 dark:text-slate-200">Video Media Assets</span>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <ImageKitUploader
                        label="Video Poster / Thumbnail Image *"
                        value={selectedItem.image}
                        onChange={(val) => {
                          const url = typeof val === "string" ? val : val?.url || "";
                          setSelectedItem({ ...selectedItem, image: url });
                        }}
                        folder="/hospital-cms/testimonials"
                        accept="image/*"
                        helperText="Video preview thumbnail image"
                        compact={true}
                      />
                    </div>

                    <div>
                      <ImageKitUploader
                        label="Direct Video File (Plays on click) *"
                        value={selectedItem.videoUrl || ""}
                        onChange={(val) => {
                          const url = typeof val === "string" ? val : val?.url || "";
                          setSelectedItem({ ...selectedItem, videoUrl: url });
                        }}
                        folder="/hospital-cms/testimonials"
                        accept="video/*"
                        helperText="Upload .mp4 / .webm video testimonial"
                        compact={true}
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* Language Switch Tabs for Text Fields */}
              <Tabs value={activeModalTab} onValueChange={(v) => setActiveModalTab(v as any)}>
                <TabsList className="bg-slate-100 dark:bg-slate-800 p-1">
                  <TabsTrigger value="en" className="text-xs gap-1.5 data-[state=active]:bg-white dark:data-[state=active]:bg-slate-900 dark:data-[state=active]:text-white dark:text-slate-400">
                    <span>🇬🇧</span> English Details
                  </TabsTrigger>
                  <TabsTrigger value="hi" className="text-xs gap-1.5 data-[state=active]:bg-white dark:data-[state=active]:bg-slate-900 dark:data-[state=active]:text-white dark:text-slate-400">
                    <span>🇮🇳</span> Hindi Details (हिन्दी)
                  </TabsTrigger>
                </TabsList>

                <TabsContent value="en" className="space-y-4 pt-3">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <Label className="text-xs font-semibold text-slate-700 dark:text-slate-200">Patient Full Name (EN)</Label>
                      <Input
                        value={selectedItem.patientNameEn}
                        onChange={(e) =>
                          setSelectedItem({ ...selectedItem, patientNameEn: e.target.value })
                        }
                        placeholder="e.g. Mohammad Waris Ali"
                        className="text-xs h-8 bg-white dark:bg-slate-950 border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100"
                      />
                    </div>

                    <div className="space-y-1">
                      <Label className="text-xs font-semibold text-slate-700 dark:text-slate-200">Treatment / Procedure (EN)</Label>
                      <Input
                        value={selectedItem.treatmentEn || ""}
                        onChange={(e) =>
                          setSelectedItem({ ...selectedItem, treatmentEn: e.target.value })
                        }
                        placeholder="e.g. Gastrointestinal Onco-Surgery"
                        className="text-xs h-8 bg-white dark:bg-slate-950 border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100"
                      />
                    </div>
                  </div>

                  <div className="space-y-1">
                    <Label className="text-xs font-semibold text-slate-700 dark:text-slate-200">Patient City / Location (EN)</Label>
                    <Input
                      value={selectedItem.locationEn || ""}
                      onChange={(e) =>
                        setSelectedItem({ ...selectedItem, locationEn: e.target.value })
                      }
                      placeholder="e.g. Gorakhpur / Deoria"
                      className="text-xs h-8 max-w-xs bg-white dark:bg-slate-950 border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100"
                    />
                  </div>

                  {selectedItem.type === "written" ? (
                    <div className="space-y-1">
                      <Label className="text-xs font-semibold text-slate-700 dark:text-slate-200">Patient Story / Review (EN)</Label>
                      <Textarea
                        rows={4}
                        value={selectedItem.storyEn || ""}
                        onChange={(e) =>
                          setSelectedItem({ ...selectedItem, storyEn: e.target.value })
                        }
                        placeholder="Patient's experience, treatment success, and appreciation..."
                        className="text-xs bg-white dark:bg-slate-950 border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100"
                      />
                    </div>
                  ) : (
                    <div className="space-y-1">
                      <Label className="text-xs font-semibold text-slate-700 dark:text-slate-200">Video Title / Reel Caption (EN)</Label>
                      <Input
                        value={selectedItem.videoTitleEn || ""}
                        onChange={(e) =>
                          setSelectedItem({ ...selectedItem, videoTitleEn: e.target.value })
                        }
                        placeholder="e.g. Overcoming Head & Neck Cancer: Patient Recovery Journey"
                        className="text-xs h-8 bg-white dark:bg-slate-950 border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100"
                      />
                    </div>
                  )}
                </TabsContent>

                <TabsContent value="hi" className="space-y-4 pt-3">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <Label className="text-xs font-semibold text-slate-700 dark:text-slate-200">Patient Full Name (HI)</Label>
                      <Input
                        value={selectedItem.patientNameHi}
                        onChange={(e) =>
                          setSelectedItem({ ...selectedItem, patientNameHi: e.target.value })
                        }
                        placeholder="उदा. मोहम्मद वारिस अली"
                        className="text-xs h-8 bg-white dark:bg-slate-950 border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100"
                      />
                    </div>

                    <div className="space-y-1">
                      <Label className="text-xs font-semibold text-slate-700 dark:text-slate-200">Treatment / Procedure (HI)</Label>
                      <Input
                        value={selectedItem.treatmentHi || ""}
                        onChange={(e) =>
                          setSelectedItem({ ...selectedItem, treatmentHi: e.target.value })
                        }
                        placeholder="उदा. गैस्ट्रोइंटेस्टाइनल ऑनको-सर्जरी"
                        className="text-xs h-8 bg-white dark:bg-slate-950 border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100"
                      />
                    </div>
                  </div>

                  <div className="space-y-1">
                    <Label className="text-xs font-semibold text-slate-700 dark:text-slate-200">Patient City / Location (HI)</Label>
                    <Input
                      value={selectedItem.locationHi || ""}
                      onChange={(e) =>
                        setSelectedItem({ ...selectedItem, locationHi: e.target.value })
                      }
                      placeholder="उदा. गोरखपुर / देवरिया"
                      className="text-xs h-8 max-w-xs bg-white dark:bg-slate-950 border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100"
                    />
                  </div>

                  {selectedItem.type === "written" ? (
                    <div className="space-y-1">
                      <Label className="text-xs font-semibold text-slate-700 dark:text-slate-200">Patient Story / Review (HI)</Label>
                      <Textarea
                        rows={4}
                        value={selectedItem.storyHi || ""}
                        onChange={(e) =>
                          setSelectedItem({ ...selectedItem, storyHi: e.target.value })
                        }
                        placeholder="मरीज का अनुभव, उपचार में सफलता और डॉक्टरों के प्रति आभार..."
                        className="text-xs bg-white dark:bg-slate-950 border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100"
                      />
                    </div>
                  ) : (
                    <div className="space-y-1">
                      <Label className="text-xs font-semibold text-slate-700 dark:text-slate-200">Video Title / Reel Caption (HI)</Label>
                      <Input
                        value={selectedItem.videoTitleHi || ""}
                        onChange={(e) =>
                          setSelectedItem({ ...selectedItem, videoTitleHi: e.target.value })
                        }
                        placeholder="उदा. सिर और गर्दन के कैंसर पर विजय: मरीज के स्वास्थ्य लाभ की कहानी"
                        className="text-xs h-8 bg-white dark:bg-slate-950 border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100"
                      />
                    </div>
                  )}
                </TabsContent>
              </Tabs>
            </div>

            {/* Footer */}
            <div className="p-4 border-t border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/60 flex items-center justify-end gap-3">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setIsModalOpen(false)}
                className="text-xs border-slate-300 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
              >
                Cancel
              </Button>
              <Button
                size="sm"
                onClick={handleSave}
                disabled={saving}
                className="bg-teal-700 hover:bg-teal-800 text-white text-xs gap-1.5"
              >
                {saving ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" /> Saving Testimonial...
                  </>
                ) : (
                  <>
                    <Save className="w-3.5 h-3.5" /> Save &amp; Publish Testimonial
                  </>
                )}
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Testimonial Confirm Dialog */}
      <ConfirmDialog
        open={Boolean(deleteTargetTestimonial)}
        onOpenChange={(open) => !open && setDeleteTargetTestimonial(null)}
        onConfirm={async () => {
          if (deleteTargetTestimonial) {
            await handleDelete(deleteTargetTestimonial.id, deleteTargetTestimonial.name);
          }
        }}
        title="Delete Patient Testimonial?"
        description={
          deleteTargetTestimonial
            ? `Are you sure you want to permanently delete the testimonial of "${deleteTargetTestimonial.name}"? This patient review, story, and linked media will be permanently removed.`
            : "Delete this testimonial?"
        }
        confirmText="Delete Testimonial"
        cancelText="Keep Testimonial"
        variant="destructive"
      />
    </div>
  );
}
