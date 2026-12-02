// What each screen asks for, built from the raw requests and shaped for drawing.
// Screens call these through useServerData(key, loader).
import * as server from './catalogue-requests.js'
import { byId, card, channel, details } from './shape.js'

// Genre names and age labels hardly ever change: ask once per app load
let lookupsPromise = null
function lookups() {
  lookupsPromise ??= Promise.all([server.genres().catch(() => []), server.ageRatings().catch(() => [])])
    .then(([g, a]) => ({ genres: byId(g, 'name'), ages: byId(a, 'value') }))
  return lookupsPromise
}

// The details page: kind 'movie' | 'show'
export async function titleDetails(kind, id) {
  const [raw, names] = await Promise.all([kind === 'show' ? server.series(id) : server.movie(id), lookups()])
  return details(raw, names)
}

// "More like this" — never breaks the page if the server has nothing
export async function moreLikeThis(kind, id) {
  const rows = await server.related(kind, id).catch(() => [])
  return (Array.isArray(rows) ? rows : []).map(card).filter((t) => t.id !== String(id)).slice(0, 12)
}

// The server's categories as rows of titles, in the server's order, empty ones left out:
// [{ id, name, items: [card, …] }]. Used by Home and the Movies page.
export async function categoryRows() {
  const categories = (await server.vodCategories()).filter((c) => (c.movies_count ?? 0) + (c.series_count ?? 0) > 0)
  if (!categories.length) return []
  const content = await server.categoryContent(categories.map((c) => c.id))
  const itemsFor = Object.fromEntries(content.map((row) => [row.id, (row.content ?? []).map(card)]))
  return categories
    .map((c) => ({ id: String(c.id), uid: c.uid, name: c.name, items: itemsFor[c.id] ?? [] }))
    .filter((row) => row.items.length > 0)
}

// Live TV: every channel the person can watch, plus the server's channel categories.
// Each channel lists the categories it's in (the link lives on the category, not the channel).
export async function liveChannels() {
  const [list, cats] = await Promise.all([server.channels(), server.channelCategories().catch(() => [])])
  const categories = cats.map((c) => ({ id: String(c.id), name: c.name, channelIds: (c.channels ?? []).map((x) => String(x.id)) }))
  const channels = list.map((raw) => {
    const ch = channel(raw)
    return { ...ch, categories: categories.filter((c) => c.channelIds.includes(ch.id)).map((c) => c.name) }
  })
  return { channels, categories: categories.filter((c) => c.channelIds.length > 0) }
}

// What's on now and next for some channels: { [channelId]: { now, next } }, each { title, start, end, progress }
export async function onNow(channelIds) {
  const now = new Date()
  const rows = await server.guide(channelIds, new Date(now - 3 * 3600e3), new Date(+now + 6 * 3600e3)).catch(() => [])
  return Object.fromEntries(
    rows.map((row) => {
      const shows = (row.shows ?? []).map((s) => ({ title: s.title, start: new Date(s.start), end: new Date(s.end) }))
      const i = shows.findIndex((s) => s.start <= now && now < s.end)
      const current = shows[i]
      const progress = current ? (now - current.start) / (current.end - current.start) : 0
      return [String(row.id), { now: current ? { ...current, progress } : null, next: i >= 0 ? shows[i + 1] ?? null : null }]
    }),
  )
}
