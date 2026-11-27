"use client";

import { useState, useEffect } from "react";
import { Image as ImageIcon, Video, AlertCircle, ExternalLink } from "lucide-react";

interface ImageThumbnailPreviewProps {
  src?: string | null;
  alt?: string;
  className?: string;
  size?: "xs" | "sm" | "md";
}

export function ImageThumbnailPreview({
  src,
  alt = "preview",
  className = "",
  size = "sm",
}: ImageThumbnailPreviewProps) {
  const [error, setError] = useState(false);

  useEffect(() => {
    setError(false);
  }, [src]);

  if (!src || typeof src !== "string" || !src.trim()) {
    return null;
  }

  const cleanSrc = src.trim();
  const isVideo = /\.(mp4|webm|ogg|mov|m4v)$/i.test(cleanSrc.split("?")[0]);

  const sizeClasses = {
    xs: "w-7 h-7 min-w-[28px]",
    sm: "w-9 h-9 min-w-[36px]",
    md: "w-12 h-12 min-w-[48px]",
  }[size];

  if (isVideo) {
    return (
      <div
        className={`relative ${sizeClasses} rounded-lg border border-border/70 bg-muted/60 flex items-center justify-center shrink-0 text-muted-foreground group ${className}`}
        title={`Video asset: ${cleanSrc}`}
      >
        <Video className="w-4 h-4 text-primary" />
        <a
          href={cleanSrc}
          target="_blank"
          rel="noopener noreferrer"
          className="absolute inset-0 flex items-center justify-center bg-black/50 text-white opacity-0 group-hover:opacity-100 transition-opacity rounded-lg"
          title="Open video in new tab"
        >
          <ExternalLink className="w-3 h-3" />
        </a>
      </div>
    );
  }

  if (error) {
    return (
      <div
        className={`relative ${sizeClasses} rounded-lg border border-dashed border-destructive/40 bg-destructive/10 flex items-center justify-center shrink-0 text-destructive text-[10px] ${className}`}
        title={`Failed to load image: ${cleanSrc}`}
      >
        <AlertCircle className="w-4 h-4" />
      </div>
    );
  }

  return (
    <div
      className={`relative ${sizeClasses} rounded-lg border border-border/80 bg-muted/30 overflow-hidden shrink-0 group ${className}`}
    >
      <img
        src={cleanSrc}
        alt={alt}
        className="w-full h-full object-cover"
        onError={() => setError(true)}
        loading="lazy"
      />
      <a
        href={cleanSrc}
        target="_blank"
        rel="noopener noreferrer"
        className="absolute inset-0 flex items-center justify-center bg-black/60 text-white opacity-0 group-hover:opacity-100 transition-opacity"
        title="Open full size image in new tab"
      >
        <ExternalLink className="w-3.5 h-3.5" />
      </a>
    </div>
  );
}

