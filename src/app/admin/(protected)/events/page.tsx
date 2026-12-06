'use client';

import Image from 'next/image';
import { useState, useEffect, useCallback } from 'react';
import type { Event } from '@/lib/db';
import { useUploadThing } from '@/lib/uploadthing';
import { eventDate } from '@/lib/eventDate';
import { canOptimize, isVideo } from '@/lib/images';
import { compressImage } from '@/lib/compressImage';
import AdminSearch, { matchesSearch } from '../AdminSearch';
import { saveJson } from '../saveJson';

const MONTH_ABBR = ['JAN','FEB','MAR','APR','MAY','JUN','JUL','AUG','SEP','OCT','NOV','DEC'];
const MONTH_TO_NUM: Record<string, string> = {
  JAN:'01',FEB:'02',MAR:'03',APR:'04',MAY:'05',JUN:'06',
  JUL:'07',AUG:'08',SEP:'09',OCT:'10',NOV:'11',DEC:'12',
};

function eventToDate(event: Event): string {
  const m = MONTH_TO_NUM[event.month.toUpperCase()] ?? '01';
  const d = event.day.padStart(2, '0');
  return `${event.year}-${m}-${d}`;
}

function dateToFields(dateStr: string): { month: string; day: string; year: string } {
  const [year, m, d] = dateStr.split('-');
  return {
    year,
    month: MONTH_ABBR[parseInt(m) - 1] ?? 'JAN',
    day: String(parseInt(d)),
  };
}

function autoSlug(date: string, title: string): string {
  const yy = date.slice(2, 4);
  const mm = date.slice(5, 7);
  const word = title.trim().split(/\s+/)[0].toLowerCase().replace(/[^a-z0-9]/g, '');
  if (!yy || !mm || !word) return '';
  return `${yy}${mm}-${word}`;
}

// Medium width merges Venue + Location into one "venue · city" column.
const TABLE_VARS = {
  '--cols': '80px 110px minmax(160px, 2fr) minmax(100px, 1fr) minmax(100px, 1fr) 70px 110px',
  '--cols-md': '80px 110px minmax(140px, 1.4fr) minmax(120px, 1fr) 24px 110px',
} as React.CSSProperties;

const EMPTY_FORM = {
  host: 'ag',
  title: '',
  date: '',
  venue: '',
  location: '',
  desc: '',
  artists: '',
  gallery: [] as string[],
  thankyou: '',
  slug: '',
  soundcloud: '',
  ticketUrl: '',
  featured: false,
  slugEdited: false,
};

const inputStyle: React.CSSProperties = {
  background: '#1a1a1a',
  border: '1px solid rgba(255,255,255,0.15)',
  color: '#fff',
  padding: '8px 12px',
  fontFamily: "var(--font-mono), monospace",
  fontSize: 12,
  width: '100%',
  outline: 'none',
};

const labelStyle: React.CSSProperties = {
  display: 'block',
  fontSize: 9,
  letterSpacing: '0.18em',
  textTransform: 'uppercase' as const,
  color: 'rgba(255,255,255,0.4)',
  marginBottom: 6,
};

