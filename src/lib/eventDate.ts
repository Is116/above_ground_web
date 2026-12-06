import type { Event } from '@/lib/db';

const MONTH_IDX: Record<string, number> = {
  JAN: 0, FEB: 1, MAR: 2, APR: 3, MAY: 4, JUN: 5, JUL: 6, AUG: 7, SEP: 8, OCT: 9, NOV: 10, DEC: 11,
};

/** Local-time Date for an event's stored year / month abbreviation / day. */
export function eventDate(e: Pick<Event, 'year' | 'month' | 'day'>): Date {
  return new Date(parseInt(e.year), MONTH_IDX[e.month.toUpperCase()] ?? 0, parseInt(e.day));
}

/** An event counts as upcoming through the end of its day. */
export function isUpcoming(e: Pick<Event, 'year' | 'month' | 'day'>, now: Date = new Date()): boolean {
  const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  return eventDate(e).getTime() >= startOfToday.getTime();
}
