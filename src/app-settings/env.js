// One place that reads environment variables, so the rest of the app
// imports `env` instead of touching import.meta.env directly.
const read = (key, fallback = '') => import.meta.env[key] ?? fallback

export const env = {
  clientApiUrl: read('VITE_CLIENT_API_URL'),
  cmUrl: read('VITE_CM_URL'),
  // Which operator to run as; its id and username prefix come from app-settings/operators.js
  operatorUid: read('VITE_OPERATOR_UID', 'mtnssd'),
  countryCallingCode: read('VITE_COUNTRY_CALLING_CODE', '211'),
  cmUsername: read('VITE_CM_USERNAME'),
  cmPassword: read('VITE_CM_PASSWORD'),
  imageAccessKey: read('VITE_IMAGE_ACCESS_KEY'),
  bypassAuth: read('VITE_BYPASS_AUTH') === 'true',
  // The hidden shared password behind phone + code sign-in (never shown to users)
  defaultPassword: read('VITE_DEFAULT_PASSWORD'),
  // Charge people for real when they buy a bundle? Only the exact word "true" does.
  // Anything else (or unset) = test orders: the CRM records the purchase but bills no one.
  // Must be VITE_BILLING=true on the live site.
  billing: read('VITE_BILLING') === 'true',
}
