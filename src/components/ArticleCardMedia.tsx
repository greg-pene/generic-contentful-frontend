"use client";

import { useRef } from "react";
import { ResponsiveImage } from "@/components/ResponsiveImage";
import {
  cloudinaryVideoSources,
  VIDEO_SOURCE_BREAKPOINTS,
} from "@/lib/responsive-image";

type ArticleCardMediaProps = {
  url: string;
  isVideo: boolean;
};

/**
 * Renders article card media: image (responsive) or video (responsive via <source>, autoplay on hover).
 */
export function ArticleCardMedia({ url, isVideo }: ArticleCardMediaProps) {
  const videoRef = useRef<HTMLVideoElement>(null);

  if (isVideo) {
    const sources = cloudinaryVideoSources(url);
    const byWidth = Object.fromEntries(sources.map((s) => [s.width, s.url]));
    const hasResponsiveSources = sources.length > 0;

    return (
      <div
        className="relative aspect-video w-full overflow-hidden bg-slate-100"
        onMouseEnter={() => videoRef.current?.play()}
        onMouseLeave={() => {
          videoRef.current?.pause();
          videoRef.current && (videoRef.current.currentTime = 0);
        }}
      >
        <video
          ref={videoRef}
          className="absolute inset-0 h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
          muted
          loop
          playsInline
          preload="metadata"
          aria-label="Video"
          {...(!hasResponsiveSources && { src: url })}
        >
          {hasResponsiveSources
            ? VIDEO_SOURCE_BREAKPOINTS.map((width, i) => {
                const src = byWidth[width];
                if (!src) return null;
                return i === 0 ? (
                  <source key={width} src={src} type="video/mp4" />
                ) : (
                  <source
                    key={width}
                    src={src}
                    type="video/mp4"
                    media={`(max-width: ${width}px)`}
                  />
                );
              })
            : null}
        </video>
      </div>
    );
  }

  return (
    <div className="relative aspect-video w-full overflow-hidden bg-slate-100">
      <ResponsiveImage
        src={url}
        alt=""
        fill
        className="object-cover transition-transform duration-300 group-hover:scale-105"
        sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
      />
    </div>
  );
}
