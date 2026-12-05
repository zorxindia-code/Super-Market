import 'server-only'
import fs from 'node:fs/promises'
import path from 'node:path'
import { v2 as cloudinary } from 'cloudinary'
import { del, put } from '@vercel/blob'
import { UPLOAD_DIR } from './config.js'

/**
 * Where product photos live, first match wins:
 * - Cloudinary when CLOUDINARY_URL is set (photos go into the "SuperMarket" folder).
 * - Vercel Blob when a store is connected (BLOB_READ_WRITE_TOKEN or BLOB_STORE_ID).
 * - Otherwise the local upload folder (Docker volume / dev), served by /uploads/[file].
 */
export const CLOUD_FOLDER = 'SuperMarket'
const useCloudinary = () => Boolean(process.env.CLOUDINARY_URL)
export const usingBlob = () => Boolean(process.env.BLOB_READ_WRITE_TOKEN || process.env.BLOB_STORE_ID)

const hostOf = (url) => {
  try {
    return new URL(url).hostname
  } catch {
    return ''
  }
}
const isOurBlob = (url) => hostOf(url).endsWith('.blob.vercel-storage.com')
const isOurCloudinary = (url) => hostOf(url) === 'res.cloudinary.com'

function configureCloudinary() {
  cloudinary.config({ secure: true }) // reads CLOUDINARY_URL from the environment
}

/** Uploads the bytes to the SuperMarket folder and returns the secure URL. */
function uploadToCloudinary(name, bytes) {
  configureCloudinary()
  const publicId = name.replace(/\.[^.]+$/, '') // the name is already a random UUID
  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      { folder: CLOUD_FOLDER, public_id: publicId, resource_type: 'image', overwrite: false },
      (err, res) => (err ? reject(err) : resolve(res.secure_url)),
    )
    stream.end(bytes)
  })
}

/** Stores the (already checked) bytes under `name` and returns the public URL. */
export async function storeFile(name, bytes, contentType) {
  if (useCloudinary()) return uploadToCloudinary(name, bytes)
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
  } else if (isOurCloudinary(url)) {
    // https://res.cloudinary.com/<cloud>/image/upload/[v123/]SuperMarket/<name>.<ext>
    const m = new URL(url).pathname.match(/\/image\/upload\/(?:v\d+\/)?(SuperMarket\/[^/]+?)(?:\.[^./]+)?$/)
    if (!m) return
    configureCloudinary()
    await cloudinary.uploader.destroy(m[1], { resource_type: 'image' }).catch((e) => console.error('[storage] could not delete', url, e.message))
  } else if (usingBlob() && isOurBlob(url)) {
    await del(url).catch((e) => console.error('[storage] could not delete', url, e.message))
  }
}
