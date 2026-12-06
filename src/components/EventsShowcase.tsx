"use client";

import dynamic from "next/dynamic";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import type { Event } from "@/lib/db";
import { eventDate, isUpcoming } from "@/lib/eventDate";
import { canOptimize, isVideo, optimizedSrc } from "@/lib/images";

const AGSymbol = dynamic(() => import("@/components/AGSymbol"), { ssr: false });

const DAY_ABBR = ["sun", "mon", "tue", "wed", "thu", "fri", "sat"];

const mono: React.CSSProperties = {
  fontFamily: "var(--font-mono), monospace",
  fontSize: 9,
  letterSpacing: "0.22em",
  textTransform: "uppercase",
};

type Slide =
  | { kind: "upcoming"; ev: Event }
  | { kind: "loading" }
  | { kind: "past"; ev: Event };

function galleryImages(ev: Event): string[] {
  const gallery: string[] = ev.gallery ? JSON.parse(ev.gallery) : [];
  return gallery.filter(url => !isVideo(url));
}

/**
 * Home page Events section: upcoming events soonest-first (or a "next scheme loading" placeholder
 * when there are none), then past events most-recent-first. Navigate with « » or by swiping.
 */
export default function EventsShowcase({ events }: { events: Event[] }) {
  const [idx, setIdx] = useState(0);
  const touchX = useRef<number | null>(null);

  const byDate = [...events].sort((a, b) => eventDate(a).getTime() - eventDate(b).getTime());
  const upcoming = byDate.filter(e => isUpcoming(e));
  const past = byDate.filter(e => !isUpcoming(e)).reverse();
  const slides: Slide[] = [
    ...(upcoming.length ? upcoming.map(ev => ({ kind: "upcoming" as const, ev })) : [{ kind: "loading" as const }]),
    ...past.map(ev => ({ kind: "past" as const, ev })),
  ];
  const cur = Math.min(idx, slides.length - 1);
  const slide = slides[cur];
  const canPrev = cur > 0;
  const canNext = cur < slides.length - 1;

  function go(dir: -1 | 1) {
    setIdx(Math.max(0, Math.min(slides.length - 1, cur + dir)));
  }

  return (
    <div
      className="evs"
      onTouchStart={e => { touchX.current = e.touches[0].clientX; }}
      onTouchEnd={e => {
        if (touchX.current === null) return;
        const dx = e.changedTouches[0].clientX - touchX.current;
        touchX.current = null;
        if (Math.abs(dx) > 50) go(dx < 0 ? 1 : -1);
      }}
    >
      {slide.kind === "past" && <PastBackdrop key={slide.ev.id} images={galleryImages(slide.ev)} />}

      <button className="evs-nav evs-prev" onClick={() => go(-1)} aria-label="Previous event" style={{ visibility: canPrev ? "visible" : "hidden" }}>«</button>

      <div className="evs-stage" key={cur}>
        {slide.kind === "loading" ? <ComingUp /> : <EventSlide ev={slide.ev} past={slide.kind === "past"} />}
      </div>

      <div className="evs-next-wrap" style={{ visibility: canNext ? "visible" : "hidden" }}>
        {slide.kind !== "past" && <span className="evs-hint">swipe for the <b>RELOAD!</b></span>}
        <button className="evs-nav" onClick={() => go(1)} aria-label={slide.kind === "past" ? "Older event" : "Past events"}>»</button>
      </div>
    </div>
  );
}

