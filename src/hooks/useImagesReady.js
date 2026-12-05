import { useEffect, useState } from 'react'

const MIN = 450 // ms the shimmer shows at least, so it never just flickers
const MAX = 2500 // ms at most: a slow image keeps its own shimmer inside the card instead

/** False until every url has loaded (between MIN and MAX ms). Starts over when `key` changes. */
export function useImagesReady(urls, key) {
  const [ready, setReady] = useState(false)

  useEffect(() => {
    setReady(false)
    let alive = true
    const loads = urls.map(
      (src) =>
        new Promise((done) => {
          const im = new Image()
          im.onload = im.onerror = done
          im.src = src
        }),
    )
    const wait = (ms) => new Promise((r) => setTimeout(r, ms))
    Promise.race([Promise.all([Promise.all(loads), wait(MIN)]), wait(MAX)]).then(() => alive && setReady(true))
    return () => {
      alive = false
    }
    // urls is derived from key; restarting on key alone avoids re-running on every render
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key])

  return ready
}
