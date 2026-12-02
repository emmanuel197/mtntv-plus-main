// What a page shows while its content comes from the server, and when that fails.
// Used by every screen that loads real content (details pages, Home, Movies, Live TV).
import { LoaderCircle, WifiOff } from 'lucide-react'

export function LoadingScreen({ label = 'Loading' }) {
  return (
    <div className="flex min-h-[60vh] items-center justify-center">
      <LoaderCircle className="size-10 animate-spin text-brand md:size-[calc(56*var(--d))]" aria-label={label} />
    </div>
  )
}

export function LoadFailed({ onRetry, text = "We couldn't load this. Check your connection and try again." }) {
  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center gap-3 px-8 text-center md:gap-[calc(16*var(--d))]">
      <WifiOff className="size-9 text-brand md:size-[calc(48*var(--d))]" />
      <p className="max-w-sm text-sm text-white/70 md:max-w-[calc(520*var(--d))] md:text-[calc(18*var(--d))]">{text}</p>
      <button
        type="button"
        onClick={onRetry}
        className="mt-2 h-11 cursor-pointer rounded-full bg-brand px-8 text-sm font-semibold text-black hover:opacity-90 md:h-[calc(56*var(--d))] md:text-[calc(16*var(--d))]"
      >
        Try again
      </button>
    </div>
  )
}
