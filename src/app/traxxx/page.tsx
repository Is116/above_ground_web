"use client";

import { useEffect, useState } from "react";
import Nav from "@/components/Nav";
import Footer from "@/components/Footer";
import SectionHeader from "@/components/SectionHeader";
import PlatformEmbed from "@/components/PlatformEmbed";
import type { TraxxxItem } from "@/lib/db";
import type { EmbedPlatform } from "@/lib/embeds";
import { mono, sectionIntroStyle, cardTitleStyle, bodyTextStyle } from "@/lib/typography";

export default function TraxxxPage() {
  const [items, setItems] = useState<TraxxxItem[]>([]);

  useEffect(() => {
    fetch("/api/traxxx").then(r => r.json()).then(setItems);
  }, []);

  return (
    <main>
      <Nav />
      <div style={{ paddingTop: 64 }}>
        <div className="section-pad-top" style={{ background: "var(--mid-gray)", borderBottom: "1px solid rgba(255,255,255,0.06)", position: "relative", zIndex: 10 }}>
          <SectionHeader num="03" title="Traxxx" sub="Listen" />
          <p style={{ ...sectionIntroStyle, maxWidth: 520 }}>
            Mixes, releases, and recordings from the AboveGround crew.
          </p>
        </div>

        <section className="section-pad" style={{ background: "var(--black)", position: "relative", zIndex: 10 }}>
          {items.length === 0 && (
            <p style={mono}>
              Nothing posted yet — check back soon.
            </p>
          )}

          <div style={{ display: "flex", flexDirection: "column", gap: 48 }}>
            {items.map(item => (
              <div key={item.id}>
                <div style={{ display: "flex", alignItems: "baseline", gap: 12, marginBottom: 16, flexWrap: "wrap" }}>
                  <h3 style={cardTitleStyle}>
                    {item.title}
                  </h3>
                  <span style={{ ...mono, color: "var(--accent-cyan)", border: "1px solid rgba(0,255,204,0.25)", padding: "2px 8px" }}>
                    {item.type}
                  </span>
                  <span style={{ ...mono, color: "rgba(255,255,255,0.3)" }}>{item.date}</span>
                </div>
                {item.description && (
                  <p style={{ ...bodyTextStyle, color: "var(--gray)", marginBottom: 16, maxWidth: 640 }}>{item.description}</p>
                )}
                <PlatformEmbed platform={item.platform as EmbedPlatform} sourceInput={item.sourceInput} height={180} />
              </div>
            ))}
          </div>
        </section>
      </div>
      <Footer />
    </main>
  );
}