export default function AdminEventsPage() {
  const [events, setEvents] = useState<Event[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [uploadLabel, setUploadLabel] = useState('');
  const [search, setSearch] = useState('');

  const { startUpload } = useUploadThing('eventGallery', {
    onClientUploadComplete: (res) => {
      const newUrls = res.map((f) => f.ufsUrl);
      setForm((f) => ({ ...f, gallery: [...f.gallery, ...newUrls] }));
      setUploading(false);
    },
    onUploadError: (error) => {
      setUploading(false);
      window.alert(`Upload failed: ${error.message}`);
    },
  });

  const fetchEvents = useCallback(async () => {
    const res = await fetch('/api/events');
    const data = await res.json();
    setEvents(data);
  }, []);

  useEffect(() => { fetchEvents(); }, [fetchEvents]);

  function handleEdit(event: Event) {
    setEditingId(event.id);
    setForm({
      host: event.type,
      title: event.title,
      date: eventToDate(event),
      venue: event.venue,
      location: event.city,
      desc: event.desc,
      artists: event.artists ?? '',
      gallery: event.gallery ? JSON.parse(event.gallery) : [],
      thankyou: event.thankyou ?? '',
      slug: event.slug ?? '',
      soundcloud: event.soundcloud ?? '',
      ticketUrl: event.ticketUrl ?? '',
      featured: event.featured,
      slugEdited: !!event.slug,
    });
    setShowForm(true);
  }

  function handleAdd() {
    setEditingId(null);
    setForm({ ...EMPTY_FORM, slugEdited: false });
    setShowForm(true);
  }

  function handleCancel() {
    setShowForm(false);
    setEditingId(null);
    setForm(EMPTY_FORM);
  }

  function buildPayload() {
    const { month, day, year } = form.date ? dateToFields(form.date) : { month: '', day: '', year: '' };
    return {
      type: form.host,
      month,
      day,
      year,
      title: form.title,
      venue: form.venue,
      city: form.location,
      desc: form.desc,
      artists: form.artists || null,
      gallery: form.gallery.length ? JSON.stringify(form.gallery) : null,
      thankyou: form.thankyou || null,
      slug: form.slug || null,
      soundcloud: form.soundcloud || null,
      ticketUrl: form.ticketUrl || null,
      featured: form.featured,
    };
  }

  function handleDateOrTitleChange(field: 'date' | 'title', value: string) {
    setForm((f) => {
      const next = { ...f, [field]: value };
      if (!next.slugEdited) {
        next.slug = autoSlug(field === 'date' ? value : f.date, field === 'title' ? value : f.title);
      }
      return next;
    });
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = buildPayload();
      const ok = editingId !== null
        ? await saveJson(`/api/admin/events/${editingId}`, 'PUT', payload)
        : await saveJson('/api/admin/events', 'POST', payload);
      if (!ok) return;
      await fetchEvents();
      handleCancel();
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id: number) {
    if (!window.confirm('Delete this event?')) return;
    await fetch(`/api/admin/events/${id}`, { method: 'DELETE' });
    await fetchEvents();
  }

  function setField<K extends keyof typeof EMPTY_FORM>(field: K, value: (typeof EMPTY_FORM)[K]) {
    setForm((f) => ({ ...f, [field]: value }));
  }

  function removeGalleryItem(url: string) {
    setForm((f) => ({ ...f, gallery: f.gallery.filter((u) => u !== url) }));
  }

  async function handleFileInput(e: React.ChangeEvent<HTMLInputElement>) {
    const picked = Array.from(e.target.files ?? []);
    e.target.value = '';
    if (!picked.length) return;
    setUploading(true);

    // Shrink photos in the browser first (videos are left as they are).
    setUploadLabel('OPTIMIZING...');
    const files = await Promise.all(picked.map(compressImage));

    // Limits from src/app/api/uploadthing/core.ts: catch them here so nothing fails silently.
    const tooBig = files.filter((f) => f.size > (isVideo(f.name) || f.type.startsWith('video/') ? 512 : 8) * 1024 * 1024);
    const ok = files.filter((f) => !tooBig.includes(f));
    if (tooBig.length) {
      window.alert(`Skipped (over the 8MB photo / 512MB video limit even after optimizing):\n${tooBig.map((f) => `• ${f.name} (${(f.size / 1024 / 1024).toFixed(1)}MB)`).join('\n')}`);
    }
    if (!ok.length) { setUploading(false); return; }

    setUploadLabel('UPLOADING...');
    await startUpload(ok);
  }

  const visible = events
    .filter((ev) => matchesSearch(search, ev.title, ev.venue, ev.city, ev.type === 'ag' ? 'AG' : 'Community', ev.month, ev.day, ev.year, ev.artists))
    .sort((a, b) => eventDate(b).getTime() - eventDate(a).getTime());

  return (
    <div>
      <div className="admin-page-head">
        <div>
          <h1 style={{ fontFamily: "var(--font-bebas), sans-serif", fontSize: 36, letterSpacing: '0.06em', color: '#fff', lineHeight: 1, marginBottom: 4 }}>
            EVENTS
          </h1>
          <p style={{ fontSize: 10, color: 'rgba(255,255,255,0.3)', letterSpacing: '0.15em', textTransform: 'uppercase' }}>
            {events.length} total · newest first
          </p>
        </div>
        {!showForm && (
          <button
            onClick={handleAdd}
            style={{ background: '#00ffcc', color: '#0a0a0a', border: 'none', padding: '8px 20px', fontFamily: "var(--font-mono), monospace", fontSize: 11, fontWeight: 700, letterSpacing: '0.1em', textTransform: 'uppercase', cursor: 'crosshair' }}
          >
            + Add Event
          </button>
        )}
      </div>

      {showForm && (
        <div style={{ background: '#111', border: '1px solid rgba(0,255,204,0.2)', padding: 28, marginBottom: 32 }}>
          <div style={{ fontFamily: "var(--font-bebas), sans-serif", fontSize: 20, letterSpacing: '0.06em', color: '#00ffcc', marginBottom: 20 }}>
            {editingId !== null ? 'EDIT EVENT' : 'ADD EVENT'}
          </div>
          <form onSubmit={handleSubmit}>

            {/* Row 1: Host + Title */}
            <div className="admin-form-grid" style={{ '--cols': '1fr 2fr' } as React.CSSProperties}>
              <div>
                <label style={labelStyle}>Host</label>
                <select value={form.host} onChange={(e) => setField('host', e.target.value)} style={inputStyle}>
                  <option value="ag">AG</option>
                  <option value="community">Community</option>
                </select>
              </div>
              <div>
                <label style={labelStyle}>Title</label>
                <input type="text" value={form.title} onChange={(e) => handleDateOrTitleChange('title', e.target.value)} required style={inputStyle} />
              </div>
            </div>

            {/* Row 2: Date + Venue + Location */}
            <div className="admin-form-grid" style={{ '--cols': '1fr 1fr 1fr' } as React.CSSProperties}>
              <div>
                <label style={labelStyle}>Date</label>
                <input
                  type="date"
                  value={form.date}
                  onChange={(e) => handleDateOrTitleChange('date', e.target.value)}
                  required
                  style={{ ...inputStyle, colorScheme: 'dark' }}
                />
              </div>
              <div>
                <label style={labelStyle}>Venue</label>
                <input type="text" value={form.venue} onChange={(e) => setField('venue', e.target.value)} required style={inputStyle} />
              </div>
              <div>
                <label style={labelStyle}>Location (e.g. Boston, MA)</label>
                <input type="text" value={form.location} onChange={(e) => setField('location', e.target.value)} required style={inputStyle} placeholder="Boston, MA" />
              </div>
            </div>

            {/* Description */}
            <div style={{ marginBottom: 16 }}>
              <label style={labelStyle}>Description</label>
              <textarea value={form.desc} onChange={(e) => setField('desc', e.target.value)} required rows={3} style={{ ...inputStyle, resize: 'vertical' }} />
            </div>

            {/* Slug + Soundcloud + Ticket URL */}
            <div className="admin-form-grid" style={{ '--cols': '1fr 1fr 1fr' } as React.CSSProperties}>
              <div>
                <label style={labelStyle}>Page Slug (YYMM-word, auto-suggested)</label>
                <input
                  type="text"
                  value={form.slug}
                  onChange={(e) => setForm((f) => ({ ...f, slug: e.target.value, slugEdited: true }))}
                  style={inputStyle}
                  placeholder="2506-warehouse"
                />
              </div>
              <div>
                <label style={labelStyle}>Soundcloud URL</label>
                <input
                  type="url"
                  value={form.soundcloud}
                  onChange={(e) => setField('soundcloud', e.target.value)}
                  style={inputStyle}
                  placeholder="https://soundcloud.com/user/playlist"
                />
              </div>
              <div>
                <label style={labelStyle}>Ticket URL (future events)</label>
                <input
                  type="url"
                  value={form.ticketUrl}
                  onChange={(e) => setField('ticketUrl', e.target.value)}
                  style={inputStyle}
                  placeholder="https://ra.co/events/..."
                />
              </div>
            </div>

            {/* Featured */}
            <div style={{ marginBottom: 16 }}>
              <label style={{ display: 'inline-flex', alignItems: 'center', gap: 8, fontSize: 10, letterSpacing: '0.1em', textTransform: 'uppercase', color: form.featured ? '#00ffcc' : 'rgba(255,255,255,0.5)', cursor: 'crosshair' }}>
                <input type="checkbox" checked={form.featured} onChange={(e) => setField('featured', e.target.checked)} style={{ accentColor: '#00ffcc' }} />
                Featured — show in home page &quot;What&apos;s the Word?&quot; carousel
              </label>
            </div>

            {/* Artists */}
            <div style={{ marginBottom: 16 }}>
              <label style={labelStyle}>Lineup (one artist per line — AG squad names link automatically)</label>
              <textarea value={form.artists} onChange={(e) => setField('artists', e.target.value)} rows={4} style={{ ...inputStyle, resize: 'vertical' }} placeholder="DJ Name&#10;Another Artist&#10;..." />
            </div>

            {/* Gallery */}
            <div style={{ marginBottom: 20 }}>
              <label style={labelStyle}>Gallery</label>
              {form.gallery.length > 0 && (
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 12 }}>
                  {form.gallery.map((url) => (
                    <div key={url} style={{ position: 'relative' }}>
                      {url.match(/\.(mp4|webm|mov)$/i) ? (
                        <video src={url} style={{ width: 80, height: 80, objectFit: 'cover', display: 'block' }} muted />
                      ) : (
                        <Image src={url} alt="" width={80} height={80} unoptimized={!canOptimize(url)} style={{ objectFit: 'cover', display: 'block' }} />
                      )}
                      <button
                        type="button"
                        onClick={() => removeGalleryItem(url)}
                        style={{ position: 'absolute', top: 0, right: 0, background: 'rgba(255,68,68,0.85)', border: 'none', color: '#fff', width: 18, height: 18, cursor: 'crosshair', fontSize: 10, display: 'flex', alignItems: 'center', justifyContent: 'center', lineHeight: 1 }}
                      >
                        ×
                      </button>
                    </div>
                  ))}
                </div>
              )}
              <label
                style={{ display: 'inline-flex', alignItems: 'center', gap: 8, background: 'transparent', border: '1px solid rgba(255,255,255,0.2)', color: uploading ? 'rgba(255,255,255,0.3)' : 'rgba(255,255,255,0.6)', padding: '7px 14px', fontFamily: "var(--font-mono), monospace", fontSize: 10, letterSpacing: '0.1em', textTransform: 'uppercase', cursor: uploading ? 'not-allowed' : 'crosshair' }}
              >
                <input type="file" multiple accept="image/*,video/*" onChange={handleFileInput} disabled={uploading} style={{ display: 'none' }} />
                {uploading ? uploadLabel : '+ Upload Photos / Videos'}
              </label>
            </div>

            {/* TY Block */}
            <div style={{ background: '#0d0d0d', border: '1px solid rgba(255,255,255,0.08)', padding: 16, marginBottom: 20 }}>
              <div style={{ fontSize: 9, letterSpacing: '0.18em', textTransform: 'uppercase', color: '#00ffcc', marginBottom: 12 }}>
                From the AG family:
              </div>
              <label style={labelStyle}>Thank You Message (also sent via email)</label>
              <textarea value={form.thankyou} onChange={(e) => setField('thankyou', e.target.value)} rows={4} style={{ ...inputStyle, resize: 'vertical' }} placeholder="Thank you for coming out..." />
            </div>

            <div style={{ display: 'flex', gap: 12 }}>
              <button
                type="submit"
                disabled={saving || uploading}
                style={{ background: '#00ffcc', color: '#0a0a0a', border: 'none', padding: '8px 24px', fontFamily: "var(--font-mono), monospace", fontSize: 11, fontWeight: 700, letterSpacing: '0.1em', textTransform: 'uppercase', cursor: (saving || uploading) ? 'not-allowed' : 'crosshair', opacity: (saving || uploading) ? 0.6 : 1 }}
              >
                {saving ? 'SAVING...' : editingId !== null ? 'UPDATE' : 'CREATE'}
              </button>
              <button
                type="button"
                onClick={handleCancel}
                style={{ background: 'transparent', color: 'rgba(255,255,255,0.5)', border: '1px solid rgba(255,255,255,0.15)', padding: '8px 24px', fontFamily: "var(--font-mono), monospace", fontSize: 11, letterSpacing: '0.1em', textTransform: 'uppercase', cursor: 'crosshair' }}
              >
                CANCEL
              </button>
            </div>
          </form>
        </div>
      )}

      <AdminSearch value={search} onChange={setSearch} shown={visible.length} total={events.length} />

      {/* Event list table: columns on wide screens, cards when narrow (see .adm-* in globals.css) */}
      <div className="adm-table">
        <div className="adm-row adm-head" style={TABLE_VARS}>
          <div>Host</div>
          <div>Date</div>
          <div>Title</div>
          <div>Venue</div>
          <div className="adm-md-hide">Location</div>
          <div className="adm-md-blank">Featured</div>
          <div>Actions</div>
        </div>

        {visible.length === 0 && (
          <div className="adm-empty">{events.length ? 'No matches.' : 'No events yet.'}</div>
        )}

        {visible.map((event) => (
          <div key={event.id} className="adm-row" style={TABLE_VARS}>
            <div>
              <span style={{ fontSize: 9, letterSpacing: '0.1em', textTransform: 'uppercase', color: event.type === 'ag' ? '#00ffcc' : '#ffe600', background: event.type === 'ag' ? 'rgba(0,255,204,0.08)' : 'rgba(255,230,0,0.08)', padding: '2px 6px' }}>
                {event.type === 'ag' ? 'AG' : 'Community'}
              </span>
            </div>
            <div style={{ fontSize: 10, color: 'rgba(255,255,255,0.5)' }}>
              {event.month} {event.day}, {event.year}
            </div>
            <div className="adm-title adm-clip" title={event.title}>
              {event.title}
            </div>
            <div className="adm-sub adm-clip" style={{ fontSize: 10, color: 'rgba(255,255,255,0.45)' }}>
              {event.venue}
              <span className="adm-md-only"> · {event.city}</span>
            </div>
            <div className="adm-md-hide adm-clip" style={{ fontSize: 10, color: 'rgba(255,255,255,0.45)' }}>
              {event.city}
            </div>
            <div className="adm-push">
              {event.featured && <span style={{ fontSize: 9, letterSpacing: '0.1em', textTransform: 'uppercase', color: '#00ffcc' }} title="Featured">★</span>}
            </div>
            <div className="adm-actions">
              <button onClick={() => handleEdit(event)} style={{ background: 'transparent', border: '1px solid rgba(0,255,204,0.3)', color: '#00ffcc', padding: '4px 10px', fontFamily: "var(--font-mono), monospace", fontSize: 9, letterSpacing: '0.08em', textTransform: 'uppercase', cursor: 'crosshair' }}>
                Edit
              </button>
              <button onClick={() => handleDelete(event.id)} style={{ background: 'transparent', border: '1px solid rgba(255,68,68,0.3)', color: '#ff4444', padding: '4px 10px', fontFamily: "var(--font-mono), monospace", fontSize: 9, letterSpacing: '0.08em', textTransform: 'uppercase', cursor: 'crosshair' }}>
                Del
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
