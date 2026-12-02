// "Has the person stopped moving?" — true after `seconds` without a mouse move, tap, scroll or key
// press, false again on the next one. The watch page uses it to hide its title bar the way the
// video's own controls bar hides.
import { useEffect, useState } from 'react'

const ACTIVITY = ['pointermove', 'pointerdown', 'touchstart', 'keydown', 'wheel']

export function useIdle(seconds = 3) {
  const [idle, setIdle] = useState(false)

  useEffect(() => {
    let timer
    const wake = () => {
      setIdle(false)
      clearTimeout(timer)
      timer = setTimeout(() => setIdle(true), seconds * 1000)
    }
    ACTIVITY.forEach((e) => window.addEventListener(e, wake, { passive: true }))
    timer = setTimeout(() => setIdle(true), seconds * 1000) // start counting as soon as the page opens
    return () => {
      clearTimeout(timer)
      ACTIVITY.forEach((e) => window.removeEventListener(e, wake))
    }
  }, [seconds])

  return idle
}
