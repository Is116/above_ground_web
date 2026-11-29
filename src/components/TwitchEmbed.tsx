"use client";

import { useEffect, useRef } from "react";

const TWITCH_CHANNEL = "abovegroundbos";

/** Comma-separated extra domains Twitch should treat as valid parents (e.g. a future production domain), set via NEXT_PUBLIC_SITE_DOMAIN. The current hostname is always included automatically, which covers localhost and any Vercel preview URL. */
const CONFIGURED_DOMAINS = (process.env.NEXT_PUBLIC_SITE_DOMAIN ?? "above-ground-web.vercel.app")
  .split(",")
  .map((d) => d.trim())
  .filter(Boolean);

function buildSrc(parents: string[]): string {
  const parentQuery = parents.map((p) => `parent=${encodeURIComponent(p)}`).join("&");
  return `https://player.twitch.tv/?channel=${TWITCH_CHANNEL}&${parentQuery}`;
}

export default function TwitchEmbed() {
  const iframeRef = useRef<HTMLIFrameElement>(null);

  // The real hostname (localhost, a Vercel preview URL, the future prod domain) is only
  // known client-side, so the iframe starts with the configured domains and is pointed at
  // the actual parent right after mount.
  useEffect(() => {
    const hostname = window.location.hostname;
    if (iframeRef.current && !CONFIGURED_DOMAINS.includes(hostname)) {
      iframeRef.current.src = buildSrc([...CONFIGURED_DOMAINS, hostname]);
    }
  }, []);

  return (
    <div style={{ position: "relative", width: "100%", aspectRatio: "16/9", background: "#000" }}>
      <iframe
        ref={iframeRef}
        title="AboveGround Live on Twitch"
        src={buildSrc(CONFIGURED_DOMAINS)}
        allowFullScreen
        style={{ position: "absolute", inset: 0, width: "100%", height: "100%", border: "none" }}
      />
    </div>
  );
}
