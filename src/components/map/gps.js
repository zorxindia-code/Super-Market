const NO_GEO = 'Your browser can’t share your location. Search or tap the map instead.'
const DENIED = 'Couldn’t get your location. Allow location access, or search / tap the map.'

/**
 * The device's position, sharpened over time: phones answer first from Wi-Fi or cell towers (hundreds
 * of metres off) and get better as GPS locks on, so this keeps watching for up to maxMs and keeps the
 * best fix. onFix({ lat, lng, accuracy }) runs for each better fix (accuracy in metres).
 * Returns { done, stop }: done resolves with the best fix, { error }, or { stopped } after stop().
 */
export function bestPosition(onFix, { maxMs = 20000, goodEnough = 15 } = {}) {
  let finish = () => {}
  const done = new Promise((resolve) => {
    if (!navigator.geolocation) return resolve({ error: NO_GEO })
    let best = null
    let over = false
    let watch = null
    const timer = setTimeout(() => finish(), maxMs)
    finish = (result) => {
      if (over) return
      over = true
      clearTimeout(timer)
      if (watch != null) navigator.geolocation.clearWatch(watch)
      resolve(result ?? best ?? { error: DENIED })
    }
    watch = navigator.geolocation.watchPosition(
      (p) => {
        const fix = { lat: p.coords.latitude, lng: p.coords.longitude, accuracy: Math.max(1, Math.round(p.coords.accuracy)) }
        if (best && fix.accuracy >= best.accuracy) return
        best = fix
        onFix?.(fix)
        if (fix.accuracy <= goodEnough) finish()
      },
      () => finish(),
      { enableHighAccuracy: true, timeout: maxMs, maximumAge: 0 },
    )
  })
  return { done, stop: () => finish({ stopped: true }) }
}
