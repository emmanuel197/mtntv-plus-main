// Turns the server's raw answers into the shapes our screens already draw (the same shapes the sample
// data used), so the cards, rows and details page don't need to know where their data came from.
//   card     { id, uid, type: 'movie' | 'show', title, image, metadata, genres }
//   details  card + { year, duration, rating, maturity, description, cast, seasons, backdrop, … }
//   channel  { id, uid, type: 'channel', title, image, metadata, genres }
import { env } from '@/app-settings/env.js'

// The server sends picture numbers; this is the address that shows one
export const imageUrl = (id) =>
  id == null ? null : `${env.clientApiUrl}/api/client/v1/global/images/${id}?accessKey=${env.imageAccessKey}`

// 109 minutes → "1h 49m"
export function runtime(minutes) {
  if (!minutes) return null
  const h = Math.floor(minutes / 60)
  const m = Math.round(minutes % 60)
  return h ? `${h}h${m ? ` ${m}m` : ''}` : `${m}m`
}

const typeOf = (raw) => (raw.type === 'series' || raw.seasons ? 'show' : 'movie')

// A title in a category row (rows carry image_id; the full movie list carries image_store_id)
export function card(raw) {
  const type = typeOf(raw)
  const length = type === 'movie' ? runtime(raw.duration) : 'Series'
  return {
    id: String(raw.id),
    uid: raw.uid,
    type,
    title: raw.title || raw.name || '',
    image: imageUrl(raw.image_id ?? raw.image_store_id ?? posterOf(raw)),
    metadata: [raw.year, length].filter(Boolean).join(' · '),
    genres: [],
    year: raw.year ? String(raw.year) : null,
    rating: raw.critics_rating ? String(raw.critics_rating) : null,
  }
}

// A picture of a given kind from a title's picture list ("POSTER", "TITLE_ART", …)
const store = (list, kind) => (Array.isArray(list) ? list.find((s) => s.type === kind)?.image_store_id : undefined)
const posterOf = (raw) => store(raw.movie_image_stores, 'POSTER') ?? store(raw.series_image_stores, 'POSTER')
const backdropOf = (raw) =>
  ['BACKGROUND', 'LANDSCAPE', 'BACKDROP', 'BANNER'].map((k) => store(raw.movie_image_stores ?? raw.series_image_stores, k)).find(Boolean)

// Everything the details page shows. lookups = { genres: {id: name}, ages: {id: "PG-13"} }
export function details(raw, lookups = {}) {
  const base = card(raw)
  const poster = imageUrl(posterOf(raw) ?? raw.image_store_id ?? raw.image_id)
  const backdropId = backdropOf(raw)
  const genreIds = raw.movie_genres ?? raw.genres ?? []
  return {
    ...base,
    image: poster ?? base.image,
    year: raw.year ? String(raw.year) : null,
    duration: base.type === 'movie' ? runtime(raw.duration) : null,
    rating: raw.critics_rating ? String(raw.critics_rating) : null,
    maturity: lookups.ages?.[raw.age_rating_id] ?? null,
    description: raw.description || '',
    genres: genreIds.map((g) => lookups.genres?.[g.id ?? g] ?? (typeof g === 'string' ? g : null)).filter(Boolean),
    // The server sends cast as one line of names: "Alex Taban, Harriett Chol"
    cast: String(raw.cast || '')
      .split(',')
      .map((name) => name.trim())
      .filter(Boolean)
      .map((name) => ({ name, role: '', photo: null })),
    seasons: (raw.seasons ?? []).map((s) => ({
      number: s.number,
      episodes: (s.episodes ?? []).map((ep) => ({
        id: String(ep.id),
        number: ep.number,
        title: ep.title,
        duration: runtime(ep.duration),
        image: imageUrl(ep.image_store?.[0]?.image_store_id) ?? poster,
        description: ep.description || '',
      })),
    })),
    backdrop: imageUrl(backdropId) ?? poster ?? base.image,
    hasRealBackdrop: Boolean(backdropId),
    hasTrailer: Boolean(raw.trailer_uid || raw.cm_trailer),
  }
}

export function channel(raw) {
  return {
    id: String(raw.id),
    uid: raw.uid,
    type: 'channel',
    title: raw.name || raw.short_name || raw.uid,
    image: imageUrl(raw.logos?.CARD ?? raw.logos?.NORMAL ?? raw.image_stores?.[0]?.id),
    metadata: 'TV Channel',
    genres: [],
  }
}

// [{ id: 981, name: 'Action' }] → { 981: 'Action' }
export const byId = (list, field) => Object.fromEntries((list ?? []).map((x) => [x.id, x[field]]))
