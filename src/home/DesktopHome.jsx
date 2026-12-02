// The desktop (web) Home page, in the order of the MTN TV+ web design:
//   hero → MTN TV+ Shorts → Keep Watching → Live On Tv Now → promo band → Top 10 → Genres
//   → the server's categories → Browse Live Channels
// Real content comes from the server (useHomeContent.js, loaded by HomePage and passed in).
// Still sample: Shorts, Keep Watching and the promo band.
// Rows are 48 design pixels apart with a 53px left margin, on the dark grey page (#1B1B1B) with soft
// yellow glows. (The footer comes from the page frame, navigation/SiteFooter.jsx.)
import { LoadingScreen, LoadFailed } from '@/shared-ui/LoadingStates.jsx'
import DesktopHero from './DesktopHero.jsx'
import DesktopRow from './DesktopRow.jsx'
import { ShortCircle, WideCard, PosterCard, GenreCard, ChannelCard } from './DesktopCards.jsx'
import * as sample from './desktop-home-data.js'

const NewBadge = () => (
  <span className="rounded-full bg-brand px-[calc(10*var(--d))] py-[calc(2*var(--d))] text-[calc(12*var(--d))] font-bold text-black not-italic">
    NEW
  </span>
)
const LiveDot = () => <span className="size-[calc(22*var(--d))] rounded-full bg-gradient-to-br from-[#ff6b6b] to-[#c4161c]" />

export default function DesktopHome({ data, loading, error, retry }) {
  if (loading) return <div className="pt-[calc(97*var(--d))]"><LoadingScreen /></div>
  if (error) return <div className="pt-[calc(97*var(--d))]"><LoadFailed onRetry={retry} /></div>

  // Genre cards: one per category, pictured by its first title
  const genres = data.rows.map((row) => ({ id: row.id, label: row.name, image: row.items[0]?.image }))

  return (
    <div className="relative overflow-hidden bg-[#1b1b1b]">
      {data.hero.length > 0 ? <DesktopHero slides={data.hero} /> : <div className="h-[calc(97*var(--d))]" />}

      {/* Soft yellow glows behind the rows */}
      <span aria-hidden className="pointer-events-none absolute top-[calc(1300*var(--d))] -left-[calc(200*var(--d))] size-[calc(700*var(--d))] rounded-full bg-brand/10 blur-[calc(200*var(--d))]" />
      <span aria-hidden className="pointer-events-none absolute top-[calc(3400*var(--d))] right-0 size-[calc(700*var(--d))] rounded-full bg-brand/10 blur-[calc(200*var(--d))]" />

      <div className="relative flex flex-col gap-[calc(48*var(--d))] py-[calc(64*var(--d))] pl-[calc(53*var(--d))]">
        <DesktopRow title="MTN TV+ Shorts" after={<NewBadge />} gap={40}>
          {sample.shorts.map((s) => <ShortCircle key={s.id} item={s} />)}
        </DesktopRow>

        <DesktopRow title="Keep Watching">
          {sample.keepWatching.map((k) => <WideCard key={k.id} item={k} />)}
        </DesktopRow>

        {data.live.length > 0 && (
          <DesktopRow title="Live On Tv Now" before={<LiveDot />}>
            {data.live.map((c) => <WideCard key={c.id} item={c} live />)}
          </DesktopRow>
        )}

        {/* Promo band: full width (it cancels the 53px left margin) */}
        <img src={sample.promo.image} alt={sample.promo.title} className="-ml-[calc(53*var(--d))] w-[calc(100%+53*var(--d))] object-cover" />

        {data.topTen && (
          <DesktopRow title={data.topTen.name}>
            {data.topTen.items.map((t, i) => <PosterCard key={t.id} item={t} rank={i + 1} />)}
          </DesktopRow>
        )}

        <DesktopRow title="Genres" showArrow={false}>
          {genres.map((g) => <GenreCard key={g.id} item={g} />)}
        </DesktopRow>

        {data.rows.map((row) => (
          <DesktopRow key={row.id} title={row.name}>
            {row.items.map((t) => <PosterCard key={t.id} item={t} />)}
          </DesktopRow>
        ))}

        {data.channels.length > 0 && (
          <DesktopRow title="Browse Live Channels">
            {data.channels.map((c) => <ChannelCard key={c.id} item={c} />)}
          </DesktopRow>
        )}
      </div>
    </div>
  )
}
