'use client';

import { useState, useEffect, useCallback } from 'react';
import type { TraxxxItem } from '@/lib/db';
import { getEmbedSrc } from '@/lib/embeds';
import AdminSearch, { matchesSearch } from '../AdminSearch';

const EMPTY_FORM = {
  title: '',
  type: 'mix',
  date: '',
  coverImage: '',
  description: '',
  slug: '',
  platform: 'soundcloud' as 'soundcloud' | 'bandcamp' | 'youtube',
  sourceInput: '',
  featured: false,
};

const inputStyle: React.CSSProperties = {
  background: '#1a1a1a',
  border: '1px solid rgba(255,255,255,0.15)',
  color: '#fff',
  padding: '8px 12px',
  fontFamily: "'Space Mono', monospace",
  fontSize: 12,
  width: '100%',
  outline: 'none',
  boxSizing: 'border-box',
};

const labelStyle: React.CSSProperties = {
  display: 'block',
  fontSize: 9,
  letterSpacing: '0.18em',
  textTransform: 'uppercase' as const,
  color: 'rgba(255,255,255,0.4)',
  marginBottom: 6,
};

export default function AdminTraxxxPage() {
  const [items, setItems] = useState<TraxxxItem[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [search, setSearch] = useState('');

  const fetchItems = useCallback(async () => {
    const res = await fetch('/api/traxxx');
    setItems(await res.json());
  }, []);

  useEffect(() => { fetchItems(); }, [fetchItems]);

  function setField<K extends keyof typeof EMPTY_FORM>(field: K, value: (typeof EMPTY_FORM)[K]) {
    setForm((f) => ({ ...f, [field]: value }));
  }

  function handleEdit(item: TraxxxItem) {
    setEditingId(item.id);
    setForm({
      title: item.title,
      type: item.type,
      date: item.date,
      coverImage: item.coverImage ?? '',
      description: item.description ?? '',
      slug: item.slug ?? '',
      platform: item.platform as typeof EMPTY_FORM.platform,
      sourceInput: item.sourceInput,
      featured: item.featured,
    });
    setShowForm(true);
  }

  function handleAdd() {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setShowForm(true);
  }

  function handleCancel() {
    setShowForm(false);
    setEditingId(null);
    setForm(EMPTY_FORM);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        title: form.title,
        type: form.type,
        date: form.date,
        coverImage: form.coverImage || null,
        description: form.description || null,
        slug: form.slug || null,
        platform: form.platform,
        sourceInput: form.sourceInput,
        featured: form.featured,
      };
      if (editingId !== null) {
        await fetch(`/api/admin/traxxx/${editingId}`, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) });
      } else {
        await fetch('/api/admin/traxxx', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) });
      }
      await fetchItems();
      handleCancel();
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id: number) {
    if (!window.confirm('Delete this Traxxx item?')) return;
    await fetch(`/api/admin/traxxx/${id}`, { method: 'DELETE' });
    await fetchItems();
  }

  const previewSrc = form.sourceInput ? getEmbedSrc(form.platform, form.sourceInput) : null;

  // Dates are stored as YYYY-MM-DD, so a string compare sorts them.
  const visible = items
    .filter((item) => matchesSearch(search, item.title, item.type, item.date, item.platform, item.description))
    .sort((a, b) => b.date.localeCompare(a.date));

  return (
    <div>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 32 }}>
        <div>
          <h1 style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: 36, letterSpacing: '0.06em', color: '#fff', lineHeight: 1, marginBottom: 4 }}>
            TRAXXX
          </h1>
          <p style={{ fontSize: 10, color: 'rgba(255,255,255,0.3)', letterSpacing: '0.15em', textTransform: 'uppercase' }}>
            {items.length} total · newest first
          </p>
        </div>
        {!showForm && (
          <button onClick={handleAdd} style={{ background: '#00ffcc', color: '#0a0a0a', border: 'none', padding: '8px 20px', fontFamily: "'Space Mono', monospace", fontSize: 11, fontWeight: 700, letterSpacing: '0.1em', textTransform: 'uppercase', cursor: 'crosshair' }}>
            + Add Item
          </button>
        )}
      </div>

      {showForm && (
        <div style={{ background: '#111', border: '1px solid rgba(0,255,204,0.2)', padding: 28, marginBottom: 32 }}>
          <div style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: 20, letterSpacing: '0.06em', color: '#00ffcc', marginBottom: 20 }}>
            {editingId !== null ? 'EDIT ITEM' : 'ADD ITEM'}
          </div>
          <form onSubmit={handleSubmit}>
            <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr 1fr', gap: 16, marginBottom: 16 }}>
              <div>
                <label style={labelStyle}>Title</label>
                <input type="text" value={form.title} onChange={(e) => setField('title', e.target.value)} required style={inputStyle} />
              </div>
              <div>
                <label style={labelStyle}>Type</label>
                <select value={form.type} onChange={(e) => setField('type', e.target.value)} style={inputStyle}>
                  <option value="mix">Mix</option>
                  <option value="release">Release</option>
                  <option value="live set">Live Set</option>
                </select>
              </div>
              <div>
                <label style={labelStyle}>Date</label>
                <input type="date" value={form.date} onChange={(e) => setField('date', e.target.value)} required style={{ ...inputStyle, colorScheme: 'dark' }} />
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 16 }}>
              <div>
                <label style={labelStyle}>Cover Image URL (optional)</label>
                <input type="url" value={form.coverImage} onChange={(e) => setField('coverImage', e.target.value)} style={inputStyle} placeholder="https://..." />
              </div>
              <div>
                <label style={labelStyle}>Slug (optional)</label>
                <input type="text" value={form.slug} onChange={(e) => setField('slug', e.target.value)} style={inputStyle} placeholder="summer-mix-2026" />
              </div>
            </div>

            <div style={{ marginBottom: 16 }}>
              <label style={labelStyle}>Description (optional)</label>
              <textarea value={form.description} onChange={(e) => setField('description', e.target.value)} rows={2} style={{ ...inputStyle, resize: 'vertical' }} />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '160px 1fr', gap: 16, marginBottom: 8 }}>
              <div>
                <label style={labelStyle}>Platform</label>
                <select value={form.platform} onChange={(e) => setField('platform', e.target.value as typeof EMPTY_FORM.platform)} style={inputStyle}>
                  <option value="soundcloud">SoundCloud</option>
                  <option value="bandcamp">Bandcamp</option>
                  <option value="youtube">YouTube</option>
                </select>
              </div>
              <div>
                <label style={labelStyle}>URL or pasted embed code</label>
                <textarea
                  value={form.sourceInput}
                  onChange={(e) => setField('sourceInput', e.target.value)}
                  required
                  rows={2}
                  style={{ ...inputStyle, resize: 'vertical', fontSize: 11 }}
                  placeholder={form.platform === 'bandcamp' ? 'Paste Bandcamp embed <iframe> code' : 'https://... or pasted <iframe> embed code'}
                />
              </div>
            </div>

            {form.sourceInput && (
              <div style={{ marginBottom: 20 }}>
                <label style={labelStyle}>Preview</label>
                {previewSrc ? (
                  <iframe src={previewSrc} style={{ width: '100%', height: 160, border: '1px solid rgba(255,255,255,0.1)' }} allow="autoplay" />
                ) : (
                  <div style={{ fontSize: 10, color: '#ff4444', letterSpacing: '0.08em' }}>
                    Couldn&apos;t build a preview from this input — it&apos;ll fall back to a link button on the site.
                  </div>
                )}
              </div>
            )}

            <div style={{ marginBottom: 20 }}>
              <label style={{ display: 'inline-flex', alignItems: 'center', gap: 8, fontSize: 10, letterSpacing: '0.1em', textTransform: 'uppercase', color: form.featured ? '#00ffcc' : 'rgba(255,255,255,0.5)', cursor: 'crosshair' }}>
                <input type="checkbox" checked={form.featured} onChange={(e) => setField('featured', e.target.checked)} style={{ accentColor: '#00ffcc' }} />
                Featured — show in home page &quot;What&apos;s the Word?&quot; carousel
              </label>
            </div>

            <div style={{ display: 'flex', gap: 12 }}>
              <button type="submit" disabled={saving} style={{ background: '#00ffcc', color: '#0a0a0a', border: 'none', padding: '8px 24px', fontFamily: "'Space Mono', monospace", fontSize: 11, fontWeight: 700, letterSpacing: '0.1em', textTransform: 'uppercase', cursor: saving ? 'not-allowed' : 'crosshair', opacity: saving ? 0.6 : 1 }}>
                {saving ? 'SAVING...' : editingId !== null ? 'UPDATE' : 'CREATE'}
              </button>
              <button type="button" onClick={handleCancel} style={{ background: 'transparent', color: 'rgba(255,255,255,0.5)', border: '1px solid rgba(255,255,255,0.15)', padding: '8px 24px', fontFamily: "'Space Mono', monospace", fontSize: 11, letterSpacing: '0.1em', textTransform: 'uppercase', cursor: 'crosshair' }}>
                CANCEL
              </button>
            </div>
          </form>
        </div>
      )}

      <AdminSearch value={search} onChange={setSearch} shown={visible.length} total={items.length} />

      <div style={{ background: '#111', border: '1px solid rgba(255,255,255,0.06)' }}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 100px 100px 90px 70px 100px', padding: '12px 20px', borderBottom: '1px solid rgba(255,255,255,0.08)', fontSize: 9, letterSpacing: '0.18em', textTransform: 'uppercase', color: 'rgba(255,255,255,0.35)' }}>
          <div>Title</div>
          <div>Type</div>
          <div>Date</div>
          <div>Platform</div>
          <div>Featured</div>
          <div>Actions</div>
        </div>

        {visible.length === 0 && (
          <div style={{ padding: '32px 20px', fontSize: 11, color: 'rgba(255,255,255,0.25)', textAlign: 'center' }}>
            {items.length ? 'No matches.' : 'No Traxxx items yet.'}
          </div>
        )}

        {visible.map((item) => (
          <div key={item.id} style={{ display: 'grid', gridTemplateColumns: '1fr 100px 100px 90px 70px 100px', padding: '14px 20px', borderBottom: '1px solid rgba(255,255,255,0.06)', fontSize: 11, color: 'rgba(255,255,255,0.75)', alignItems: 'center' }}>
            <div style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', paddingRight: 12 }}>{item.title}</div>
            <div style={{ fontSize: 10, color: 'rgba(255,255,255,0.45)', textTransform: 'capitalize' }}>{item.type}</div>
            <div style={{ fontSize: 10, color: 'rgba(255,255,255,0.45)' }}>{item.date}</div>
            <div style={{ fontSize: 10, color: 'rgba(255,255,255,0.45)', textTransform: 'capitalize' }}>{item.platform}</div>
            <div>{item.featured && <span style={{ color: '#00ffcc' }}>★</span>}</div>
            <div style={{ display: 'flex', gap: 8 }}>
              <button onClick={() => handleEdit(item)} style={{ background: 'transparent', border: '1px solid rgba(0,255,204,0.3)', color: '#00ffcc', padding: '4px 10px', fontFamily: "'Space Mono', monospace", fontSize: 9, letterSpacing: '0.08em', textTransform: 'uppercase', cursor: 'crosshair' }}>Edit</button>
              <button onClick={() => handleDelete(item.id)} style={{ background: 'transparent', border: '1px solid rgba(255,68,68,0.3)', color: '#ff4444', padding: '4px 10px', fontFamily: "'Space Mono', monospace", fontSize: 9, letterSpacing: '0.08em', textTransform: 'uppercase', cursor: 'crosshair' }}>Del</button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
