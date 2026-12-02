// Everything the Home page shows that comes from the server, shaped for the Home rows:
//   hero      up to 6 titles from the "Current/Latest" category (or the first category)
//   topTen    the "Trending" category, drawn with big yellow rank numbers
//   rows      every other category as a row of posters, in the server's order
//   live      channels with what's on now ({ ...channel, now, progress, to })
//   channels  every channel (Browse Live Channels)
// Shorts and Keep Watching are still sample content: the server has no feed for them yet.
import { useServerData } from '@/catalogue/useServerData.js'
import { categoryRows, liveChannels, onNow } from '@/catalogue/loaders.js'
import { watchPath } from '@/helpers/watch-path.js'

async function loadHome() {
  const [rows, live] = await Promise.all([categoryRows(), liveChannels().catch(() => ({ channels: [] }))])
  const guide = await onNow(live.channels.slice(0, 12).map((c) => c.id)).catch(() => ({}))

  const heroRow = rows.find((r) => /latest|current|new/i.test(r.name)) ?? rows[0]
  const topRow = rows.find((r) => /trending|top/i.test(r.name) && r !== heroRow)
  const channels = live.channels.map((c) => ({ ...c, to: watchPath('live', c.uid, c.title) }))

  return {
    // Category rows only carry the tall poster, so the desktop banner uses its blurred-poster layout
    hero: (heroRow?.items ?? []).slice(0, 6).map((t) => ({ ...t, backdrop: t.image, hasRealBackdrop: false, tag: heroRow.name })),
    topTen: topRow ? { name: topRow.name, items: topRow.items.slice(0, 10) } : null,
    rows: rows.filter((r) => r !== topRow),
    live: channels
      .filter((c) => guide[c.id]?.now)
      .map((c) => ({ ...c, subtitle: guide[c.id].now.title, progress: guide[c.id].now.progress })),
    channels,
  }
}

// enabled = false (signed out) → loads nothing
export function useHomeContent(enabled = true) {
  return useServerData(enabled ? 'home' : null, loadHome)
}
