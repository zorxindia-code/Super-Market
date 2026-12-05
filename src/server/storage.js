import 'server-only'
import fs from 'node:fs/promises'
import path from 'node:path'
import { del, put } from '@vercel/blob'
import { UPLOAD_DIR } from './config.js'

/**
 * Where product photos live:
 * - Vercel Blob when a store is connected (BLOB_READ_WRITE_TOKEN or BLOB_STORE_ID): Vercel's own disk
 *   is temporary, so files written there would vanish.
 * - Otherwise the local upload folder (Docker volume / dev), served by /uploads/[file].
 */
export const usingBlob = () => Boolean(process.env.BLOB_READ_WRITE_TOKEN || process.env.BLOB_STORE_ID)

const isOurBlob = (url) => {
  try {
    return new URL(url).hostname.endsWith('.blob.vercel-storage.com')
  } catch {
    return false
  }
}

/** Stores the (already checked) bytes under `name` and returns the public URL. */
export async function storeFile(name, bytes, contentType) {
  if (usingBlob()) {
    const blob = await put(`products/${name}`, bytes, {
      access: 'public',
      contentType,
      addRandomSuffix: false, // the name is already a random UUID
      cacheControlMaxAge: 31536000, // names never change, so cache for a year
    })
    return blob.url
  }
  await fs.mkdir(UPLOAD_DIR, { recursive: true })
  await fs.writeFile(path.join(UPLOAD_DIR, name), bytes, { flag: 'wx' })
  return `/uploads/${name}`
}

/** Deletes a photo we stored (never anything else: other sites' URLs and paths are ignored). */
export async function deleteFile(url) {
  if (!url) return
  if (url.startsWith('/uploads/')) {
    await fs.unlink(path.join(UPLOAD_DIR, path.basename(url))).catch(() => {})
  } else if (usingBlob() && isOurBlob(url)) {
    await del(url).catch((e) => console.error('[storage] could not delete', url, e.message))
  }
}
