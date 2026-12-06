"use client";

import { getEmbedSrc, type EmbedPlatform } from "@/lib/embeds";

const PLATFORM_LABEL: Record<EmbedPlatform, string> = {
  soundcloud: "SoundCloud",
  bandcamp: "Bandcamp",
  youtube: "YouTube",
};

const PLATFORM_ICON: Record<EmbedPlatform, string> = {
  soundcloud: "☁",
  bandcamp: "◈",
  youtube: "▷",
};

export default function PlatformEmbed({
  platform,
  sourceInput,
  height = 166,
}: {
  platform: EmbedPlatform;
  sourceInput: string;
  height?: number;
}) {
  const src = getEmbedSrc(platform, sourceInput);

  if (src) {
    return (
      <iframe
        title={PLATFORM_LABEL[platform]}
        src={src}
        loading="lazy"
        width="100%"
        height={height}
        allow="autoplay"
        style={{ border: "none", display: "block" }}
      />
    );
  }

  const href = /^https?:\/\//i.test(sourceInput.trim()) ? sourceInput.trim() : "#";

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      style={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        gap: 10,
        background: "var(--mid-gray)",
        border: "1px solid rgba(255,255,255,0.08)",
        padding: "28px 20px",
        height,
        textDecoration: "none",
        color: "var(--gray)",
      }}
    >
      <span style={{ fontSize: 28, filter: "grayscale(1)" }}>{PLATFORM_ICON[platform]}</span>
      <span style={{ fontFamily: "var(--font-mono), monospace", fontSize: 10, letterSpacing: "0.15em", textTransform: "uppercase" }}>
        Listen on {PLATFORM_LABEL[platform]} →
      </span>
    </a>
  );
}
