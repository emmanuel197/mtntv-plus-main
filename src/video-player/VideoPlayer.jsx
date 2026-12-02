// Plays one video address (.m3u8 = HLS, a stream cut into small pieces at several qualities).
// Chrome, Edge and Firefox can't play HLS by themselves, so hls.js feeds the pieces to the <video>;
// Safari plays HLS natively. The browser's own controls give play/pause, seeking, volume and full screen.
//
// Lessons from AfriPlay/WONA (wiki: known-pitfalls.md → Video):
//   - start at the top quality, or the first seconds look blurry
//   - recover from network and decoding errors instead of freezing
//   - browsers block autoplay with sound: if that happens, start muted (the person can unmute)
import { useEffect, useRef, useState } from 'react'
import Hls from 'hls.js'
import { Pause, Play } from 'lucide-react'

// Retry a failed stream-list download up to 6 times, waiting 1 s, 2 s, 4 s… (at most 8 s) between tries
const RETRY_PATIENTLY = {
  default: {
    maxTimeToFirstByteMs: 10_000,
    maxLoadTimeMs: 20_000,
    timeoutRetry: { maxNumRetry: 4, retryDelayMs: 1000, maxRetryDelayMs: 8000 },
    errorRetry: { maxNumRetry: 6, retryDelayMs: 1000, maxRetryDelayMs: 8000 },
  },
}

// onPlayingChange(true/false) tells the page when the video starts or stops (the watch page hides
// its title bar only while the video is playing).
// controlsVisible: the page's "show the controls now" (false after a few seconds without movement);
// the big play/pause button in the middle follows it, and always shows while paused.
export default function VideoPlayer({ src, onFatalError, onPlayingChange, controlsVisible = true }) {
  const videoRef = useRef(null)
  const [mutedStart, setMutedStart] = useState(false)
  const [playing, setPlaying] = useState(false)

  useEffect(() => {
    const video = videoRef.current
    if (!video) return
    const started = () => {
      setPlaying(true)
      onPlayingChange?.(true)
    }
    const stopped = () => {
      setPlaying(false)
      onPlayingChange?.(false)
    }
    video.addEventListener('playing', started)
    video.addEventListener('pause', stopped)
    video.addEventListener('ended', stopped)
    return () => {
      video.removeEventListener('playing', started)
      video.removeEventListener('pause', stopped)
      video.removeEventListener('ended', stopped)
    }
  }, [onPlayingChange])

  useEffect(() => {
    const video = videoRef.current
    if (!video || !src) return

    const play = () =>
      video.play().catch(() => {
        // Autoplay with sound was blocked → play muted and show the "tap to unmute" pill
        video.muted = true
        setMutedStart(true)
        video.play().catch(() => {})
      })

    // Safari: plays HLS itself
    if (video.canPlayType('application/vnd.apple.mpegurl') && !Hls.isSupported()) {
      video.src = src
      video.addEventListener('loadedmetadata', play, { once: true })
      return () => video.removeAttribute('src')
    }

    if (!Hls.isSupported()) {
      onFatalError?.('This browser cannot play the video.')
      return
    }

    const hls = new Hls({
      autoStartLoad: false,
      capLevelToPlayerSize: false,
      abrEwmaDefaultEstimate: 5_000_000,
      // MTN South Sudan's live server sometimes drops a connection (seen 2026-12-02): keep asking
      // for the stream lists instead of giving up after one try (hls.js's default for them)
      manifestLoadPolicy: RETRY_PATIENTLY,
      playlistLoadPolicy: RETRY_PATIENTLY,
    })
    hls.on(Hls.Events.MANIFEST_PARSED, (_, data) => {
      hls.startLevel = data.levels.length - 1 // the top quality
      hls.startLoad()
      play()
    })
    let recoveries = 0
    hls.on(Hls.Events.ERROR, (_, data) => {
      if (!data.fatal) return
      if (recoveries++ < 3) {
        if (data.type === Hls.ErrorTypes.MEDIA_ERROR) return hls.recoverMediaError()
        if (data.type === Hls.ErrorTypes.NETWORK_ERROR) {
          // The very first file (the stream list) failed: start over from it.
          // Anything later: carry on loading from where it stopped.
          if (/manifest/i.test(data.details)) return hls.loadSource(src)
          return hls.startLoad()
        }
      }
      hls.destroy()
      onFatalError?.('The video stopped and could not recover. Check your connection and try again.')
    })
    hls.loadSource(src)
    hls.attachMedia(video)
    return () => hls.destroy()
  }, [src, onFatalError])

  const unmute = () => {
    videoRef.current.muted = false
    setMutedStart(false)
  }

  const togglePlay = () => {
    const video = videoRef.current
    if (video.paused) video.play().catch(() => {})
    else video.pause()
  }
  const showCentreButton = !playing || controlsVisible

  return (
    <div className="relative size-full bg-black">
      {/* playsInline: phones play it in the page instead of forcing their own full-screen player */}
      <video ref={videoRef} controls playsInline className="size-full object-contain" />

      {/* Big play/pause in the middle — much easier to hit on a phone than the small one in the corner */}
      <button
        type="button"
        onClick={togglePlay}
        aria-label={playing ? 'Pause' : 'Play'}
        className={`absolute top-1/2 left-1/2 flex size-16 -translate-x-1/2 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full bg-black/55 text-white backdrop-blur-sm transition-opacity duration-300 hover:bg-black/70 md:size-[calc(96*var(--d))] ${
          showCentreButton ? 'opacity-100' : 'pointer-events-none opacity-0'
        }`}
      >
        {playing ? (
          <Pause className="size-7 md:size-[calc(40*var(--d))]" fill="currentColor" />
        ) : (
          <Play className="ml-1 size-7 md:size-[calc(40*var(--d))]" fill="currentColor" />
        )}
      </button>
      {mutedStart && (
        <button
          type="button"
          onClick={unmute}
          className="absolute bottom-20 left-1/2 -translate-x-1/2 cursor-pointer rounded-full bg-brand px-5 py-2.5 text-sm font-semibold text-black shadow-lg md:text-[calc(16*var(--d))]"
        >
          Tap to unmute
        </button>
      )}
    </div>
  )
}
