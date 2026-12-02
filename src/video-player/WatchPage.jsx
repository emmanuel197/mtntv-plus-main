// The watch page (/watch/:kind/:id) — where every Watch Now, episode, trailer and live channel goes.
// Same order as WONA's WatchPage:
//   1. Signed out?  The SignedInOnly guard (in AppRouter) has already sent the person to Sign In,
//      and brings them back here afterwards.
//   2. Ask the CRM if they have a bundle running (trailers skip this: they're free).
//   3. No bundle → "You have no active bundle" with a Get Bundle button (→ /bundles).
//   4. Bundle → ask the video server for this title's stream address, then play it.
// kind: movie (text id or number) · episode (number) · live (channel text id)
//       · trailer (movie number) · episode-trailer (episode number)
import { useCallback, useEffect, useState } from 'react'
import { Link, useNavigate, useParams, useSearchParams } from 'react-router'
import { ArrowLeft, LoaderCircle, TriangleAlert } from 'lucide-react'
import { checkActiveBundle } from '@/bundles/active-bundle.js'
import { streamUrl } from '@/catalogue/catalogue-requests.js'
import VideoPlayer from './VideoPlayer.jsx'
import { useIdle } from './useIdle.js'

const FREE_KINDS = ['trailer', 'episode-trailer']

export default function WatchPage() {
  const { kind, id } = useParams()
  const [params] = useSearchParams()
  const title = params.get('title') || ''
  const navigate = useNavigate()
  const isFree = FREE_KINDS.includes(kind)
  // 'checking' | 'loading' | 'playing' | 'none' (no bundle) | 'error'
  const [state, setState] = useState({ step: 'checking', src: null, message: '' })
  const [attempt, setAttempt] = useState(0) // "Try again" bumps this to start over

  useEffect(() => {
    let stillHere = true // ignore late answers if the person has already left the page
    ;(async () => {
      const bundle = isFree ? 'active' : await checkActiveBundle()
      if (!stillHere) return
      if (bundle === 'none') return setState({ step: 'none' })
      if (bundle === 'error') return setState({ step: 'error', message: "We couldn't check your bundle." })
      setState({ step: 'loading' })
      try {
        const src = await streamUrl(kind, id)
        if (stillHere) setState({ step: 'playing', src })
      } catch (e) {
        if (stillHere) setState({ step: 'error', message: friendly(e) })
      }
    })()
    return () => {
      stillHere = false
    }
  }, [kind, id, isFree, attempt])

  const tryAgain = () => {
    setState({ step: 'checking' })
    setAttempt((n) => n + 1)
  }
  // useCallback: the player restarts if this function changes, so keep it the same between renders
  const playerFailed = useCallback((message) => setState({ step: 'error', message }), [])

  // The title bar hides like the video's controls bar: after 3 s without moving the mouse or
  // touching the screen, but only while the video is actually playing (paused = always shown)
  const [videoPlaying, setVideoPlaying] = useState(false)
  const idle = useIdle(3)
  const hideBar = state.step === 'playing' && videoPlaying && idle

  return (
    // cursor-none: the mouse pointer hides together with the bar, as video players do
    <div className={`fixed inset-0 z-50 flex flex-col bg-black ${hideBar ? 'cursor-none' : ''}`}>
      <div
        className={`absolute inset-x-0 top-0 z-10 flex items-center gap-3 bg-gradient-to-b from-black/70 to-transparent p-4 transition-opacity duration-300 md:gap-[calc(16*var(--d))] md:px-[calc(53*var(--d))] md:py-[calc(32*var(--d))] ${
          hideBar ? 'pointer-events-none opacity-0' : 'opacity-100'
        }`}
      >
        <button
          type="button"
          onClick={() => navigate(-1)}
          aria-label="Back"
          className="flex size-10 shrink-0 cursor-pointer items-center justify-center rounded-full bg-white/10 hover:bg-white/20 md:size-[calc(52*var(--d))]"
        >
          <ArrowLeft className="size-5 md:size-[calc(26*var(--d))]" />
        </button>
        {title && <h1 className="truncate text-base font-semibold md:text-[calc(24*var(--d))]">{title}</h1>}
      </div>

      {state.step === 'playing' ? (
        <VideoPlayer src={state.src} onFatalError={playerFailed} onPlayingChange={setVideoPlaying} controlsVisible={!hideBar} />
      ) : (
        <div className="flex flex-1 items-center justify-center px-8 text-center">
          {(state.step === 'checking' || state.step === 'loading') && (
            <LoaderCircle className="size-10 animate-spin text-brand md:size-[calc(56*var(--d))]" aria-label="Loading the video" />
          )}

          {state.step === 'none' && (
            <Message title="You have no active bundle" text="Choose a bundle from the list to enjoy MTN TV+ movies, shows and live channels.">
              <Link to="/bundles" className={yellowButton}>
                Get Bundle
              </Link>
            </Message>
          )}

          {state.step === 'error' && (
            <Message icon title="This video can't play right now" text={state.message}>
              <button type="button" onClick={tryAgain} className={yellowButton}>
                Try again
              </button>
            </Message>
          )}
        </div>
      )}
    </div>
  )
}

// The server's "not found"-style answers mean the title isn't available to this person
function friendly(error) {
  const text = String(error?.message || '')
  if (/not found|no video link/i.test(text)) return "This title isn't available right now. Please try another one."
  if (!error?.response && /network|timeout/i.test(text)) return 'Check your connection and try again.'
  return text || 'Something went wrong while loading the video.'
}

const yellowButton =
  'flex h-12 min-w-40 cursor-pointer items-center justify-center rounded-full bg-brand px-8 text-base font-semibold text-black hover:opacity-90 md:h-[calc(60*var(--d))] md:min-w-[calc(220*var(--d))] md:text-[calc(18*var(--d))]'

function Message({ icon, title, text, children }) {
  return (
    <div className="flex max-w-sm flex-col items-center gap-3 md:max-w-[calc(560*var(--d))] md:gap-[calc(16*var(--d))]">
      {icon && <TriangleAlert className="size-9 text-brand md:size-[calc(48*var(--d))]" />}
      <h2 className="text-xl font-bold md:text-[calc(32*var(--d))]">{title}</h2>
      <p className="text-sm text-white/65 md:text-[calc(18*var(--d))]">{text}</p>
      <div className="mt-3 md:mt-[calc(16*var(--d))]">{children}</div>
    </div>
  )
}
