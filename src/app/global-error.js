'use client'

/** Last resort if even the root layout fails: plain page with its own <html>/<body>. */
export default function GlobalError({ retry }) {
  return (
    <html lang="en">
      <body style={{ fontFamily: 'system-ui, sans-serif', display: 'grid', placeItems: 'center', minHeight: '100vh', margin: 0, background: '#f5f9f3', color: '#23302a' }}>
        <title>Something went wrong · Fresh & Best</title>
        <div style={{ textAlign: 'center', padding: 24 }}>
          <h1 style={{ color: '#2f5129' }}>Something went wrong</h1>
          <p>Please try again, or refresh the page.</p>
          <button onClick={() => retry()} style={{ marginTop: 12, padding: '10px 20px', borderRadius: 12, border: 0, background: '#2f5129', color: '#fff', cursor: 'pointer' }}>
            Try again
          </button>
        </div>
      </body>
    </html>
  )
}
