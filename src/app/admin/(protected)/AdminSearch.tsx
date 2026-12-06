'use client';

/** Case-insensitive "every word appears somewhere in these fields" match. */
export function matchesSearch(query: string, ...fields: (string | number | null | undefined)[]): boolean {
  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  if (!words.length) return true;
  const haystack = fields.filter((f) => f != null).join(' ').toLowerCase();
  return words.every((w) => haystack.includes(w));
}

export default function AdminSearch({
  value,
  onChange,
  shown,
  total,
  note,
}: {
  value: string;
  onChange: (value: string) => void;
  shown: number;
  total: number;
  /** Extra hint shown while a search is active (e.g. reordering is paused). */
  note?: string;
}) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 12, flexWrap: 'wrap' }}>
      <input
        type="search"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder="Search..."
        aria-label="Search table"
        style={{
          background: '#1a1a1a',
          border: '1px solid rgba(255,255,255,0.15)',
          color: '#fff',
          padding: '8px 12px',
          fontFamily: "var(--font-mono), monospace",
          fontSize: 12,
          outline: 'none',
          width: 'min(360px, 100%)',
        }}
      />
      {value.trim() && (
        <span style={{ fontSize: 9, letterSpacing: '0.15em', textTransform: 'uppercase', color: 'rgba(255,255,255,0.35)' }}>
          {shown} of {total}{note ? ` · ${note}` : ''}
        </span>
      )}
    </div>
  );
}
