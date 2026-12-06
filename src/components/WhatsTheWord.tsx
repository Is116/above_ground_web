"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import type { Event, TraxxxItem } from "@/lib/db";
import type { FeaturedEntry } from "@/lib/featured";
import { eventDate, isUpcoming } from "@/lib/eventDate";
import { canOptimize } from "@/lib/images";

const mono: React.CSSProperties = {
  fontFamily: "var(--font-mono), monospace",
  fontSize: 9,
  letterSpacing: "0.22em",
  textTransform: "uppercase",
};

const titleStyle: React.CSSProperties = {
  fontFamily: "var(--font-bebas), sans-serif",
  fontSize: "clamp(24px, 3.4vw, 34px)",
  letterSpacing: "0.04em",
  lineHeight: 1.05,
  color: "var(--white)",
};

const linkStyle: React.CSSProperties = {
  ...mono,
  fontSize: 10,
  color: "var(--accent-cyan)",
  textDecoration: "underline",
  textUnderlineOffset: 4,
};

// One item shown at a time, on every screen size.
const PAGE_SIZE = 1;
const ROTATE_MS = 6000;

/**
 * Featured items on the home page hero, in the admin Featured order: one card at a time.
 * With more items than that, the set rotates (every set is full, wrapping around to fill the last one).
 */
export default function WhatsTheWord({ entries }: { entries: FeaturedEntry[] }) {
  const [page, setPage] = useState(0);
  const [visible, setVisible] = useState(true);
  const [paused, setPaused] = useState(false);
  // Only rendered after the client fetch, so window is available.
  const [reduceMotion] = useState(() => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches);

  const pageSize = PAGE_SIZE;
  const pageCount = Math.ceil(entries.length / pageSize);
  const current = pageCount ? page % pageCount : 0;

  const goTo = useCallback((next: number) => {
    setVisible(false);
    setTimeout(() => { setPage(next); setVisible(true); }, 350);
  }, []);

  useEffect(() => {
    if (pageCount < 2 || paused || reduceMotion) return;
    const t = setInterval(() => goTo((current + 1) % pageCount), ROTATE_MS);
    return () => clearInterval(t);
  }, [pageCount, paused, reduceMotion, current, goTo]);

  if (entries.length === 0) return <div style={{ height: 160 }} />;

  const shown = pageCount < 2
    ? entries
    : Array.from({ length: pageSize }, (_, k) => entries[(current * pageSize + k) % entries.length]);

  return (
    <div
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
    >
      <div className="wtw-grid" style={{ transition: "opacity 0.35s ease", opacity: visible ? 1 : 0 }} aria-live={paused ? "polite" : "off"}>
        {shown.map(entry =>
          entry.kind === "traxxx"
            ? <TraxxxCard key={`traxxx-${entry.data.id}`} item={entry.data} />
            : <EventCard key={`event-${entry.data.id}`} ev={entry.data} />
        )}
      </div>

      {pageCount > 1 && (
        <div className="wtw-nav">
          <button onClick={() => goTo((current - 1 + pageCount) % pageCount)} aria-label="Previous featured items">‹</button>
          {Array.from({ length: pageCount }, (_, i) => (
            <button
              key={i}
              className={`wtw-dot${i === current ? " active" : ""}`}
              onClick={() => goTo(i)}
              aria-label={`Show featured set ${i + 1} of ${pageCount}`}
              aria-current={i === current}
            />
          ))}
          <button onClick={() => goTo((current + 1) % pageCount)} aria-label="Next featured items">›</button>
        </div>
      )}
    </div>
  );
}

function Card({ image, badge, children }: { image: string | null; badge: React.ReactNode; children: React.ReactNode }) {
  return (
    <div className="wtw-card">
      <div className="wtw-media">
        <div className="wtw-thumb">
          {/* Card thumbnails are 104–132px wide; the optimizer serves a small WebP instead of the original. */}
          <Image
            src={image ?? "/logos/logo-nobg.png"}
            alt=""
            fill
            sizes="(max-width: 768px) 104px, 132px"
            unoptimized={!canOptimize(image ?? "/logos/logo-nobg.png")}
            style={{ objectFit: image ? "cover" : "contain", padding: image ? 0 : 12 }}
          />
        </div>
        {badge}
      </div>
      <div className="wtw-body">{children}</div>
    </div>
  );
}

function Badge({ label, color, bg, border }: { label: string; color: string; bg: string; border: string }) {
  return (
    <span style={{ ...mono, fontSize: 8, display: "block", textAlign: "center", padding: "4px 6px", color, background: bg, border: `1px solid ${border}`, textTransform: "capitalize" }}>
      {label}
    </span>
  );
}

function TraxxxCard({ item }: { item: TraxxxItem }) {
  const src = item.sourceInput.trim();
  const href = /^https?:\/\//i.test(src) ? src : "/traxxx";
  const external = href !== "/traxxx";
  return (
    <Card
      image={item.coverImage}
      badge={<Badge label={`♫ ${item.type}`} color="var(--accent-cyan)" bg="rgba(0,255,204,0.1)" border="rgba(0,255,204,0.3)" />}
    >
      <div style={titleStyle} className="wtw-title">{item.title}</div>
      <a href={href} {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})} style={linkStyle}>
        Listen
      </a>
    </Card>
  );
}

function EventCard({ ev }: { ev: Event }) {
  const gallery: string[] = ev.gallery ? JSON.parse(ev.gallery) : [];
  const poster = gallery.find(url => !/\.(mp4|webm|mov)$/i.test(url)) ?? null;
  const community = ev.type !== "ag";
  const badge = community
    ? <Badge label="■ Community" color="var(--accent-yellow)" bg="rgba(255,230,0,0.08)" border="rgba(255,230,0,0.25)" />
    : <Badge label="↑ AG Event" color="var(--accent-cyan)" bg="rgba(0,255,204,0.1)" border="rgba(0,255,204,0.3)" />;

  if (isUpcoming(ev)) {
    const d = eventDate(ev);
    const stamp = `${d.getFullYear()}/${String(d.getMonth() + 1).padStart(2, "0")}/${String(d.getDate()).padStart(2, "0")}:`;
    return (
      <Card image={poster} badge={badge}>
        <div style={titleStyle}>
          <span style={{ color: "var(--accent-cyan)" }}>{stamp}</span>
          <div className="wtw-title">{ev.title}</div>
        </div>
        {ev.ticketUrl ? (
          <a href={ev.ticketUrl} target="_blank" rel="noopener noreferrer" className="ticket-btn">🎟️ Tickets 🎟️</a>
        ) : ev.slug ? (
          <Link href={`/events/${ev.slug}`} style={linkStyle}>Details</Link>
        ) : null}
      </Card>
    );
  }

  return (
    <Card image={poster} badge={badge}>
      <div style={titleStyle}>
        <span style={{ ...mono, fontSize: 10, color: "var(--gray)", display: "block", marginBottom: 6 }}>
          <span style={{ fontSize: 14, letterSpacing: 0, marginRight: 6 }}>↻</span>re-rewind:
        </span>
        <div className="wtw-title">{ev.title}</div>
      </div>
      {ev.slug && <Link href={`/events/${ev.slug}`} style={linkStyle}>Look Back At It</Link>}
    </Card>
  );
}
