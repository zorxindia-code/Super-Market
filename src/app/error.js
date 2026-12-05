'use client'

import { useEffect } from 'react'
import { RotateCw } from 'lucide-react'

/** Shown instead of a blank/broken page when something fails while rendering (site or admin). */
export default function Error({ error, retry }) {
  useEffect(() => console.error(error), [error])
  return (
    <div className="grid min-h-svh place-items-center bg-paper px-5 text-center">
      <div className="max-w-md">
        <p className="font-display text-5xl font-bold text-forest-dark">Oops</p>
        <h1 className="mt-3 text-xl font-semibold text-ink">Something went wrong</h1>
        <p className="mt-2 text-ink/60">
          Please try again. If you kept this page open for a while, the site may have been updated: refreshing fixes it.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <button onClick={() => retry()} className="btn rounded-xl bg-forest-dark font-semibold text-white hover:bg-forest">
            <RotateCw size={18} /> Try again
          </button>
          <button onClick={() => window.location.reload()} className="btn rounded-xl border border-forest font-semibold text-forest hover:bg-forest hover:text-white">
            Refresh page
          </button>
        </div>
        {error?.digest && <p className="mt-6 text-xs text-ink/40">Error code: {error.digest}</p>}
      </div>
    </div>
  )
}
