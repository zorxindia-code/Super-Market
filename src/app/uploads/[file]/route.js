import fs from 'node:fs/promises'
import path from 'node:path'
import { UPLOAD_DIR } from '../../../server/config.js'
import { EXT_TYPES } from '../../../server/uploads.js'

// Our upload names only: a UUID plus an allowed image extension (no paths, no tricks)
const SAFE = /^[0-9a-f-]{36}\.(jpg|png|webp)$/

/** Serves admin-uploaded photos. Names never change, so browsers may cache them forever. */
export async function GET(_req, { params }) {
  const { file } = await params
  if (!SAFE.test(file)) return new Response('Not found', { status: 404 })
  try {
    const body = await fs.readFile(path.join(UPLOAD_DIR, file))
    return new Response(body, {
      headers: {
        'Content-Type': EXT_TYPES[path.extname(file)],
        'Cache-Control': 'public, max-age=31536000, immutable',
        'X-Content-Type-Options': 'nosniff',
        'Content-Security-Policy': "default-src 'none'; sandbox",
      },
    })
  } catch {
    return new Response('Not found', { status: 404 })
  }
}
