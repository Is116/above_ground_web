"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { useState, useEffect } from "react";
import Nav from "@/components/Nav";
import Marquee from "@/components/Marquee";
import SectionHeader from "@/components/SectionHeader";
import MailingList from "@/components/MailingList";
import Footer from "@/components/Footer";
import TwitchEmbed from "@/components/TwitchEmbed";
import PlatformEmbed from "@/components/PlatformEmbed";
import WhatsTheWord from "@/components/WhatsTheWord";
import EventsShowcase from "@/components/EventsShowcase";
import { featuredEntries } from "@/lib/featured";
import { useMediaQuery } from "@/lib/useInView";
import type { Event, ShopItem, SquadMember, TraxxxItem } from "@/lib/db";

const SOUNDCLOUD_PLAYLIST = "https://soundcloud.com/abovegroundbos/sets/aboveground-live-sets";
const YOUTUBE_PLAYLIST = "https://youtube.com/playlist?list=PLdoaz7SJKi08&si=yKYaHQyFjJiQSt3j";

const ParticleField = dynamic(() => import("@/components/ParticleField"), { ssr: false });
const DJScene      = dynamic(() => import("@/components/DJScene"),       { ssr: false });
const AGSymbol     = dynamic(() => import("@/components/AGSymbol"),      { ssr: false });

const mono: React.CSSProperties = {
  fontFamily: "var(--font-mono), monospace",
  fontSize: 9,
  letterSpacing: "0.22em",
  textTransform: "uppercase",
};