function EventSlide({ ev, past }: { ev: Event; past: boolean }) {
  const d = eventDate(ev);
  const poster = galleryImages(ev)[0] ?? null;
  const dateLines = past
    ? [String(d.getFullYear()), ev.month.toUpperCase(), String(d.getDate())]
    : [DAY_ABBR[d.getDay()], ev.month.toUpperCase(), String(d.getDate())];

  const action = past
    ? ev.slug && <Link href={`/events/${ev.slug}`} className="evs-btn">Look Back At It</Link>
    : ev.ticketUrl
      ? <a href={ev.ticketUrl} target="_blank" rel="noopener noreferrer" className="ticket-btn">🎟️ Tickets 🎟️</a>
      : ev.slug && <Link href={`/events/${ev.slug}`} className="evs-btn">Details</Link>;

  const title = (
    <span style={{ fontFamily: "var(--font-bebas), sans-serif", fontSize: "clamp(30px, 5vw, 48px)", letterSpacing: "0.04em", lineHeight: 1, color: "var(--white)" }}>
      {ev.title}
    </span>
  );

  return (
    <div className="evs-slide">
      <p className="evs-label" style={{ color: past ? "var(--accent-orange)" : "var(--accent-cyan)" }}>
        {past ? "Run It Back:" : "Pull Up:"}
      </p>
      <div className="evs-body">
        {/* evs-date + evs-poster-col sit side by side on desktop; on mobile the date
            badge overlays the poster's corner instead of taking its own row. */}
        <div className="evs-visual">
          <div className="evs-date" aria-label={d.toDateString()}>
            <span style={{ ...mono, fontSize: 11, color: "var(--gray)" }}>{dateLines[0]}</span>
            <span style={{ fontFamily: "var(--font-bebas), sans-serif", fontSize: "clamp(20px, 5vw, 28px)", letterSpacing: "0.08em", lineHeight: 1 }}>{dateLines[1]}</span>
            <span style={{ fontFamily: "var(--font-bebas), sans-serif", fontSize: "clamp(38px, 11vw, 56px)", lineHeight: 0.9, color: past ? "var(--white)" : "var(--accent-cyan)" }}>{dateLines[2]}</span>
          </div>
          <div className="evs-poster-col">
            <div className="evs-poster">
              <Image
                src={poster ?? "/logos/logo-nobg.png"}
                alt=""
                fill
                sizes="160px"
                unoptimized={!canOptimize(poster ?? "/logos/logo-nobg.png")}
                style={{ objectFit: poster ? "cover" : "contain", padding: poster ? 0 : 16 }}
              />
            </div>
            {action}
          </div>
        </div>
        <div className="evs-info">
          {ev.slug ? <Link href={`/events/${ev.slug}`} style={{ textDecoration: "none" }}>{title}</Link> : title}
          <p style={{ fontSize: 13, lineHeight: 1.8, color: "rgba(255,255,255,0.65)" }}>{ev.desc}</p>
        </div>
      </div>
    </div>
  );
}

/** Past-event background: the event's gallery photos at ~70% transparency, crossfading if there are several. */
function PastBackdrop({ images }: { images: string[] }) {
  const [i, setI] = useState(0);
  useEffect(() => {
    if (images.length < 2) return;
    const t = setInterval(() => setI(n => (n + 1) % images.length), 5000);
    return () => clearInterval(t);
  }, [images.length]);

  return (
    <div className="evs-backdrop" aria-hidden>
      {/* Only the previous (fading out), current and next photos are mounted, so the browser doesn't download
          the whole gallery up front; at 30% opacity a 1200px, quality-50 copy looks the same as the original. */}
      {images.map((url, n) => [i, (i + 1) % images.length, (i - 1 + images.length) % images.length].includes(n) && (
        <div key={url} style={{ backgroundImage: `url("${optimizedSrc(url, 1200, 50)}")`, opacity: n === i ? 0.3 : 0 }} />
      ))}
    </div>
  );
}

const LOADING_TEXT = "next scheme loading...";

/** Types the text out, blinks the full line 3×, then starts over. */
function ComingUp() {
  const [chars, setChars] = useState(0);
  const [blink, setBlink] = useState(0);
  // Only ever rendered client-side (after events load), so window is available.
  const [reduceMotion] = useState(() => window.matchMedia("(prefers-reduced-motion: reduce)").matches);

  useEffect(() => {
    if (reduceMotion) return;
    let t: ReturnType<typeof setTimeout>;
    if (chars < LOADING_TEXT.length) {
      t = setTimeout(() => setChars(c => c + 1), 90);
    } else if (blink < 6) {
      // 6 half-steps = off/on 3 times
      t = setTimeout(() => setBlink(b => b + 1), blink === 0 ? 700 : 350);
    } else {
      t = setTimeout(() => { setChars(0); setBlink(0); }, 900);
    }
    return () => clearTimeout(t);
  }, [chars, blink, reduceMotion]);

  const shown = reduceMotion ? LOADING_TEXT : LOADING_TEXT.slice(0, chars);
  const hidden = !reduceMotion && blink % 2 === 1;

  return (
    <div className="evs-slide evs-coming">
      <p className="evs-label" style={{ color: "var(--accent-cyan)" }}>Coming Up:</p>
      <div className="evs-symbol"><AGSymbol /></div>
      <p
        aria-label={LOADING_TEXT}
        style={{ ...mono, fontSize: "clamp(13px, 2.4vw, 18px)", letterSpacing: "0.12em", textTransform: "none", color: "var(--off-white)", minHeight: "1.6em", visibility: hidden ? "hidden" : "visible" }}
      >
        {shown}
        {!reduceMotion && chars < LOADING_TEXT.length && <span style={{ color: "var(--accent-cyan)" }}>▌</span>}
      </p>
    </div>
  );
}
