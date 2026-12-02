// Real channels and what's on them, shaped like the sample data the Live TV parts were built with:
//   channels   [{ id, uid, logo, channel, category, categories, isLive, title, next, progress, … }]
//   categories ['All', 'Sports', 'News & Documentary', …] (the server's channel categories)
//   schedule   today's rows for the desktop "On air today" list (earlier / upcoming)
// featuredFrom(channel) gives the big "now playing" block for a channel.
import { useServerData } from '@/catalogue/useServerData.js'
import { liveChannels } from '@/catalogue/loaders.js'
import { guide } from '@/catalogue/catalogue-requests.js'

const clock = (date) => date.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })

// The server's catch-all categories add nothing as a tab of their own
const SKIP = /^(all|featured)$/i

async function loadLiveTv() {
  const { channels, categories } = await liveChannels()
  const now = new Date()
  const dayStart = new Date(now)
  dayStart.setHours(0, 0, 0, 0)
  const dayEnd = new Date(+dayStart + 24 * 3600e3)
  const rows = await guide(channels.map((c) => c.id), dayStart, dayEnd).catch(() => [])
  const showsFor = Object.fromEntries(
    rows.map((r) => [String(r.id), (r.shows ?? []).map((s) => ({ id: String(s.id), title: s.title, start: new Date(s.start), end: new Date(s.end) }))]),
  )

  const shaped = channels.map((c) => {
    const shows = showsFor[c.id] ?? []
    const i = shows.findIndex((s) => s.start <= now && now < s.end)
    const current = shows[i]
    const next = i >= 0 ? shows[i + 1] : shows.find((s) => s.start > now)
    const ownCategories = c.categories.filter((n) => !SKIP.test(n))
    return {
      id: c.id,
      uid: c.uid,
      logo: c.image,
      channel: c.title,
      category: ownCategories[0] ?? 'TV',
      categories: ownCategories,
      isLive: true, // every channel streams live; the guide only tells us the programme name
      title: current?.title ?? c.title,
      next: next ? `${next.title} · ${clock(next.start)}` : 'On air all day',
      nextIsPlain: !next,
      progress: current ? (now - current.start) / (current.end - current.start) : 0,
      current,
      shows,
    }
  })

  // Today's schedule: programmes that already ended ("earlier") and those still to come ("upcoming")
  const schedule = shaped
    .flatMap((c) =>
      c.shows
        .filter((s) => s !== c.current && s.title !== c.channel)
        .map((s) => ({
          id: `${c.id}-${s.id}`,
          channelId: c.id,
          time: clock(s.start),
          start: s.start,
          category: c.category,
          title: s.title,
          channel: c.channel,
          logo: c.logo,
          when: s.end <= now ? 'earlier' : 'upcoming',
        })),
    )
    .sort((a, b) => a.start - b.start)

  return {
    channels: shaped,
    categories: ['All', ...categories.map((c) => c.name).filter((n) => !SKIP.test(n))],
    schedule,
  }
}

export function useLiveTv() {
  return useServerData('live-tv', loadLiveTv)
}

// The big "now playing" block for one channel
export function featuredFrom(c) {
  if (!c) return null
  const current = c.current
  const minutesLeft = current ? Math.max(0, Math.round((current.end - new Date()) / 60000)) : null
  return {
    id: c.uid, // Watch Now plays the channel by its text id
    title: c.channel,
    category: c.category,
    isLive: true,
    watching: '',
    image: null, // no programme pictures on the server: the block shows the channel logo
    channelLogo: c.logo,
    channelName: c.channel,
    channelNumber: '',
    channelLabel: c.channel,
    titleLines: [c.title],
    startTime: current ? clock(current.start) : '',
    endTime: current ? clock(current.end) : '',
    remaining: minutesLeft != null ? `${minutesLeft} min remaining` : 'Live now',
    progress: c.progress,
  }
}
