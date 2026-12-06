'use client';

import Link from 'next/link';
import { useRouter, usePathname } from 'next/navigation';

const NAV_LINKS = [
  { href: '/admin', label: 'Dashboard' },
  { href: '/admin/events', label: 'Events' },
  { href: '/admin/traxxx', label: 'Traxxx' },
  { href: '/admin/featured', label: 'Featured' },
  { href: '/admin/marquee', label: 'Home Page Ticker' },
  { href: '/admin/shop', label: 'Shop' },
  { href: '/admin/squad', label: 'Squad' },
];

export default function AdminSidebar() {
  const router = useRouter();
  const pathname = usePathname();

  async function handleLogout() {
    await fetch('/api/admin/logout', { method: 'POST' });
    router.push('/admin/login');
  }

  return (
    <aside className="admin-sidebar">
      {/* Header */}
      <div className="admin-sidebar-head">
        <div
          style={{
            fontFamily: "var(--font-bebas), sans-serif",
            fontSize: 26,
            letterSpacing: '0.08em',
            color: '#00ffcc',
            lineHeight: 1,
          }}
        >
          AG ADMIN
        </div>
        <div
          className="admin-sidebar-head-sub"
          style={{
            fontSize: 9,
            letterSpacing: '0.2em',
            color: 'rgba(255,255,255,0.3)',
            textTransform: 'uppercase',
            marginTop: 4,
          }}
        >
          PANEL
        </div>
      </div>

      {/* Divider */}
      <div className="admin-sidebar-divider" />

      {/* Nav links */}
      <nav className="admin-nav">
        {NAV_LINKS.map(({ href, label }) => {
          const isActive =
            href === '/admin' ? pathname === '/admin' : pathname.startsWith(href);
          return (
            <Link
              key={href}
              href={href}
              style={{
                padding: '10px 12px',
                fontSize: 11,
                letterSpacing: '0.12em',
                textTransform: 'uppercase',
                textDecoration: 'none',
                color: isActive ? '#00ffcc' : 'rgba(255,255,255,0.55)',
                background: isActive
                  ? 'rgba(0,255,204,0.07)'
                  : 'transparent',
                borderLeft: isActive
                  ? '2px solid #00ffcc'
                  : '2px solid transparent',
                transition: 'all 0.15s',
              }}
            >
              {label}
            </Link>
          );
        })}
      </nav>

      {/* Logout */}
      <div className="admin-logout">
        <div className="admin-sidebar-divider" />
        <button
          onClick={handleLogout}
          style={{
            display: 'block',
            width: '100%',
            padding: '10px 12px',
            fontSize: 11,
            letterSpacing: '0.12em',
            textTransform: 'uppercase',
            background: 'transparent',
            border: '1px solid rgba(255,68,68,0.4)',
            color: '#ff4444',
            fontFamily: "var(--font-mono), monospace",
            cursor: 'crosshair',
            textAlign: 'left',
            transition: 'all 0.15s',
          }}
        >
          Logout
        </button>
      </div>
    </aside>
  );
}
