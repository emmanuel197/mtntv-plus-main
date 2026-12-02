// Load something from the server for a screen, and remember it while the app is open, so going back
// to a page shows it straight away. Returns { data, error, loading, retry }.
//
//   const { data, loading } = useServerData(`movie:${id}`, () => loadMovie(id))
//
// The key names the data (and includes the signed-in person, so one account never sees another's).
// A null key = don't load anything yet.
import { useCallback, useEffect, useRef, useState } from 'react'
import { getSession } from '@/auth/session.js'

const cache = new Map()

export function useServerData(key, load) {
  const fullKey = key == null ? null : `${getSession()?.userId ?? 'guest'}|${key}`
  const loadRef = useRef(load)
  useEffect(() => {
    loadRef.current = load
  })
  const [answer, setAnswer] = useState({ key: null, data: null, error: null })
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    if (fullKey == null || cache.has(fullKey)) return
    let stillHere = true // ignore a late answer for a page the person already left
    loadRef.current().then(
      (data) => {
        cache.set(fullKey, data)
        if (stillHere) setAnswer({ key: fullKey, data, error: null })
      },
      (error) => stillHere && setAnswer({ key: fullKey, data: null, error }),
    )
    return () => {
      stillHere = false
    }
  }, [fullKey, attempt])

  const retry = useCallback(() => {
    if (fullKey) cache.delete(fullKey)
    setAnswer({ key: null, data: null, error: null })
    setAttempt((n) => n + 1)
  }, [fullKey])

  if (fullKey == null) return { data: null, error: null, loading: false, retry }
  if (cache.has(fullKey)) return { data: cache.get(fullKey), error: null, loading: false, retry }
  if (answer.key === fullKey) return { data: answer.data, error: answer.error, loading: false, retry }
  return { data: null, error: null, loading: true, retry }
}
