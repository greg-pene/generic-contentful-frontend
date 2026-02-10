/**
 * Responsive image helpers: Cloudinary srcSet and sizes.
 * See https://cloudinary.com/documentation/image_transformations
 */

const RESPONSIVE_WIDTHS = [320, 480, 768, 1024, 1280, 1536] as const;

export function isCloudinaryUrl(url: string): boolean {
  return /^https?:\/\/(res|resa)\.cloudinary\.com\//i.test(url) || url.includes("cloudinary.com/");
}

/** True if the URL is a Cloudinary video (e.g. contains video/upload or /upload/video/). */
export function isCloudinaryVideoUrl(url: string): boolean {
  return url.includes("video/upload") || url.includes("/upload/video/");
}

/**
 * Insert Cloudinary width transformation into the URL.
 * Preserves version and public_id; replaces or inserts transform after /upload/.
 */
function cloudinaryUrlWithTransform(url: string, width: number): string {
  const normalized = url.startsWith("//") ? `https:${url}` : url;
  const transform = `w_${width},c_limit,f_auto,q_auto`;
  const uploadIdx = normalized.indexOf("/upload/");
  if (uploadIdx === -1) return normalized;
  const afterUpload = normalized.slice(uploadIdx + "/upload/".length);
  const versionMatch = afterUpload.match(/^(.*?)(\/v\d+\/.*)$/);
  const suffix = versionMatch ? versionMatch[2] : afterUpload;
  return `${normalized.slice(0, uploadIdx)}/upload/${transform}${suffix.startsWith("/") ? "" : "/"}${suffix}`;
}

export type ResponsiveSrcSetEntry = { width: number; url: string };

/**
 * Build responsive srcSet entries for a Cloudinary URL.
 */
export function cloudinarySrcSet(url: string): ResponsiveSrcSetEntry[] {
  if (!isCloudinaryUrl(url)) return [];
  return RESPONSIVE_WIDTHS.map((width) => ({
    width,
    url: cloudinaryUrlWithTransform(url, width),
  }));
}

/**
 * Default sizes for article card grid: full width on mobile, 2 cols tablet, 3 cols desktop.
 */
export const ARTICLE_CARD_SIZES =
  "(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw";

/**
 * Build srcSet string for use in <img srcSet="...">.
 */
export function buildSrcSetString(entries: ResponsiveSrcSetEntry[]): string {
  return entries.map(({ width, url }) => `${url} ${width}w`).join(", ");
}

// --- Responsive video (same breakpoints as images) ---

/**
 * Insert Cloudinary width transformation into a video URL.
 * Looks for video/upload/ and inserts w_N,c_limit,f_auto,q_auto before version/public_id.
 */
function cloudinaryVideoUrlWithTransform(url: string, width: number): string {
  const normalized = url.startsWith("//") ? `https:${url}` : url;
  const transform = `w_${width},c_limit,f_auto,q_auto`;
  const uploadIdx = normalized.indexOf("video/upload/");
  if (uploadIdx === -1) return normalized;
  const afterUpload = normalized.slice(uploadIdx + "video/upload/".length);
  const versionMatch = afterUpload.match(/^(.*?)(\/v\d+\/.*)$/);
  const suffix = versionMatch ? versionMatch[2] : afterUpload;
  return `${normalized.slice(0, uploadIdx)}video/upload/${transform}${suffix.startsWith("/") ? "" : "/"}${suffix}`;
}

export type ResponsiveVideoSource = { width: number; url: string };

/**
 * Build responsive video sources for a Cloudinary video URL (same widths as images).
 */
export function cloudinaryVideoSources(url: string): ResponsiveVideoSource[] {
  if (!isCloudinaryVideoUrl(url)) return [];
  return RESPONSIVE_WIDTHS.map((width) => ({
    width,
    url: cloudinaryVideoUrlWithTransform(url, width),
  }));
}

/**
 * Breakpoints (px) for <source media="(max-width: Npx)">, same as image breakpoints.
 * Order for video: largest first so default is 1536, then 1280, 1024, 768, 480, 320.
 */
export const VIDEO_SOURCE_BREAKPOINTS = [...RESPONSIVE_WIDTHS].reverse() as number[];
