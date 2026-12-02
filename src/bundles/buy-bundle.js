// Buying a bundle (WONA's purchase call). One request to the CRM:
//   who (account name), which product id, an email for the receipt, and whether to really bill.
// The CRM answers with `redirect_url`: MTN's billing page, where the person confirms the payment.
// With billing off (VITE_BILLING not "true") the CRM records a test order and charges no one.
import { env } from '@/app-settings/env.js'
import { crmWithAppLogin } from '@/server-connection/crm-api.js'
import { crm } from '@/server-connection/server-addresses.js'
import { getSession } from '@/auth/session.js'

const FAILED = 'Sorry, your subscription failed. Try again.'
// The CRM takes about a minute to activate a bundle (62 s measured 2026-12-01), far longer than
// the 20 s our other CRM calls allow — so this one call waits up to 90 s
const PURCHASE_TIMEOUT = 90_000

// Answers { redirectUrl } (may be empty for a test order) or { error }
export async function buyBundle(productId, email) {
  const username = getSession()?.username
  if (!username) return { error: 'Please sign in again to buy a bundle.' }
  try {
    const { data } = await crmWithAppLogin.post(crm.purchase(), {
      subscriber_uid: username,
      subscription_type: 'one-off', // WONA always sends this; auto-renew is chosen by the product id
      email,
      bill: env.billing,
      product_id: productId,
      medium: 'web',
    }, { timeout: PURCHASE_TIMEOUT })
    if (data.status !== 'ok') return { error: data.message || FAILED }
    return { redirectUrl: data.redirect_url || '' }
  } catch (e) {
    return { error: e.response?.data?.message || FAILED }
  }
}
