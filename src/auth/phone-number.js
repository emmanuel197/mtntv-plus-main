// Phone numbers (MTN South Sudan, from the PM's brief): users type ONLY their 9-digit number,
// which must start with 9 (e.g. 922098765) — no country code, no leading 0.
// The server's username for that number is the operator prefix + the number (e.g. "mtnss922098765"),
// and the login name adds "@operator" (e.g. "mtnss922098765@mtnssd").
import { operator } from '@/app-settings/operators.js'

const LENGTH = 9

// Keep only digits, at most 9. Also forgives what people often paste or type out of habit:
// "+211 922 098 765" → "922098765", "0922098765" → "922098765".
export function cleanNumber(typed) {
  let digits = typed.replace(/\D/g, '')
  if (digits.length > LENGTH && digits.startsWith('211')) digits = digits.slice(3)
  return digits.replace(/^0+/, '').slice(0, LENGTH)
}

export const isValidNumber = (number) => /^9\d{8}$/.test(number)

export const usernameFor = (number) => `${operator.username_prefix}${number}`

export const loginNameFor = (number) => `${usernameFor(number)}@${operator.operator_uid}`

// The number we're signing in with, kept between the number page and the code page
// (sessionStorage: forgotten when the tab closes)
const PENDING = 'mtntv:pending-number'
export const rememberNumber = (number) => sessionStorage.setItem(PENDING, number)
export const pendingNumber = () => sessionStorage.getItem(PENDING) || ''
export const forgetNumber = () => sessionStorage.removeItem(PENDING)
