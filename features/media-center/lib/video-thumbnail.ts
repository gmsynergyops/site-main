/**
 * Derives an ImageKit frame thumbnail URL when no explicit thumbnail is provided
 * and the video URL is hosted on ImageKit (`ik.imagekit.io`).
 */
export function resolveVideoThumbnail(thumbnail?: string, videoUrl?: string): string {
  const cleanThumb = (thumbnail || "").trim();
  if (cleanThumb) return cleanThumb;

  const cleanVideo = (videoUrl || "").trim();
  if (!cleanVideo) return "";

  if (cleanVideo.includes("ik.imagekit.io")) {
    const base = cleanVideo.split("?")[0].replace(/\/$/, "");
    if (!base.endsWith("/ik-thumbnail.jpg")) {
      return `${base}/ik-thumbnail.jpg?tr=so-2`;
    }
    return cleanVideo;
  }

  return "";
}
