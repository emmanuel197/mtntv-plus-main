// The bundles people can buy — MTN TV+ South Sudan plans, from the PM (2026-12-01).
// There is no "list of packages" call on the server, so the list lives in the app (as in AfriPlay and WONA).
//
// Every plan comes in two kinds, each with its own CRM product id (sent when buying):
//   one-off     pay once; the bundle simply ends after its validity
//   auto-renew  renews itself at the end of each period until cancelled
export const bundlePlans = [
  { uid: 'daily', name: 'Daily Delight', validity: '1 day', price: 3500, currency: 'SSP', productId: { 'one-off': 943, 'auto-renew': 1006 } },
  { uid: 'three-day', name: 'Three-day Thrills', validity: '3 days', price: 8100, currency: 'SSP', productId: { 'one-off': 944, 'auto-renew': 1007 } },
  { uid: 'weekly', name: 'Weekly Wonder', validity: '7 days', price: 16600, currency: 'SSP', productId: { 'one-off': 966, 'auto-renew': 1008 } },
  { uid: 'monthly', name: 'Monthly Magic', validity: '30 days', price: 59300, currency: 'SSP', productId: { 'one-off': 962, 'auto-renew': 1009 } },
]

// What each card lists under the price (the same for every plan; only the length differs)
export const planDetails = (plan) => ['Unlimited Live TV, movies & shows', `Valid for ${plan.validity}`, 'One-off or auto-renew']

// "3,500 SSP" — whole pounds with thousands commas, currency after (as the PM writes it)
export const formatPrice = (price, currency) => `${price.toLocaleString('en-US')} ${currency}`
