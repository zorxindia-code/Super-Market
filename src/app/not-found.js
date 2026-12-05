import Link from 'next/link'

export const metadata = { title: 'Page not found' }

/** A real 404 page (a redirect here confused React's dev-mode timing and hid the 404 from search engines). */
export default function NotFound() {
  return (
    <div className="grid min-h-svh place-items-center bg-paper px-5 text-center">
      <div className="max-w-md">
        <p className="font-display text-7xl font-bold text-forest-dark">404</p>
        <h1 className="mt-3 text-xl font-semibold text-ink">Page not found</h1>
        <p className="mt-2 text-ink/60">The page you’re looking for doesn’t exist or has moved.</p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Link href="/" className="btn rounded-xl bg-forest-dark font-semibold text-white hover:bg-forest">
            Back to home
          </Link>
          <Link href="/products" className="btn rounded-xl border border-forest font-semibold text-forest hover:bg-forest hover:text-white">
            Browse products
          </Link>
        </div>
      </div>
    </div>
  )
}
