'use client';

import Link from 'next/link';
import { useRouter, usePathname } from 'next/navigation';

function IconHome({ active }: { active: boolean }) {
  return (
    <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke={active ? '#00ffcc' : 'rgba(255,255,255,0.5)'} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M3 11.5 12 4l9 7.5" />
      <path d="M5.5 10v9a1 1 0 0 0 1 1H9a1 1 0 0 0 1-1v-4a1 1 0 0 1 1-1h2a1 1 0 0 1 1 1v4a1 1 0 0 0 1 1h2.5a1 1 0 0 0 1-1v-9" />
    </svg>
  );
}

function IconCalendar({ active }: { active: boolean }) {
  return (
    <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke={active ? '#00ffcc' : 'rgba(255,255,255,0.5)'} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <rect x="3.5" y="5" width="17" height="15" rx="2" />
      <path d="M3.5 9.5h17M8 3v4M16 3v4" />
    </svg>
  );
}

function IconMusic({ active }: { active: boolean }) {
  return (
    <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke={active ? '#00ffcc' : 'rgba(255,255,255,0.5)'} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M9 18V5l11-2v13" />
      <circle cx="6.5" cy="18" r="2.5" />
      <circle cx="17.5" cy="16" r="2.5" />
    </svg>
  );
}

function IconStar({ active }: { active: boolean }) {
  return (
    <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke={active ? '#00ffcc' : 'rgba(255,255,255,0.5)'} strokeWidth="1.8" strokeLinejoin="round">
      <path d="M12 3.5 14.6 9l6 .9-4.3 4.2 1 6-5.3-2.8-5.3 2.8 1-6-4.3-4.2 6-.9z" />
    </svg>
  );
}

function IconMegaphone({ active }: { active: boolean }) {
  return (
    <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke={active ? '#00ffcc' : 'rgba(255,255,255,0.5)'} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M3 10v4a1 1 0 0 0 1 1h2l3.5 4V5L6 9H4a1 1 0 0 0-1 1z" />
      <path d="M14 8.5a4 4 0 0 1 0 7" />
      <path d="M17 6a7 7 0 0 1 0 12" />
    </svg>
  );
}

function IconShoppingBag({ active }: { active: boolean }) {
  return (
    <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke={active ? '#00ffcc' : 'rgba(255,255,255,0.5)'} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M6 8h12l1 12a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1L6 8z" />
      <path d="M9 8V6a3 3 0 0 1 6 0v2" />
    </svg>
  );
}

function IconUsers({ active }: { active: boolean }) {
  return (
    <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke={active ? '#00ffcc' : 'rgba(255,255,255,0.5)'} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="9" cy="8" r="3" />
      <path d="M3.5 19a5.5 5.5 0 0 1 11 0" />
      <circle cx="17" cy="9" r="2.3" />
      <path d="M15.5 13a4.5 4.5 0 0 1 5 5.5" />
    </svg>
  );
}

const NAV_LINKS = [
  { href: '/admin', label: 'Dashboard', mobileLabel: 'Home', Icon: IconHome },
  { href: '/admin/events', label: 'Events', Icon: IconCalendar },
  { href: '/admin/traxxx', label: 'Traxxx', Icon: IconMusic },
  { href: '/admin/featured', label: 'Featured', Icon: IconStar },
  { href: '/admin/marquee', label: 'Home Page Ticker', mobileLabel: 'Ticker', Icon: IconMegaphone },
  { href: '/admin/shop', label: 'Shop', Icon: IconShoppingBag },
  { href: '/admin/squad', label: 'Squad', Icon: IconUsers },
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
        {NAV_LINKS.map(({ href, label, mobileLabel, Icon }) => {
          const isActive =
            href === '/admin' ? pathname === '/admin' : pathname.startsWith(href);
          return (
            <Link
              key={href}
              href={href}
              className={`admin-nav-link${isActive ? ' admin-nav-link-active' : ''}`}
              style={{
                textDecoration: 'none',
                color: isActive ? '#00ffcc' : 'rgba(255,255,255,0.55)',
              }}
            >
              <span className="admin-nav-icon">
                <Icon active={isActive} />
              </span>
              <span className="admin-nav-label admin-nav-label-full">{label}</span>
              <span className="admin-nav-label admin-nav-label-short">{mobileLabel ?? label}</span>
            </Link>
          );
        })}
      </nav>

      {/* Logout (desktop sidebar) */}
      <div className="admin-logout">
        <div className="admin-sidebar-divider" />
        <button onClick={handleLogout} className="admin-logout-btn">
          Logout
        </button>
      </div>

      {/* Logout (mobile top strip) */}
      <button onClick={handleLogout} className="admin-logout-mobile" aria-label="Logout">
        <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="#ff4444" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
          <path d="M9 4H6a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h3" />
          <path d="M16 15l4-4-4-4" />
          <path d="M20 11H9" />
        </svg>
      </button>
    </aside>
  );
}
