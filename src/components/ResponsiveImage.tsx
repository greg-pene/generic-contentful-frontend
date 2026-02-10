"use client";

import Image from "next/image";
import {
  isCloudinaryUrl,
  cloudinarySrcSet,
  buildSrcSetString,
  ARTICLE_CARD_SIZES,
} from "@/lib/responsive-image";

type ResponsiveImageProps = {
  src: string;
  alt: string;
  sizes?: string;
  fill?: boolean;
  className?: string;
  priority?: boolean;
};

/**
 * Renders a responsive image: Cloudinary URLs get a real srcSet for multiple widths;
 * other URLs use Next/Image with sizes (and unoptimized for external).
 */
export function ResponsiveImage({
  src,
  alt,
  sizes = ARTICLE_CARD_SIZES,
  fill = false,
  className,
  priority = false,
}: ResponsiveImageProps) {
  if (isCloudinaryUrl(src)) {
    const entries = cloudinarySrcSet(src);
    const srcSet = buildSrcSetString(entries);
    const imgClass = fill
      ? [className, "absolute inset-0 h-full w-full object-cover"].filter(Boolean).join(" ")
      : className;
    return (
      <img
        src={src}
        srcSet={srcSet}
        sizes={sizes}
        alt={alt}
        className={imgClass}
        loading={priority ? "eager" : "lazy"}
        decoding="async"
        // eslint-disable-next-line @next/next/no-img-element
      />
    );
  }

  return (
    <Image
      src={src}
      alt={alt}
      fill={fill}
      sizes={sizes}
      className={className}
      priority={priority}
      unoptimized
    />
  );
}
