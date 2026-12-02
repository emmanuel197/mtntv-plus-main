// Every request for real content: movies, series, categories, channels, the TV guide and video links.
// All of them go to the Uniqcast Client API as the signed-in person (clientApi adds the login pass and
// renews it when it runs out). Answers come back raw; catalogue/shape.js turns them into what screens draw.
//
// Server rules learned the hard way (wiki: known-pitfalls.md):
//   - listing calls need ?packages=<the person's package ids>, or they fail with code 1034
//   - a movie's video link wants its text id (uid, e.g. "longonyo"), not its number
//   - an episode's video link wants its number; a channel's wants its text id (uid)
import { clientApi } from '@/server-connection/client-api.js'
import { operator } from '@/app-settings/operators.js'
import { getSession } from '@/auth/session.js'

const op = () => operator.operator_uid
const me = () => getSession()?.userId

// GET + unwrap { status: 'ok', data } — anything else becomes an error with the server's message
async function get(path, params) {
  const { data } = await clientApi.get(path, { params })
  if (data?.status !== 'ok') throw new Error(data?.data?.message || 'The server could not answer')
  return data.data
}

// The person's package ids as "986,987,…" — asked once per signed-in person, then reused
let packagesFor = { user: null, promise: null }
export function packages() {
  if (packagesFor.user !== me() || !packagesFor.promise) {
    packagesFor = {
      user: me(),
      promise: get(`v1/${op()}/users/${me()}/packages`, { device_class: 'desktop' })
        .then((list) => list.map((p) => p.id).join(','))
        .catch((e) => {
          packagesFor.promise = null // let the next call try again
          throw e
        }),
    }
  }
  return packagesFor.promise
}

// ── Movies & series ──
export const vodCategories = async () => get(`v3/${op()}/categories/vod`, { packages: await packages() })
// Rows of titles for some categories: [{ id, content: [{ id, uid, type, title, image_id, year, … }] }]
export const categoryContent = async (ids) =>
  get(`v1/${op()}/categories/vod/content`, { packages: await packages(), categories: ids.join(',') })
export const allMovies = async () => get(`v1/${op()}/users/${me()}/movies`, { packages: await packages() })
export const movie = (id) => get(`v1/${op()}/users/${me()}/movies/${id}`)
export const series = (id) => get(`v1/${op()}/users/${me()}/series/${id}`)
export const related = async (kind, id) =>
  get(`v1/${op()}/vod/${kind === 'show' ? 'series' : 'movies'}/${id}/related`, { packages: await packages() })
export const genres = () => get(`v1/${op()}/genres`)
export const ageRatings = () => get(`v1/${op()}/age_ratings`)

// ── Live TV ──
export const channels = async () => get(`v2/${op()}/channels`, { packages: await packages() })
export const channelCategories = () => get(`v1/${op()}/categories/channels`)
// What's on: [{ id: channelId, shows: [{ id, start, end, title }] }], times in UTC
export const guide = (channelIds, from, to) =>
  get(`v2/${op()}/shows/grid/lite`, { channels: channelIds.join(','), start_date: from.toISOString(), end_date: to.toISOString() })

// ── Video links (the server checks the person's bundle before answering) ──
// kind: movie (uid or number) · episode (number) · live (channel uid) · trailer (movie number)
//       · episode-trailer (episode number). Answers the .m3u8 address.
export async function streamUrl(kind, id) {
  let path
  if (kind === 'movie') {
    // A movie number is swapped for its text id first (the link call only knows the text id)
    const uid = /^\d+$/.test(String(id)) ? (await movie(id)).uid : id
    path = `vod/movies/${uid}`
  } else if (kind === 'episode') path = `vod/episodes/${id}`
  else if (kind === 'live') path = `live/channels/${id}`
  else if (kind === 'trailer') path = `vod/trailers/movies/${id}`
  else if (kind === 'episode-trailer') path = `vod/trailers/episodes/${id}`
  else throw new Error(`Unknown kind "${kind}"`)
  const data = await get(`v1/${op()}/users/${me()}/${path}`)
  if (!data?.url) throw new Error('No video link for this title')
  return data.url
}
