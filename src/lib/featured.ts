import type { Event, TraxxxItem } from '@/lib/db';

export type FeaturedEntry =
  | { kind: 'event'; data: Event }
  | { kind: 'traxxx'; data: TraxxxItem };

/**
 * Everything with the "Featured" box checked, in the order set on the admin Featured tab.
 * Items that haven't been placed yet (featuredPosition null) go after ordered ones, events before traxxx.
 */
export function featuredEntries(events: Event[], traxxx: TraxxxItem[]): FeaturedEntry[] {
  const entries: FeaturedEntry[] = [
    ...events.filter(e => e.featured).map(data => ({ kind: 'event' as const, data })),
    ...traxxx.filter(t => t.featured).map(data => ({ kind: 'traxxx' as const, data })),
  ];
  return entries
    .map((entry, i) => ({ entry, i }))
    .sort((a, b) =>
      (a.entry.data.featuredPosition ?? Infinity) - (b.entry.data.featuredPosition ?? Infinity) || a.i - b.i)
    .map(({ entry }) => entry);
}
