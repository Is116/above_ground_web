'use client';

import Link from 'next/link';
import { useState, useEffect } from 'react';
import type { Event, SquadMember, ShopItem, TraxxxItem } from '@/lib/db';
import { eventDate, isUpcoming } from '@/lib/eventDate';

interface Data {
  events: Event[];
  traxxx: TraxxxItem[];
  shop: ShopItem[];
  squad: SquadMember[];
}

type Line = [label: string, value: string];

function plural(n: number, word: string) {
  return `${n} ${word}${n === 1 ? '' : 's'}`;
}

function summarize({ events, traxxx, shop, squad }: Data) {
  const upcoming = events.filter((e) => isUpcoming(e)).sort((a, b) => eventDate(a).getTime() - eventDate(b).getTime());
  const past = events.filter((e) => !isUpcoming(e)).sort((a, b) => eventDate(b).getTime() - eventDate(a).getTime());
  const traxxxTypes = Object.entries(
    traxxx.reduce<Record<string, number>>((acc, t) => ({ ...acc, [t.type]: (acc[t.type] ?? 0) + 1 }), {})
  );
  const latestTraxxx = [...traxxx].sort((a, b) => b.date.localeCompare(a.date))[0];

  return {
    events: [
      ['Upcoming', String(upcoming.length)],
      ['Past', String(past.length)],
      ['Featured', String(events.filter((e) => e.featured).length)],
      ['Next up', upcoming[0] ? `${upcoming[0].month} ${upcoming[0].day} · ${upcoming[0].title}` : '—'],
      ['Last', past[0] ? `${past[0].month} ${past[0].day}, ${past[0].year} · ${past[0].title}` : '—'],
    ] as Line[],
    traxxx: [
      ...traxxxTypes.map(([type, n]): Line => [type, String(n)]),
      ['Featured', String(traxxx.filter((t) => t.featured).length)],
      ['Latest', latestTraxxx ? `${latestTraxxx.date} · ${latestTraxxx.title}` : '—'],
    ] as Line[],
    shop: shop.map((item, i): Line => [`${i + 1}. ${item.label}`, item.price]),
    squad: [
      ['Members', [...squad].sort((a, b) => a.name.localeCompare(b.name)).map((m) => m.name).join(', ') || '—'],
    ] as Line[],
  };
}

export default function AdminDashboard() {
  const [data, setData] = useState<Data | null>(null);

  useEffect(() => {
    async function fetchData() {
      const [events, traxxx, shop, squad] = await Promise.all(
        ['/api/events', '/api/traxxx', '/api/shop', '/api/squad'].map((url) => fetch(url).then((r) => r.json()))
      );
      setData({ events, traxxx, shop, squad });
    }
    fetchData();
  }, []);

  const summary = data ? summarize(data) : null;

  const cards = [
    { label: 'Events', count: data ? plural(data.events.length, 'event') : '-', href: '/admin/events', accent: '#00ffcc', lines: summary?.events },
    { label: 'Traxxx', count: data ? plural(data.traxxx.length, 'item') : '-', href: '/admin/traxxx', accent: '#ff0077', lines: summary?.traxxx },
    { label: 'Shop', count: data ? plural(data.shop.length, 'item') : '-', href: '/admin/shop', accent: '#ff6b00', lines: summary?.shop },
    { label: 'Squad', count: data ? plural(data.squad.length, 'member') : '-', href: '/admin/squad', accent: '#ffe600', lines: summary?.squad },
  ];

  return (
    <div>
      <div style={{ marginBottom: 40 }}>
        <h1
          style={{
            fontFamily: "var(--font-bebas), sans-serif",
            fontSize: 40,
            letterSpacing: '0.06em',
            color: '#fff',
            lineHeight: 1,
            marginBottom: 8,
          }}
        >
          DASHBOARD
        </h1>
        <p
          style={{
            fontSize: 11,
            color: 'rgba(255,255,255,0.35)',
            letterSpacing: '0.15em',
            textTransform: 'uppercase',
          }}
        >
          AboveGround Admin Panel
        </p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: 20 }}>
        {cards.map(({ label, count, href, accent, lines }) => (
          <DashboardCard
            key={label}
            label={label}
            count={count}
            href={href}
            accent={accent}
            lines={lines ?? []}
          />
        ))}
      </div>
    </div>
  );
}

function DashboardCard({
  label,
  count,
  href,
  accent,
  lines,
}: {
  label: string;
  count: string;
  href: string;
  accent: string;
  lines: Line[];
}) {
  const [hovered, setHovered] = useState(false);

  return (
    <Link href={href} style={{ textDecoration: 'none' }}>
      <div
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
        style={{
          background: '#111',
          border: `1px solid ${hovered ? accent : 'rgba(255,255,255,0.06)'}`,
          padding: '32px 28px',
          transition: 'border-color 0.2s',
          cursor: 'crosshair',
        }}
      >
        <div
          style={{
            fontFamily: "var(--font-bebas), sans-serif",
            fontSize: 40,
            color: accent,
            lineHeight: 1,
            marginBottom: 12,
          }}
        >
          {count}
        </div>
        <div
          style={{
            fontSize: 11,
            letterSpacing: '0.18em',
            textTransform: 'uppercase',
            color: 'rgba(255,255,255,0.5)',
          }}
        >
          {label}
        </div>
        {lines.length > 0 && (
          <div style={{ marginTop: 16, borderTop: '1px solid rgba(255,255,255,0.06)', paddingTop: 12, display: 'grid', gap: 6 }}>
            {lines.map(([name, value]) => (
              <div key={name} style={{ display: 'flex', gap: 12, fontSize: 10, lineHeight: 1.5 }}>
                <span style={{ color: 'rgba(255,255,255,0.35)', textTransform: 'uppercase', letterSpacing: '0.1em', flexShrink: 0 }}>{name}</span>
                <span style={{ color: 'rgba(255,255,255,0.7)', marginLeft: 'auto', textAlign: 'right' }}>{value}</span>
              </div>
            ))}
          </div>
        )}
        <div
          style={{
            marginTop: 16,
            fontSize: 10,
            letterSpacing: '0.12em',
            textTransform: 'uppercase',
            color: accent,
            opacity: 0.7,
          }}
        >
          Manage →
        </div>
      </div>
    </Link>
  );
}
