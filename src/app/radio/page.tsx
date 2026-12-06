"use client";

import Nav from "@/components/Nav";
import Footer from "@/components/Footer";
import SectionHeader from "@/components/SectionHeader";
import TwitchEmbed from "@/components/TwitchEmbed";

export default function RadioPage() {
  return (
    <main>
      <Nav />
      <div style={{ paddingTop: 64 }}>
        <div className="section-pad-top" style={{ background: "var(--mid-gray)", borderBottom: "1px solid rgba(255,255,255,0.06)", position: "relative", zIndex: 10 }}>
          <SectionHeader num="05" title="Radio" sub="Live" />
        </div>
        <section className="section-pad" style={{ background: "var(--black)", position: "relative", zIndex: 10 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 20, justifyContent: "center" }}>
            <div className="pulse-dot" style={{ width: 8, height: 8, borderRadius: "50%", background: "var(--accent-magenta)" }} />
            <h2 style={{ fontFamily: "var(--font-bebas), sans-serif", fontSize: "clamp(28px, 6vw, 40px)", letterSpacing: "0.08em" }}>AboveGround Live</h2>
          </div>
          <div style={{ maxWidth: 960, margin: "0 auto" }}>
            <TwitchEmbed />
          </div>
        </section>
      </div>
      <Footer />
    </main>
  );
}
