import { PrismaClient } from '@prisma/client'
import { PrismaLibSql } from '@prisma/adapter-libsql'

const globalForPrisma = globalThis as unknown as { prisma: PrismaClient }

function createPrismaClient(): PrismaClient {
  const adapter = new PrismaLibSql({
    url: process.env.TURSO_DATABASE_URL ?? 'file:aboveground.db',
    authToken: process.env.TURSO_AUTH_TOKEN,
  })
  return new PrismaClient({ adapter })
}

const prisma = globalForPrisma.prisma ?? createPrismaClient()

if (process.env.NODE_ENV !== 'production') globalForPrisma.prisma = prisma

export type Event = {
  id: number
  type: string
  month: string
  day: string
  year: string
  title: string
  venue: string
  city: string
  desc: string
  artists: string | null
  gallery: string | null
  thankyou: string | null
  slug: string | null
  soundcloud: string | null
  ticketUrl: string | null
  featured: boolean
  featuredPosition: number | null
}

export type SquadMember = {
  id: number
  slug: string
  name: string
  initials: string
  role: string
  bio: string
  quote: string
  bpm: string | null
  gallery: string | null
  traxx: string | null
  notableShows: string | null
  alsoKnownAs: string | null
  links: string | null
  contact: string | null
}

export type ShopItem = {
  id: number
  icon: string
  label: string
  price: string
  position: number
}

export type MarqueeItem = {
  id: number
  text: string
  position: number
}

export type TraxxxItem = {
  id: number
  title: string
  type: string
  date: string
  coverImage: string | null
  description: string | null
  slug: string | null
  platform: string
  sourceInput: string
  featured: boolean
  position: number
  featuredPosition: number | null
}

export function getEvents(): Promise<Event[]> {
  return prisma.event.findMany({ orderBy: [{ year: 'asc' }, { month: 'asc' }, { day: 'asc' }] })
}

export function getFeaturedEvents(): Promise<Event[]> {
  return prisma.event.findMany({ where: { featured: true }, orderBy: [{ year: 'asc' }, { month: 'asc' }, { day: 'asc' }] })
}

export function getEventBySlug(slug: string): Promise<Event | null> {
  return prisma.event.findFirst({ where: { slug } })
}

export async function getEventSlugs(): Promise<string[]> {
  const rows = await prisma.event.findMany({ where: { slug: { not: null } }, select: { slug: true } })
  return rows.map(r => r.slug as string)
}

export function getAllSquadMembers(): Promise<SquadMember[]> {
  return prisma.squadMember.findMany({ orderBy: { id: 'asc' } })
}

export function getSquadMember(slug: string): Promise<SquadMember | null> {
  return prisma.squadMember.findUnique({ where: { slug } })
}

export async function getSquadSlugs(): Promise<string[]> {
  const rows = await prisma.squadMember.findMany({ select: { slug: true } })
  return rows.map(r => r.slug)
}

export function getEventsByArtist(name: string): Promise<Event[]> {
  return prisma.event.findMany({
    where: { artists: { contains: name } },
    orderBy: [{ year: 'desc' }, { month: 'desc' }, { day: 'desc' }],
  })
}

export function getShopItems(): Promise<ShopItem[]> {
  return prisma.shopItem.findMany({ orderBy: [{ position: 'asc' }, { id: 'asc' }] })
}

export function getMarqueeItems(): Promise<MarqueeItem[]> {
  return prisma.marqueeItem.findMany({ orderBy: { position: 'asc' } })
}

export function getTraxxxItems(): Promise<TraxxxItem[]> {
  return prisma.traxxxItem.findMany({ orderBy: { position: 'asc' } })
}

export function getFeaturedTraxxxItems(): Promise<TraxxxItem[]> {
  return prisma.traxxxItem.findMany({ where: { featured: true }, orderBy: { position: 'asc' } })
}

export function createEvent(data: Omit<Event, 'id' | 'featuredPosition'>): Promise<Event> {
  return prisma.event.create({ data })
}

// Unfeaturing clears the item's slot in the Featured order, so re-featuring it later puts it at the end.
export function updateEvent(id: number, data: Omit<Event, 'id' | 'featuredPosition'>): Promise<Event> {
  return prisma.event.update({ where: { id }, data: data.featured ? data : { ...data, featuredPosition: null } })
}

export function deleteEvent(id: number): Promise<Event> {
  return prisma.event.delete({ where: { id } })
}

export function createSquadMember(data: Omit<SquadMember, 'id'>): Promise<SquadMember> {
  return prisma.squadMember.create({ data })
}

export function updateSquadMember(id: number, data: Omit<SquadMember, 'id'>): Promise<SquadMember> {
  return prisma.squadMember.update({ where: { id }, data })
}

export function deleteSquadMember(id: number): Promise<SquadMember> {
  return prisma.squadMember.delete({ where: { id } })
}

export async function createShopItem(data: Omit<ShopItem, 'id' | 'position'>): Promise<ShopItem> {
  const count = await prisma.shopItem.count()
  return prisma.shopItem.create({ data: { ...data, position: count } })
}

export function updateShopItem(id: number, data: Omit<ShopItem, 'id' | 'position'>): Promise<ShopItem> {
  return prisma.shopItem.update({ where: { id }, data })
}

export function deleteShopItem(id: number): Promise<ShopItem> {
  return prisma.shopItem.delete({ where: { id } })
}

export async function createMarqueeItem(text: string): Promise<MarqueeItem> {
  const count = await prisma.marqueeItem.count()
  return prisma.marqueeItem.create({ data: { text, position: count } })
}

export function updateMarqueeItem(id: number, text: string): Promise<MarqueeItem> {
  return prisma.marqueeItem.update({ where: { id }, data: { text } })
}

export function deleteMarqueeItem(id: number): Promise<MarqueeItem> {
  return prisma.marqueeItem.delete({ where: { id } })
}

export async function reorderMarqueeItems(orderedIds: number[]): Promise<void> {
  await prisma.$transaction(
    orderedIds.map((id, position) => prisma.marqueeItem.update({ where: { id }, data: { position } }))
  )
}

export async function createTraxxxItem(data: Omit<TraxxxItem, 'id' | 'position' | 'featuredPosition'>): Promise<TraxxxItem> {
  const count = await prisma.traxxxItem.count()
  return prisma.traxxxItem.create({ data: { ...data, position: count } })
}

export function updateTraxxxItem(id: number, data: Omit<TraxxxItem, 'id' | 'position' | 'featuredPosition'>): Promise<TraxxxItem> {
  return prisma.traxxxItem.update({ where: { id }, data: data.featured ? data : { ...data, featuredPosition: null } })
}

export function deleteTraxxxItem(id: number): Promise<TraxxxItem> {
  return prisma.traxxxItem.delete({ where: { id } })
}

export async function reorderShopItems(orderedIds: number[]): Promise<void> {
  await prisma.$transaction(
    orderedIds.map((id, position) => prisma.shopItem.update({ where: { id }, data: { position } }))
  )
}

export type FeaturedRef = { kind: 'event' | 'traxxx'; id: number }

export async function reorderFeaturedItems(ordered: FeaturedRef[]): Promise<void> {
  await prisma.$transaction(
    ordered.map(({ kind, id }, featuredPosition) =>
      kind === 'event'
        ? prisma.event.update({ where: { id }, data: { featuredPosition } })
        : prisma.traxxxItem.update({ where: { id }, data: { featuredPosition } })
    )
  )
}
