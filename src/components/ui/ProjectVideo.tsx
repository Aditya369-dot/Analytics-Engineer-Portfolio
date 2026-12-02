"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";

export type ProjectVideoProps = {
  /** Base name of the files in public/videos, e.g. "snapdispatch-loop" -> .mp4, .webm, -poster.jpg */
  name: string;
  alt: string;
  width: number;
  height: number;
};

type Mode = "pending" | "poster-only" | "video";

const reduceQuery = "(prefers-reduced-motion: reduce)";
const smallQuery = "(max-width: 767px)";

function subscribeMode(onChange: () => void) {
  const lists = [window.matchMedia(reduceQuery), window.matchMedia(smallQuery)];
  lists.forEach((list) => list.addEventListener("change", onChange));
  return () => lists.forEach((list) => list.removeEventListener("change", onChange));
}

function getMode(): Mode {
  const connection = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
  const posterOnly = window.matchMedia(reduceQuery).matches || window.matchMedia(smallQuery).matches || connection?.saveData;
  return posterOnly ? "poster-only" : "video";
}

/**
 * Short, muted, looping clip that costs nothing until it is on screen.
 * - Nothing loads until the block is near the viewport.
 * - Plays only while visible, pauses when scrolled away.
 * - Phones, Data Saver and prefers-reduced-motion get the poster image only.
 */
export function ProjectVideo({ name, alt, width, height }: ProjectVideoProps) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const mode = useSyncExternalStore(subscribeMode, getMode, () => "pending" as Mode);
  const [near, setNear] = useState(false);
  const visible = useRef(false);
  const base = `/videos/${name}`;
  const poster = `${base}-poster.jpg`;

  // Load the poster (and, for video mode, the clip) only when close to the viewport.
  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        visible.current = entry.isIntersecting;
        if (entry.isIntersecting) setNear(true);
        const video = videoRef.current;
        if (!video) return;
        if (entry.isIntersecting) void video.play().catch(() => undefined);
        else video.pause();
      },
      { rootMargin: "200px 0px", threshold: [0, 0.25] },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [mode]);

  // Sources are attached late, so ask the browser to pick one once they exist.
  useEffect(() => {
    const video = videoRef.current;
    if (!near || mode !== "video" || !video) return;
    video.load();
    if (visible.current) void video.play().catch(() => undefined);
  }, [near, mode]);

  return (
    <div ref={wrapRef} className="relative bg-panel-muted" style={{ aspectRatio: `${width} / ${height}` }}>
      {near && mode === "poster-only" && (
        // eslint-disable-next-line @next/next/no-img-element -- static poster, sized by its wrapper
        <img src={poster} alt={alt} width={width} height={height} loading="lazy" decoding="async" className="block h-full w-full object-cover" />
      )}
      {mode === "video" && (
        <video
          ref={videoRef}
          className="block h-full w-full object-cover"
          autoPlay
          muted
          loop
          playsInline
          preload="none"
          poster={near ? poster : undefined}
          aria-label={alt}
          width={width}
          height={height}
        >
          {near && (
            <>
              <source src={`${base}.webm`} type="video/webm" />
              <source src={`${base}.mp4`} type="video/mp4" />
            </>
          )}
        </video>
      )}
      <noscript>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={poster} alt={alt} width={width} height={height} className="block h-full w-full object-cover" />
      </noscript>
    </div>
  );
}
