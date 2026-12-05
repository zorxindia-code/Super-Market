import 'server-only'
import fs from 'node:fs/promises'
import path from 'node:path'
import crypto from 'node:crypto'
import { MAX_UPLOAD_BYTES, UPLOAD_DIR } from './config.js'

// Allowed image types, with the file signature ("magic bytes") each must start with
export const TYPES = {
  'image/jpeg': { ext: '.jpg', ok: (b) => b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff },
  'image/png': { ext: '.png', ok: (b) => [0x89, 0x50, 0x4e, 0x47].every((x, i) => b[i] === x) },
  'image/webp': { ext: '.webp', ok: (b) => b.toString('latin1', 0, 4) === 'RIFF' && b.toString('latin1', 8, 12) === 'WEBP' },
}
export const EXT_TYPES = Object.fromEntries(Object.entries(TYPES).map(([t, v]) => [v.ext, t]))

/**
 * Checks and saves an uploaded image. The browser's type can be faked, so the real bytes are checked too.
 * Saved under a random name: the user's file name is never used. Returns the public URL or { error }.
 */
export async function saveImage(file) {
  const type = TYPES[file.type]
  if (!type) return { error: 'Only JPG, PNG or WebP images' }
  if (file.size > MAX_UPLOAD_BYTES) return { error: 'Image must be 3 MB or smaller' }
  const bytes = Buffer.from(await file.arrayBuffer())
  if (bytes.length < 12 || !type.ok(bytes)) return { error: 'That file is not a valid image' }
  const name = crypto.randomUUID() + type.ext
  await fs.mkdir(UPLOAD_DIR, { recursive: true })
  await fs.writeFile(path.join(UPLOAD_DIR, name), bytes, { flag: 'wx' })
  return { url: `/uploads/${name}` }
}

/** Deletes one of our uploaded files (never anything outside the upload folder). */
export function removeImage(url) {
  if (!url?.startsWith('/uploads/')) return
  fs.unlink(path.join(UPLOAD_DIR, path.basename(url))).catch(() => {})
}
