// Product photos never need to be bigger than this (longest side, px)
const MAX_SIDE = 1600
const SAFE_TYPES = ['image/jpeg', 'image/png', 'image/webp']

const loadImage = (file) =>
  new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file)
    const el = new Image()
    el.onload = () => (URL.revokeObjectURL(url), resolve(el))
    el.onerror = () => (URL.revokeObjectURL(url), reject(new Error('decode')))
    el.src = url
  })

const toBlob = (canvas, type, quality) => new Promise((resolve) => canvas.toBlob(resolve, type, quality))

/**
 * Reads a picked photo into memory straight away and shrinks it to at most 1600px, as WebP
 * (JPEG where the browser can't make WebP). Needed on phones and tablets: the picker there often
 * hands over a link to the photo app that stops working a moment later (broken preview, failed
 * upload), and camera photos are large, or HEIC on iPhones. Returns a File, or null if it isn't
 * an image this browser can open.
 */
export async function compressImage(file) {
  let source
  try {
    source = await createImageBitmap(file, { imageOrientation: 'from-image' })
  } catch {
    source = await loadImage(file).catch(() => null)
  }
  if (!source) {
    // Can't draw it here: still take an in-memory copy if it's a type the server accepts
    if (!SAFE_TYPES.includes(file.type)) return null
    return new File([await file.arrayBuffer()], file.name, { type: file.type })
  }

  const scale = Math.min(1, MAX_SIDE / Math.max(source.width, source.height))
  const canvas = document.createElement('canvas')
  canvas.width = Math.round(source.width * scale)
  canvas.height = Math.round(source.height * scale)
  canvas.getContext('2d').drawImage(source, 0, 0, canvas.width, canvas.height)
  source.close?.()

  // Older Safari can't encode WebP and quietly returns a PNG: use JPEG there instead
  let blob = await toBlob(canvas, 'image/webp', 0.82)
  if (!blob || blob.type !== 'image/webp') blob = await toBlob(canvas, 'image/jpeg', 0.85)
  if (!blob) return null
  const ext = blob.type === 'image/webp' ? '.webp' : '.jpg'
  return new File([blob], (file.name || 'photo').replace(/\.[^.]*$/, '') + ext, { type: blob.type })
}
