import { sectionEyebrowStyle, sectionTitleStyle } from "@/lib/typography";

interface SectionHeaderProps {
  num: string;
  title: string;
  sub?: string;
}

export default function SectionHeader({ num, title, sub }: SectionHeaderProps) {
  return (
    <div
      style={{
        display: "flex",
        alignItems: "baseline",
        gap: 16,
        marginBottom: 40,
        flexWrap: "wrap",
      }}
    >
      <span style={{ ...sectionEyebrowStyle, color: "var(--accent-cyan)", flexShrink: 0 }}>
        / {num}
      </span>
      <h2 style={sectionTitleStyle}>
        {title}
      </h2>
      <div style={{ flex: 1, height: 1, background: "rgba(255,255,255,0.08)", minWidth: 20 }} />
      {sub && (
        <span style={{ ...sectionEyebrowStyle, color: "var(--gray)", flexShrink: 0 }}>
          {sub}
        </span>
      )}
    </div>
  );
}
