'use client';

import Link from 'next/link';
import { useState, useEffect } from 'react';
import type { Event, TraxxxItem } from '@/lib/db';
import { featuredEntries, type FeaturedEntry } from '@/lib/featured';
import { eventDate, isUpcoming } from '@/lib/eventDate';
import AdminSearch, { matchesSearch } from '../AdminSearch';

const smallBtnStyle: React.CSSProperties = {
  background: 'transparent',
  border: '1px solid rgba(255,255,255,0.15)',
  color: 'rgba(255,255,255,0.5)',
  padding: '3px 8px',
  fontFamily: "var(--font-mono), monospace",
  fontSize: 9,
  cursor: 'crosshair',
};

const TABLE_VARS = { '--cols': '24px 40px 110px minmax(140px, 1fr) 110px 80px' } as React.CSSProperties;

function entryKey(entry: FeaturedEntry) {
  return `${entry.kind}-${entry.data.id}`;
}

function entryDate(entry: FeaturedEntry) {
  if (entry.kind === 'traxxx') return entry.data.date;
  const d = eventDate(entry.data);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

function entryLabel(entry: FeaturedEntry) {
  if (entry.kind === 'traxxx') return { text: `♫ ${entry.data.type}`, color: '#00ffcc' };
  return isUpcoming(entry.data)
    ? { text: '↑ Upcoming', color: '#ffe600' }
    : { text: '↻ Past Event', color: '#ff6b00' };
}

export default function AdminFeaturedPage() {
  const [items, setItems] = useState<FeaturedEntry[]>([]);
  const [dragIdx, setDragIdx] = useState<number | null>(null);
  const [search, setSearch] = useState('');

  useEffect(() => {
    let cancelled = false;
    Promise.all([
      fetch('/api/events').then((r) => r.json() as Promise<Event[]>),
      fetch('/api/traxxx').then((r) => r.json() as Promise<TraxxxItem[]>),
    ]).then(([events, traxxx]) => {
      if (!cancelled) setItems(featuredEntries(events, traxxx));
    });
    return () => { cancelled = true; };
  }, []);

  async function persistOrder(ordered: FeaturedEntry[]) {
    setItems(ordered);
    await fetch('/api/admin/featured/reorder', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ordered: ordered.map((e) => ({ kind: e.kind, id: e.data.id })) }),
    });
  }

  function moveItem(idx: number, dir: -1 | 1) {
    const j = idx + dir;
    if (j < 0 || j >= items.length) return;
    const next = [...items];
    [next[idx], next[j]] = [next[j], next[idx]];
    persistOrder(next);
  }

  function handleDrop(idx: number) {
    if (dragIdx === null || dragIdx === idx) { setDragIdx(null); return; }
    const next = [...items];
    const [moved] = next.splice(dragIdx, 1);
    next.splice(idx, 0, moved);
    setDragIdx(null);
    persistOrder(next);
  }

  // Reordering a filtered subset would be ambiguous, so drag/arrows pause while searching.
  const searching = search.trim() !== '';
  const visible = items.filter((e) =>
    matchesSearch(search, e.data.title, e.kind, e.kind === 'traxxx' ? e.data.type : e.data.venue, entryDate(e)));

  return (
    <div>
      <div style={{ marginBottom: 32 }}>
        <h1 style={{ fontFamily: "var(--font-bebas), sans-serif", fontSize: 36, letterSpacing: '0.06em', color: '#fff', lineHeight: 1, marginBottom: 4 }}>
          FEATURED
        </h1>
        <p style={{ fontSize: 10, color: 'rgba(255,255,255,0.3)', letterSpacing: '0.15em', textTransform: 'uppercase' }}>
          {items.length} items · order of the home page &quot;What&apos;s The Word?&quot; section · drag rows or use the arrows to reorder
        </p>
        <p style={{ fontSize: 10, color: 'rgba(255,255,255,0.3)', marginTop: 8 }}>
          To add or remove an item, tick or untick &quot;Featured&quot; on its <Link href="/admin/events" style={{ color: '#00ffcc' }}>Events</Link> or <Link href="/admin/traxxx" style={{ color: '#00ffcc' }}>Traxxx</Link> entry. Newly featured items appear at the bottom.
        </p>
      </div>

      <AdminSearch value={search} onChange={setSearch} shown={visible.length} total={items.length} note="clear search to reorder" />

      {/* Columns on wide screens, cards when narrow (see .adm-* in globals.css). Drag handles hide on cards (touch can't drag); the arrows still work. */}
      <div className="adm-table">
        <div className="adm-row adm-head" style={TABLE_VARS}>
          <div />
          <div>#</div>
          <div>Type</div>
          <div>Title</div>
          <div>Date</div>
          <div>Order</div>
        </div>

        {visible.length === 0 && (
          <div className="adm-empty">{searching ? 'No matches.' : 'Nothing is featured yet.'}</div>
        )}

        {visible.map((entry) => {
          const idx = items.indexOf(entry);
          const label = entryLabel(entry);
          return (
            <div
              key={entryKey(entry)}
              className="adm-row"
              draggable={!searching}
              onDragStart={() => setDragIdx(idx)}
              onDragOver={e => e.preventDefault()}
              onDrop={() => handleDrop(idx)}
              style={{ ...TABLE_VARS, opacity: dragIdx === idx ? 0.4 : 1, cursor: searching ? 'default' : 'grab' }}
            >
              <div className="adm-card-hide" style={{ color: 'rgba(255,255,255,0.25)', fontSize: 14, visibility: searching ? 'hidden' : 'visible' }} title="Drag to reorder">⠿</div>
              <div style={{ fontSize: 10, color: 'rgba(255,255,255,0.25)' }}>{idx + 1}</div>
              <div>
                <span style={{ fontSize: 9, letterSpacing: '0.1em', textTransform: 'uppercase', color: label.color }}>{label.text}</span>
              </div>
              <div className="adm-title adm-clip" title={entry.data.title}>{entry.data.title}</div>
              <div className="adm-push" style={{ fontSize: 10, color: 'rgba(255,255,255,0.45)' }}>{entryDate(entry)}</div>
              <div className="adm-order">
                <button onClick={() => moveItem(idx, -1)} disabled={searching || idx === 0} style={{ ...smallBtnStyle, opacity: searching || idx === 0 ? 0.3 : 1 }}>↑</button>
                <button onClick={() => moveItem(idx, 1)} disabled={searching || idx === items.length - 1} style={{ ...smallBtnStyle, opacity: searching || idx === items.length - 1 ? 0.3 : 1 }}>↓</button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
