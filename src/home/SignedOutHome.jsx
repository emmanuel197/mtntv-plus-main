// Home for people who aren't signed in. MTN TV+'s server only shows content to signed-in people,
// and its public "landing page" settings are empty, so there are no real titles to show here.
// Instead of sample posters: a welcome card with Sign in / Create account, and a way into Shorts
// (which stays open to everyone). Reuses the sign-in screens' frame (auth/AuthShell.jsx).
import { Link } from 'react-router'
import AuthShell from '@/auth/AuthShell.jsx'
import { YellowButton } from '@/auth/AuthParts.jsx'

export default function SignedOutHome() {
  return (
    <AuthShell title="Welcome to MTN TV+" subtitle="Movies, series and live TV on MTN. Sign in with your MTN number to start watching.">
      <div className="flex flex-col gap-3 md:gap-[calc(16*var(--d))]">
        <Link to="/signin">
          <YellowButton>Sign in</YellowButton>
        </Link>
        <Link
          to="/signup"
          className="flex h-12 items-center justify-center rounded-full border border-white/30 bg-white/10 text-base hover:bg-white/15 md:h-[calc(60*var(--d))] md:text-[calc(18*var(--d))]"
        >
          Create a free account
        </Link>
        <Link to="/shorts" className="mt-1 text-center text-[13px] text-brand hover:underline md:text-[calc(15*var(--d))]">
          Watch MTN TV+ Shorts without an account
        </Link>
      </div>
    </AuthShell>
  )
}
