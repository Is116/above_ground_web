"use client";

import { useEffect, useState } from "react";
import Nav from "@/components/Nav";
import Footer from "@/components/Footer";
import SectionHeader from "@/components/SectionHeader";
import Link from "next/link";
import type { SquadMember } from "@/lib/db";
import { mono, sectionIntroStyle, cardTitleStyle, bodyTextStyle } from "@/lib/typography";

export default function AboutPage() {
  const [members, setMembers] = useState<SquadMember[]>([]);

  useEffect(() => {
    fetch("/api/squad").then(r => r.json()).then(setMembers);
  }, []);

  return (
    <main>
      <Nav />
      <div style={{ paddingTop: 64 }}>

        {/* ── Group photo (placeholder) ── */}
        <div style={{
          width: "100%", aspectRatio: "16/7", background: "var(--dark-gray)",
          borderBottom: "1px solid rgba(255,255,255,0.06)",
          display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 10,
        }}>
          <span style={{ fontSize: 36, filter: "grayscale(1)", opacity: 0.4 }}>◎</span>
          <p style={{ ...mono, color: "rgba(255,255,255,0.2)" }}>
            Group Photo — Coming Soon
          </p>
        </div>

        {/* ── Bio text ── */}
        <section className="section-pad" style={{ background: "var(--black)", position: "relative", zIndex: 10 }}>
          <SectionHeader num="01" title="About" sub="AboveGround (est. 2021)" />
          <div style={{ ...bodyTextStyle, maxWidth: 680, color: "var(--off-white)" }}>
            <p style={{ marginBottom: 20 }}>
              The AboveGround collective is a group of producers, DJs, vocalists, and visual artists that came together over a common love for big tunes, late nights, and the undeniable power of the dancefloor. Initially, we started throwing renegade outdoor parties as a way to create togetherness in a post-COVID Boston that we found lacking.
            </p>
            <p style={{ marginBottom: 20 }}>
              The AG sound spans everything from UK Garage, Jersey Club, House, Techno, Dubstep, Grime, Footwork, Jungle, and Rap. Over the past few years, we have had the privilege of bringing our sound all across New England and as far as London, and our music has been featured in places such as Raprave, BlueDollarBillz, Foundation FM.
            </p>
            <p>
              Where will we go next? Just look for the arrow, and where it leads us to…
            </p>
          </div>
        </section>

        {/* ── Squad ── */}
        <section id="squad" style={{ position: "relative", zIndex: 10, background: "var(--black)", borderTop: "1px solid rgba(255,255,255,0.06)" }}>
          <div className="section-pad-top">
            <SectionHeader num="02" title="The Squad" sub="AboveGround" />
            <p style={{ ...sectionIntroStyle, maxWidth: 520 }}>
              Six artists. One collective. Chicago underground, est. 2021.
            </p>
          </div>

          <div className="grid-3col">
            {members.map(m => (
              <Link
                key={m.slug}
                href={`/members/${m.slug}`}
                style={{
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  textAlign: "center",
                  background: "var(--black)",
                  padding: "36px 28px",
                  textDecoration: "none",
                  color: "inherit",
                  transition: "background 0.2s",
                  borderBottom: "1px solid rgba(255,255,255,0.04)",
                }}
                onMouseEnter={e => (e.currentTarget.style.background = "var(--mid-gray)")}
                onMouseLeave={e => (e.currentTarget.style.background = "var(--black)")}
              >
                <div style={{
                  width: 56, height: 56, borderRadius: "50%",
                  background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.1)",
                  display: "flex", alignItems: "center", justifyContent: "center",
                  fontFamily: "var(--font-bebas), sans-serif", fontSize: 20,
                  marginBottom: 16,
                }}>
                  {m.initials}
                </div>
                <div style={{ ...cardTitleStyle, marginBottom: 5 }}>{m.name}</div>
                <div style={{ ...mono, color: "var(--gray)", marginBottom: 14 }}>{m.role}</div>
                <span style={{ ...mono, color: "var(--accent-cyan)" }}>View Page →</span>
              </Link>
            ))}
          </div>
        </section>
      </div>
      <Footer />
    </main>
  );
}
