// The Search tab: searches movies, TV shows and channels.
// MTN TV+ designs: the bar, the landing and the edge cases. WONA's mobile design: everything the MTN
// designers left out (suggestions while typing, the results page, loading boxes).
// What it searches is real: every title in the server's categories (tagged with those category names,
// so "Drama" finds dramas) plus every channel. Searching happens in the app, on that list.
import { useNavigate } from 'react-router'
import { detailsPath } from '@/helpers/details-path.js'
import { watchPath } from '@/helpers/watch-path.js'
import { useServerData } from '@/catalogue/useServerData.js'
import { categoryRows, liveChannels } from '@/catalogue/loaders.js'
import { LoadingScreen, LoadFailed } from '@/shared-ui/LoadingStates.jsx'
import SearchScreen from './SearchScreen.jsx'

async function loadSearchable() {
  const [rows, live] = await Promise.all([categoryRows(), liveChannels().catch(() => ({ channels: [] }))])
  // One record per title, carrying the names of every category it appears in
  const byId = new Map()
  for (const row of rows) {
    for (const t of row.items) {
      const known = byId.get(t.id) ?? { ...t, genres: [] }
      known.genres.push(row.name)
      byId.set(t.id, known)
    }
  }
  const titles = [...byId.values()]
  const trendingRow = rows.find((r) => /trending|top/i.test(r.name)) ?? rows[0]
  return {
    catalog: [...titles, ...live.channels],
    trending: (trendingRow?.items ?? []).slice(0, 5).map((t) => t.title),
    categories: rows.map((r) => ({ id: r.id, label: r.name, image: r.items[0]?.image })),
  }
}

export default function SearchPage() {
  const navigate = useNavigate()
  const { data, loading, error, retry } = useServerData('searchable', loadSearchable)
  // Channels start playing; movies and shows open their details page
  const open = (item) => navigate(item.type === 'channel' ? watchPath('live', item.uid, item.title) : detailsPath(item))

  if (loading) return <div className="pt-[57px]"><LoadingScreen /></div>
  if (error) return <div className="pt-[57px]"><LoadFailed onRetry={retry} /></div>

  return (
    <SearchScreen
      storageKey="mtntv:recentSearches"
      catalog={data.catalog}
      trending={data.trending}
      categories={data.categories}
      bestResult={null} // WONA's "Best Results" was an advert slot; the server has no adverts for it
      onOpen={open}
    />
  )
}
