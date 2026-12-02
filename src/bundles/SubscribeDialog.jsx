// The pop-up after tapping Subscribe — WONA/AfriPlay's purchase steps:
//   1. choose One-off or Auto-renew (every MTN TV+ plan has both, each its own product id)
//   2. "You will be billed …" + email for the receipt
//   3. Continue → buy (bundles/buy-bundle.js). The CRM answers with MTN's billing page, and we go
//      there to confirm the payment. A test order (billing off) has no such page, so we say it's
//      done and offer to start watching.
import { useState } from 'react'
import { X } from 'lucide-react'
import { goTo } from '@/auth/destination.js'
import { formatPrice } from './bundle-plans.js'
import { buyBundle } from './buy-bundle.js'

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const KIND_LABEL = { 'one-off': 'One-off', 'auto-renew': 'Auto-renew' }

export default function SubscribeDialog({ plan, onClose }) {
  const [kind, setKind] = useState(null) // 'one-off' | 'auto-renew'
  const [email, setEmail] = useState('')
  const [tried, setTried] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [done, setDone] = useState(false)

  const emailOk = EMAIL.test(email)
  const price = formatPrice(plan.price, plan.currency)

  const confirm = async () => {
    setTried(true)
    if (!emailOk || busy) return
    setBusy(true)
    setError('')
    const result = await buyBundle(plan.productId[kind], email)
    if (result.error) {
      setBusy(false)
      return setError(result.error)
    }
    // Real purchase → MTN's billing page; test order → "done" message here
    if (result.redirectUrl) return goTo(result.redirectUrl)
    setBusy(false)
    setDone(true)
  }

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/70 px-5" onClick={busy ? undefined : onClose}>
      <div onClick={(e) => e.stopPropagation()} className="relative w-full max-w-md rounded-2xl border border-white/10 bg-[#111] p-5 md:max-w-[calc(560*var(--d))] md:rounded-[calc(24*var(--d))] md:p-[calc(32*var(--d))]">
        {!busy && (
          <button type="button" onClick={onClose} aria-label="Close" className="absolute top-3 right-3 text-white/50 hover:text-white">
            <X size={18} />
          </button>
        )}

        {done ? (
          <>
            <h2 className="pr-6 text-base font-semibold md:text-[calc(22*var(--d))]">You're subscribed</h2>
            <p className="mt-2 text-xs text-white/60 md:text-[calc(15*var(--d))]">
              {plan.name} ({KIND_LABEL[kind].toLowerCase()}) is now active. Enjoy MTN TV+.
            </p>
            <button type="button" onClick={() => goTo('/')} className={`mt-5 w-full ${yellow}`}>
              Start watching
            </button>
          </>
        ) : !kind ? (
          <>
            <h2 className="pr-6 text-base font-semibold md:text-[calc(22*var(--d))]">
              You have selected {plan.name} for {price}
            </h2>
            <p className="mt-1.5 text-xs text-white/55 md:text-[calc(15*var(--d))]">
              One-off ends after {plan.validity}. Auto-renew renews every {plan.validity} until you cancel it.
            </p>
            <div className="mt-5 flex gap-2.5">
              <button type="button" onClick={() => setKind('one-off')} className={`flex-1 ${yellow}`}>
                One-off
              </button>
              <button type="button" onClick={() => setKind('auto-renew')} className={`flex-1 ${outline}`}>
                Auto-renew
              </button>
            </div>
          </>
        ) : (
          <>
            <h2 className="pr-6 text-base font-semibold md:text-[calc(22*var(--d))]">Continue with {KIND_LABEL[kind].toLowerCase()}?</h2>
            <p className="mt-1.5 text-xs text-white/55 md:text-[calc(15*var(--d))]">
              You will be billed {price} for {plan.name}
              {kind === 'auto-renew' ? `, every ${plan.validity} until you cancel` : ''}.
            </p>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && confirm()}
              placeholder="Email for your receipt"
              disabled={busy}
              className="mt-4 h-11 w-full rounded-xl border border-white/15 bg-white/5 px-4 text-sm outline-none focus:border-brand md:h-[calc(56*var(--d))] md:text-[calc(16*var(--d))]"
            />
            {tried && !emailOk && <p className="mt-1.5 text-xs text-[#f97066]">Enter a valid email</p>}
            {error && <p className="mt-1.5 text-xs text-[#f97066]">{error}</p>}
            {busy && <p className="mt-1.5 text-xs text-white/55">Activating your bundle. This can take up to a minute; please keep this page open.</p>}
            <div className="mt-5 flex gap-2.5">
              <button type="button" disabled={busy} onClick={() => setKind(null)} className={`flex-1 ${outline}`}>
                Back
              </button>
              <button type="button" disabled={busy} onClick={confirm} className={`flex-1 ${yellow}`}>
                {busy ? 'Activating…' : 'Continue'}
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  )
}

const yellow =
  'h-10 rounded-full bg-brand text-[13px] font-semibold text-black disabled:opacity-60 md:h-[calc(52*var(--d))] md:text-[calc(16*var(--d))]'
const outline = 'h-10 rounded-full border border-white/30 text-[13px] disabled:opacity-60 md:h-[calc(52*var(--d))] md:text-[calc(16*var(--d))]'
