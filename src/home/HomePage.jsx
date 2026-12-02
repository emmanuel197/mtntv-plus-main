// The Home screen. Phones: hero banner on top, then the rows in the Figma's order, filled with real
// content from the server (useHomeContent.js). Screens 768px and wider: the web design (DesktopHome.jsx).
// Still sample: MTN TV+ Shorts and Keep Watching (no server feed for them yet), and the promo banner.
// Signed out: a welcome card instead (SignedOutHome.jsx) — the server shows content only to signed-in people.
import { Link } from 'react-router'
import { useIsDesktop } from '@/helpers/useIsDesktop.js'
import { useSignedIn } from '@/auth/session.js'
import SignedOutHome from './SignedOutHome.jsx'
import { detailsPath } from '@/helpers/details-path.js'
import { LoadingScreen, LoadFailed } from '@/shared-ui/LoadingStates.jsx'
import DesktopHome from './DesktopHome.jsx'
import ContentRow from '@/shared-ui/ContentRow.jsx'
import PosterCard from '@/shared-ui/PosterCard.jsx'
import HomeHero from './HomeHero.jsx'
import ShortsPreviewCard from './ShortsPreviewCard.jsx'
import KeepWatchingCard from './KeepWatchingCard.jsx'
import LiveNowCard from './LiveNowCard.jsx'
import TopTenCard from './TopTenCard.jsx'
import ChannelTile from './ChannelTile.jsx'
import PromoBanner from './PromoBanner.jsx'
import * as sample from './home-sample-data.js'
import { useHomeContent } from './useHomeContent.js'

// Small yellow "NEW" badge next to the Shorts title
const NewBadge = () => (
  <span className="ml-1 flex h-4 items-center rounded-full bg-brand px-1.5 text-[10px] font-bold text-black not-italic">
    NEW
  </span>
)
// Red dot in front of "Live on MTN TV+ Now"
const LiveDot = () => <span className="size-3.5 rounded-full bg-gradient-to-br from-[#ff6b6b] to-[#c4161c]" />

// A poster that opens its details page
const Poster = ({ item }) => (
  <Link to={detailsPath(item)} className="shrink-0">
    <PosterCard image={item.image} title={item.title} />
  </Link>
)

export default function HomePage() {
  // Draw only one version, never both
  const isDesktop = useIsDesktop()
  const signedIn = useSignedIn()
  // Signed out: nothing to load (the server only answers signed-in people)
  const { data, loading, error, retry } = useHomeContent(signedIn)
  if (!signedIn) return <SignedOutHome />
  if (isDesktop) return <DesktopHome data={data} loading={loading} error={error} retry={retry} />

  if (loading) return <LoadingScreen />
  if (error) return <LoadFailed onRetry={retry} />
  // The promo banner sits after the second category row, like the Figma
  const [firstRows, laterRows] = [data.rows.slice(0, 2), data.rows.slice(2)]

  return (
    <div className="relative">
      {data.hero.length > 0 && <HomeHero slides={data.hero} />}

      {/* Soft yellow glows behind the rows (Figma "Ellipse 2/4/5"; positions measured from the hero's bottom).
          `relative` on the rows box below keeps the rows above the glows. */}
      <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 h-full overflow-hidden">
        <span className="absolute top-[1194px] left-[-43px] size-[291px] rounded-full bg-brand/20 blur-[90px]" />
        <span className="absolute top-[1705px] left-[148px] size-[341px] rounded-full bg-brand/15 blur-[100px]" />
        <span className="absolute top-[3084px] left-[229px] size-[294px] rounded-full bg-brand/15 blur-[90px]" />
      </div>

      {/* Figma: 16px between rows */}
      <div className={`relative flex flex-col gap-4 ${data.hero.length ? 'mt-1' : 'pt-[66px]'}`}>
        <ContentRow title={<span className="flex items-center">MTN TV+ Shorts<NewBadge /></span>} gap={12}>
          {sample.shorts.map((s) => <ShortsPreviewCard key={s.id} {...s} />)}
        </ContentRow>

        <ContentRow title="Keep Watching" gap={8}>
          {sample.keepWatching.map((k) => <KeepWatchingCard key={k.id} {...k} />)}
        </ContentRow>

        {data.live.length > 0 && (
          <ContentRow title="Live on MTN TV+ Now" icon={<LiveDot />} gap={8}>
            {data.live.map((c) => (
              <Link key={c.id} to={c.to} className="shrink-0">
                <LiveNowCard image={c.image} background="#111" channel={c.title} title={c.subtitle} progress={c.progress} />
              </Link>
            ))}
          </ContentRow>
        )}

        {data.topTen && (
          <ContentRow title={data.topTen.name}>
            {data.topTen.items.map((t, i) => (
              <Link key={t.id} to={detailsPath(t)} className="shrink-0">
                <TopTenCard rank={i + 1} image={t.image} title={t.title} />
              </Link>
            ))}
          </ContentRow>
        )}

        {firstRows.map((row) => (
          <ContentRow key={row.id} title={row.name}>
            {row.items.map((t) => <Poster key={t.id} item={t} />)}
          </ContentRow>
        ))}

        {data.channels.length > 0 && (
          <ContentRow title="Browse Live Channels" arrow="dim" gap={8}>
            {data.channels.map((c) => (
              <Link key={c.id} to={c.to} className="shrink-0">
                <ChannelTile image={c.image} name={c.title} />
              </Link>
            ))}
          </ContentRow>
        )}

        <PromoBanner {...sample.promo} />

        {laterRows.map((row) => (
          <ContentRow key={row.id} title={row.name} arrow="bright">
            {row.items.map((t) => <Poster key={t.id} item={t} />)}
          </ContentRow>
        ))}
      </div>
    </div>
  )
}