export default function Home() {
  const [events, setEvents]               = useState<Event[] | null>(null);
  const [traxxx, setTraxxx]               = useState<TraxxxItem[]>([]);
  const [squad,  setSquad]                = useState<SquadMember[]>([]);
  const [shop,   setShop]                 = useState<ShopItem[]>([]);
  const [selectaIdx, setSelectaIdx]       = useState(0);
  const [selectaVis, setSelectaVis]       = useState(true);
  const isDesktop                         = useMediaQuery("(min-width: 769px)");

  useEffect(() => {
    fetch("/api/events").then(r => r.json()).then(setEvents);
    fetch("/api/squad").then(r => r.json()).then(setSquad);
    fetch("/api/traxxx").then(r => r.json()).then(setTraxxx);
    fetch("/api/shop").then(r => r.json()).then(setShop);
  }, []);

  const featured = featuredEntries(events ?? [], traxxx);

  // Selectas carousel auto-advance
  useEffect(() => {
    if (squad.length < 2) return;
    const t = setInterval(() => {
      setSelectaVis(false);
      setTimeout(() => { setSelectaIdx(i => (i + 1) % squad.length); setSelectaVis(true); }, 400);
    }, 5000);
    return () => clearInterval(t);
  }, [squad.length]);

  function goToSelecta(idx: number) {
    setSelectaVis(false);
    setTimeout(() => { setSelectaIdx(idx); setSelectaVis(true); }, 300);
  }

  const curSelecta    = squad[selectaIdx] ?? null;

  return (
    <main>
      <ParticleField visibleWithId="hero" />
      <Nav />

      {/* ── FEATURED / WHAT'S THE WORD ── */}
      <section id="hero" style={{ position: "relative", zIndex: 10, minHeight: isDesktop ? "100vh" : "100dvh", overflow: "hidden", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", textAlign: "center", padding: isDesktop ? "150px 20px 100px" : "96px 16px 56px" }}>
        <div style={{ position: "absolute", inset: 0, zIndex: 0 }}><DJScene /></div>
        <div style={{ position: "absolute", top: isDesktop ? 64 : 44, left: 0, right: 0, zIndex: 2 }}><Marquee /></div>

        <div style={{ position: "relative", zIndex: 1, width: "min(1000px, 92vw)", animation: "fadeUp .8s ease forwards .6s", opacity: 0 }}>
          <p style={{ ...mono, fontSize: 9, color: "rgba(255,255,255,0.28)", letterSpacing: "0.35em", marginBottom: isDesktop ? 28 : 16 }}>
            What&apos;s the Word?
          </p>

          <WhatsTheWord entries={featured} />
        </div>

        <p style={{ position: "absolute", bottom: isDesktop ? 36 : 16, left: 0, right: 0, textAlign: "center", ...mono, color: "var(--gray)", animation: "fadeUp .8s ease forwards 1.2s", opacity: 0, zIndex: 1 }}>
          ↓ Scroll
        </p>
      </section>

      {/* ── LIVE AND DIRECT / WATCH ── */}
      <section id="live" style={{ position: "relative", zIndex: 10, background: "var(--mid-gray)", borderTop: "1px solid rgba(255,255,255,0.06)", overflow: "hidden" }}>
        <div className="twitch-bar" style={{ display: "flex", gap: 40, position: "relative", zIndex: 1 }}>
          <div className="twitch-side-label">Live / Watch</div>
          <div style={{ flex: 1, padding: "40px 24px" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 16, justifyContent: "center" }}>
              <div className="pulse-dot" style={{ width: 8, height: 8, borderRadius: "50%", background: "var(--accent-magenta)" }} />
              <h3 style={{ fontFamily: "var(--font-bebas), sans-serif", fontSize: "clamp(22px, 5vw, 32px)", letterSpacing: "0.08em" }}>
                Live and Direct
              </h3>
            </div>
            <div style={{ maxWidth: 720, margin: "0 auto" }}>
              <TwitchEmbed autoplay={false} />
            </div>
          </div>
          {/* Hidden on phones by CSS; only mounted on desktop so phones don't run a hidden 3D scene. */}
          {isDesktop && (
            <div style={{ width: "280px", height: "280px", flexShrink: 0, overflow: "hidden", alignSelf: "center" }} className="desktop-arrow">
              <AGSymbol />
            </div>
          )}
        </div>
      </section>

      {/* ── EVENTS ── */}
      <section id="events" className="section-pad" style={{ background: "var(--black)", borderTop: "1px solid rgba(255,255,255,0.06)", position: "relative", zIndex: 10 }}>
        <SectionHeader num="01" title="Events" />

        {events ? <EventsShowcase events={events} /> : <div style={{ minHeight: 360 }} />}

        <div style={{ marginTop: 28, textAlign: "right" }}>
          <Link href="/events" style={{ ...mono, color: "var(--accent-cyan)", textDecoration: "none" }}>
            View All Events →
          </Link>
        </div>
      </section>

      {/* ── SELECTAS / CHOOSE YOUR SELECTA ── */}
      <section id="squad" className="section-pad" style={{ background: "var(--mid-gray)", borderTop: "1px solid rgba(255,255,255,0.06)", position: "relative", zIndex: 10 }}>
        <SectionHeader num="02" title="Selectas" sub="Choose Your Selecta" />

        {curSelecta && (
          <div>
            {/* Carousel row: ‹ card › */}
            <div style={{ display: "grid", gridTemplateColumns: "40px 1fr 40px", alignItems: "center", gap: 16 }}>
              <button
                onClick={() => goToSelecta((selectaIdx - 1 + squad.length) % squad.length)}
                style={{ fontSize: 24, color: "rgba(255,255,255,0.35)", background: "none", border: "none", cursor: "crosshair", transition: "color 0.2s", padding: 0 }}
                onMouseEnter={e => (e.currentTarget.style.color = "#fff")}
                onMouseLeave={e => (e.currentTarget.style.color = "rgba(255,255,255,0.35)")}
              >‹</button>

              <Link
                href={`/members/${curSelecta.slug}`}
                style={{ display: "flex", flexDirection: "column", alignItems: "center", textAlign: "center", gap: 18, padding: "44px 32px", background: "var(--dark-gray)", textDecoration: "none", color: "inherit", transition: "opacity 0.4s ease", opacity: selectaVis ? 1 : 0 }}
              >
                <div style={{
                  width: 88, height: 88, borderRadius: "50%",
                  background: "rgba(0,255,204,0.07)", border: "1px solid rgba(0,255,204,0.2)",
                  display: "flex", alignItems: "center", justifyContent: "center",
                  fontFamily: "var(--font-bebas), sans-serif", fontSize: 32, color: "var(--accent-cyan)",
                }}>
                  {curSelecta.initials}
                </div>

                <div>
                  <div style={{ fontFamily: "var(--font-bebas), sans-serif", fontSize: "clamp(26px, 5vw, 36px)", letterSpacing: "0.05em", lineHeight: 1.1 }}>
                    {curSelecta.name}
                  </div>
                  <div style={{ ...mono, color: "var(--gray)", marginTop: 6 }}>{curSelecta.role}</div>
                </div>

                <p style={{ fontSize: 13, lineHeight: 1.8, color: "rgba(255,255,255,0.45)", fontStyle: "italic", maxWidth: 440, borderLeft: "2px solid rgba(0,255,204,0.2)", paddingLeft: 14, textAlign: "left" }}>
                  &ldquo;{curSelecta.quote}&rdquo;
                </p>

                <span style={{ ...mono, color: "var(--accent-cyan)" }}>View Profile →</span>
              </Link>

              <button
                onClick={() => goToSelecta((selectaIdx + 1) % squad.length)}
                style={{ fontSize: 24, color: "rgba(255,255,255,0.35)", background: "none", border: "none", cursor: "crosshair", transition: "color 0.2s", padding: 0, textAlign: "right" as const }}
                onMouseEnter={e => (e.currentTarget.style.color = "#fff")}
                onMouseLeave={e => (e.currentTarget.style.color = "rgba(255,255,255,0.35)")}
              >›</button>
            </div>

            {/* Dot nav */}
            <div style={{ display: "flex", justifyContent: "center", gap: 8, marginTop: 20 }}>
              {squad.map((_, i) => (
                <button key={i} onClick={() => goToSelecta(i)} style={{
                  width: i === selectaIdx ? 20 : 6, height: 6, borderRadius: 3,
                  border: "none", background: i === selectaIdx ? "var(--accent-cyan)" : "rgba(255,255,255,0.2)",
                  cursor: "crosshair", padding: 0, transition: "all 0.3s ease",
                }} />
              ))}
            </div>
          </div>
        )}

        <div style={{ marginTop: 28, textAlign: "right" }}>
          <Link href="/about#squad" style={{ ...mono, color: "var(--accent-cyan)", textDecoration: "none" }}>
            Full Squad Pages →
          </Link>
        </div>
      </section>

      {/* ── LISTEN / TRAXXX ── */}
      <section id="traxxx" className="section-pad" style={{ background: "var(--black)", borderTop: "1px solid rgba(255,255,255,0.06)", position: "relative", zIndex: 10 }}>
        <SectionHeader num="03" title="Traxxx" sub="Listen" />

        <div className="grid-3col">
          <div>
            <p style={{ ...mono, color: "var(--accent-cyan)", marginBottom: 12 }}>☁ Soundcloud</p>
            <PlatformEmbed platform="soundcloud" sourceInput={SOUNDCLOUD_PLAYLIST} />
          </div>
          <div>
            <p style={{ ...mono, color: "var(--accent-cyan)", marginBottom: 12 }}>▷ YouTube</p>
            <PlatformEmbed platform="youtube" sourceInput={YOUTUBE_PLAYLIST} />
          </div>
          <div>
            <p style={{ ...mono, color: "var(--accent-cyan)", marginBottom: 12 }}>◈ Bandcamp</p>
            <div style={{ background: "var(--mid-gray)", border: "1px solid rgba(255,255,255,0.08)", padding: "28px 20px", height: 166, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 10 }}>
              <span style={{ fontSize: 28, filter: "grayscale(1)" }}>◈</span>
              <span style={{ ...mono, color: "var(--gray)" }}>Link Coming Soon</span>
            </div>
          </div>
        </div>

        <div style={{ marginTop: 28, textAlign: "right" }}>
          <Link href="/traxxx" style={{ ...mono, color: "var(--accent-cyan)", textDecoration: "none" }}>
            View All Traxxx →
          </Link>
        </div>
      </section>

      {/* ── SHOP / WE'VE GOT WHAT YOU NEED ── */}
      <section id="shop" className="section-pad" style={{ background: "var(--mid-gray)", borderTop: "1px solid rgba(255,255,255,0.06)", position: "relative", zIndex: 10 }}>
        <SectionHeader num="04" title="Shop" sub="We've Got What You Need" />
        <div className="grid-3col">
          {shop.map(item => (
            <div key={item.id}
              style={{ background: "var(--dark-gray)", padding: "44px 24px", textAlign: "center", transition: "background 0.2s", cursor: "crosshair" }}
              onMouseEnter={e => (e.currentTarget.style.background = "#111")}
              onMouseLeave={e => (e.currentTarget.style.background = "var(--dark-gray)")}
            >
              <div style={{ fontSize: 40, marginBottom: 14, filter: "grayscale(1)" }}>{item.icon}</div>
              <div style={{ fontFamily: "var(--font-bebas), sans-serif", fontSize: 22, letterSpacing: "0.1em", marginBottom: 6 }}>{item.label}</div>
              <div style={{ ...mono, color: "var(--accent-cyan)", marginBottom: 8 }}>{item.price}</div>
              <div style={{ ...mono, color: "rgba(255,255,255,0.2)", fontSize: 8 }}>Coming Soon</div>
            </div>
          ))}
        </div>
        <div style={{ marginTop: 28, textAlign: "right" }}>
          <Link href="/shop" style={{ ...mono, color: "var(--accent-cyan)", textDecoration: "none" }}>
            View Shop →
          </Link>
        </div>
      </section>

      <MailingList />
      <Footer />

      <style>{`
        @keyframes fadeUp {
          from { opacity: 0; transform: translateY(24px); }
          to   { opacity: 1; transform: translateY(0); }
        }
      `}</style>
    </main>
  );
}
