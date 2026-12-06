"use client";

import { useSyncExternalStore } from "react";

const TWITCH_CHANNEL = "abovegroundbos";

/** Comma-separated extra domains Twitch should treat as valid parents (e.g. a future production domain), set via NEXT_PUBLIC_SITE_DOMAIN. The current hostname is always included automatically, which covers localhost and any Vercel preview URL. */
const CONFIGURED_DOMAINS = (process.env.NEXT_PUBLIC_SITE_DOMAIN ?? "above-ground-web.vercel.app")
  .split(",")
  .map((d) => d.trim())
  .filter(Boolean);

function buildSrc(parents: string[], autoplay: boolean): string {
  const parentQuery = parents.map((p) => `parent=${encodeURIComponent(p)}`).join("&");
  return `https://player.twitch.tv/?channel=${TWITCH_CHANNEL}&${parentQuery}${autoplay ? "" : "&autoplay=false"}`;
}

const noSubscribe = () => () => {};

/**
 * Twitch refuses to load unless every page that frames it is listed as a `parent`, and the real hostname
 * is only known in the browser. So the player isn't loaded until that's known: loading it early with the
 * wrong parent makes Twitch block the frame (a "frame-ancestors" console error) before it's reloaded.
 *
 * `autoplay={false}` suits placements below the fold, where Twitch won't autoplay anyway and logs an error.
 */
export default function TwitchEmbed({ autoplay = true }: { autoplay?: boolean }) {
  const hostname = useSyncExternalStore(noSubscribe, () => window.location.hostname, () => null);
  const parents = hostname && !CONFIGURED_DOMAINS.includes(hostname) ? [...CONFIGURED_DOMAINS, hostname] : CONFIGURED_DOMAINS;

  return (
    <div style={{ position: "relative", width: "100%", aspectRatio: "16/9", background: "#000" }}>
      {hostname && (
        <iframe
          title="AboveGround Live on Twitch"
          src={buildSrc(parents, autoplay)}
          loading="lazy"
          allowFullScreen
          style={{ position: "absolute", inset: 0, width: "100%", height: "100%", border: "none" }}
        />
      )}
    </div>
  );
}
