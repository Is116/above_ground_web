"use client";

import Link from "next/link";
import type { Event, TraxxxItem } from "@/lib/db";
import type { FeaturedEntry } from "@/lib/featured";
import { eventDate, isUpcoming } from "@/lib/eventDate";

const mono: React.CSSProperties = {
  fontFamily: "'Space Mono', monospace",
  fontSize: 9,
  letterSpacing: "0.22em",
  textTransform: "uppercase",
};

const titleStyle: React.CSSProperties = {
  fontFamily: "'Bebas Neue', sans-serif",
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

/** Featured items grid on the home page hero — one card per item, in the admin Featured order. */
export default function WhatsTheWord({ entries }: { entries: FeaturedEntry[] }) {
  if (entries.length === 0) return <div style={{ height: 160 }} />;
  return (
    <div className="wtw-grid">
      {entries.map(entry =>
        entry.kind === "traxxx"
          ? <TraxxxCard key={`traxxx-${entry.data.id}`} item={entry.data} />
          : <EventCard key={`event-${entry.data.id}`} ev={entry.data} />
      )}
    </div>
  );
}

function Card({ image, badge, children }: { image: string | null; badge: React.ReactNode; children: React.ReactNode }) {
  return (
    <div className="wtw-card">
      <div className="wtw-media">
        <div className="wtw-thumb">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={image ?? "/logos/logo-nobg.png"} alt="" style={{ objectFit: image ? "cover" : "contain", padding: image ? 0 : 12 }} />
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
      <div style={titleStyle}>{item.title}</div>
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
          <span style={{ color: "var(--accent-cyan)" }}>{stamp}</span><br />{ev.title}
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
        {ev.title}
      </div>
      {ev.slug && <Link href={`/events/${ev.slug}`} style={linkStyle}>Look Back At It</Link>}
    </Card>
  );
}
