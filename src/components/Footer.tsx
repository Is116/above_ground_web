"use client";

import Image from "next/image";
import Link from "next/link";

const socials = [
  { label: "Instagram", href: "#" },
  { label: "Soundcloud", href: "https://soundcloud.com/abovegroundbos" },
  { label: "Bandcamp",   href: "#" },
  { label: "Twitch",     href: "https://twitch.tv/abovegroundbos" },
];

export default function Footer() {
  return (
    <footer
      style={{
        position: "relative",
        zIndex: 10,
        padding: "32px 24px",
        background: "var(--black)",
        borderTop: "1px solid rgba(255,255,255,0.06)",
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        flexWrap: "wrap",
        gap: 20,
      }}
    >
      <Image
        src="/logos/logo-circle.png"
        alt="AboveGround"
        width={30}
        height={30}
        style={{ filter: "invert(1)", opacity: 0.25 }}
      />

      <ul style={{ display: "flex", gap: 20, listStyle: "none", flexWrap: "wrap" }}>
        {socials.map((s) => (
          <li key={s.label}>
            <Link
              href={s.href}
              style={{
                fontFamily: "var(--font-mono), monospace",
                fontSize: 9,
                letterSpacing: "0.22em",
                textTransform: "uppercase",
                color: "var(--gray)",
                textDecoration: "none",
                transition: "color 0.2s",
              }}
              onMouseEnter={e => (e.currentTarget.style.color = "var(--white)")}
              onMouseLeave={e => (e.currentTarget.style.color = "var(--gray)")}
            >
              {s.label}
            </Link>
          </li>
        ))}
      </ul>

      <span
        style={{
          fontFamily: "var(--font-mono), monospace",
          fontSize: 9,
          letterSpacing: "0.18em",
          color: "rgba(255,255,255,0.15)",
          textTransform: "uppercase",
        }}
      >
        AboveGround © 2021–2026
      </span>
    </footer>
  );
}
