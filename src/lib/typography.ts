import type { CSSProperties } from "react";

/**
 * Shared type scale so every page uses the same sizes for the same role,
 * instead of each component/page redeclaring its own slightly different values.
 */

/** Small uppercase monospace label: eyebrows, nav links, button/CTA text, badges. */
export const mono: CSSProperties = {
  fontFamily: "var(--font-mono), monospace",
  fontSize: 9,
  letterSpacing: "0.22em",
  textTransform: "uppercase",
};

/** Solid-background CTA button text (join list, subscribe, tickets) — matches .ticket-btn in globals.css. */
export const ctaButtonStyle: CSSProperties = {
  fontFamily: "var(--font-mono), monospace",
  fontSize: 10,
  letterSpacing: "0.2em",
  textTransform: "uppercase",
  fontWeight: 700,
};

/** Wide-tracking eyebrow label next to a section number/sub-heading (SectionHeader). */
export const sectionEyebrowStyle: CSSProperties = {
  fontFamily: "var(--font-mono), monospace",
  fontSize: 9,
  letterSpacing: "0.3em",
  textTransform: "uppercase",
};

/** Big section/page title (SectionHeader and standalone section headings of the same weight). */
export const sectionTitleStyle: CSSProperties = {
  fontFamily: "var(--font-bebas), sans-serif",
  fontSize: "clamp(36px, 7vw, 72px)",
  letterSpacing: "0.05em",
  lineHeight: 1,
  color: "var(--white)",
};

/** Intro paragraph directly under a SectionHeader. */
export const sectionIntroStyle: CSSProperties = {
  fontFamily: "var(--font-mono), monospace",
  fontSize: 11,
  letterSpacing: "0.08em",
  lineHeight: 1.8,
  color: "var(--gray)",
};

/** Title inside a repeated grid/list card (squad member, shop item, traxxx item, featured card, selecta). */
export const cardTitleStyle: CSSProperties = {
  fontFamily: "var(--font-bebas), sans-serif",
  fontSize: "clamp(22px, 4vw, 32px)",
  letterSpacing: "0.04em",
  lineHeight: 1.05,
  color: "var(--white)",
};

/** Single focal showcase title (one big slide/card that's the whole section's content, e.g. home Events showcase). */
export const showcaseTitleStyle: CSSProperties = {
  fontFamily: "var(--font-bebas), sans-serif",
  fontSize: "clamp(30px, 5vw, 48px)",
  letterSpacing: "0.04em",
  lineHeight: 1,
  color: "var(--white)",
};

/** Big page/section hero title (events listing, single event page). */
export const heroTitleStyle: CSSProperties = {
  fontFamily: "var(--font-bebas), sans-serif",
  fontSize: "clamp(40px, 8vw, 72px)",
  letterSpacing: "0.05em",
};

/** "● Live" style heading next to a pulsing dot (home Live/Watch section, Radio page). */
export const liveHeadingStyle: CSSProperties = {
  fontFamily: "var(--font-bebas), sans-serif",
  fontSize: "clamp(28px, 6vw, 40px)",
  letterSpacing: "0.08em",
};

/** Admin dashboard page title (was a fixed 36px everywhere — now responsive like the public site). */
export const adminTitleStyle: CSSProperties = {
  fontFamily: "var(--font-bebas), sans-serif",
  fontSize: "clamp(28px, 4vw, 36px)",
  letterSpacing: "0.06em",
  color: "#fff",
  lineHeight: 1,
  marginBottom: 4,
};

/** Plain body paragraph text. */
export const bodyTextStyle: CSSProperties = {
  fontSize: 13,
  lineHeight: 1.8,
};
