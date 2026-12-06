"use client";

import Nav from "@/components/Nav";
import Footer from "@/components/Footer";
import SectionHeader from "@/components/SectionHeader";

const CONTACT_LINKS = [
  { label: "Booking / General", href: "mailto:info@aboveground.club", value: "info@aboveground.club" },
  { label: "Instagram", href: "#", value: "@aboveground" },
  { label: "Soundcloud", href: "https://soundcloud.com/abovegroundbos", value: "abovegroundbos" },
  { label: "Twitch", href: "https://twitch.tv/abovegroundbos", value: "abovegroundbos" },
];

export default function ContactPage() {
  return (
    <main>
      <Nav />
      <div style={{ paddingTop: 64 }}>
        <div className="section-pad-top" style={{ background: "var(--mid-gray)", borderBottom: "1px solid rgba(255,255,255,0.06)", position: "relative", zIndex: 10 }}>
          <SectionHeader num="06" title="Contact" sub="Get In Touch" />
          <p style={{ fontFamily: "var(--font-mono), monospace", fontSize: 11, color: "var(--gray)", letterSpacing: "0.08em", lineHeight: 1.8, maxWidth: 520 }}>
            Booking, press, collabs, or just want to say what&apos;s good — reach out.
          </p>
        </div>

        <section className="section-pad" style={{ background: "var(--black)", position: "relative", zIndex: 10 }}>
          <div style={{ display: "flex", flexDirection: "column", gap: 1, maxWidth: 560 }}>
            {CONTACT_LINKS.map(c => (
              <a
                key={c.label}
                href={c.href}
                target={c.href.startsWith("mailto:") ? undefined : "_blank"}
                rel="noopener noreferrer"
                style={{
                  display: "flex", alignItems: "baseline", justifyContent: "space-between", gap: 16,
                  padding: "18px 20px", background: "var(--dark-gray)", textDecoration: "none",
                  borderLeft: "2px solid transparent", transition: "background 0.2s, border-color 0.2s",
                }}
                onMouseEnter={e => { e.currentTarget.style.background = "var(--mid-gray)"; e.currentTarget.style.borderLeftColor = "var(--accent-cyan)"; }}
                onMouseLeave={e => { e.currentTarget.style.background = "var(--dark-gray)"; e.currentTarget.style.borderLeftColor = "transparent"; }}
              >
                <span style={{ fontFamily: "var(--font-mono), monospace", fontSize: 9, letterSpacing: "0.18em", textTransform: "uppercase", color: "var(--gray)" }}>
                  {c.label}
                </span>
                <span style={{ fontFamily: "var(--font-bebas), sans-serif", fontSize: 18, letterSpacing: "0.04em", color: "var(--accent-cyan)" }}>
                  {c.value} ↗
                </span>
              </a>
            ))}
          </div>
        </section>
      </div>
      <Footer />
    </main>
  );
}
