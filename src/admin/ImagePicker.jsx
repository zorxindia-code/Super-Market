import { useEffect, useRef, useState } from 'react'
import { ImagePlus, RefreshCw } from 'lucide-react'
import { img } from '../data/images.js'

const TYPES = ['image/jpeg', 'image/png', 'image/webp']
const MAX = 3 * 1024 * 1024

/** Click or drop a photo; shows a preview. Checks type and size here too (the server checks again). */
export default function ImagePicker({ current, file, onFile, error }) {
  const input = useRef(null)
  const [drag, setDrag] = useState(false)
  const [preview, setPreview] = useState(null)
  const [localError, setLocalError] = useState('')

  useEffect(() => {
    if (!file) return setPreview(null)
    const url = URL.createObjectURL(file)
    setPreview(url)
    return () => URL.revokeObjectURL(url)
  }, [file])

  const take = (f) => {
    if (!f) return
    if (!TYPES.includes(f.type)) return setLocalError('Use a JPG, PNG or WebP image')
    if (f.size > MAX) return setLocalError('Image must be 3 MB or smaller')
    setLocalError('')
    onFile(f)
  }

  const shown = preview || (current && img(current, 400, 400))
  const message = localError || error

  return (
    <div>
      <button
        type="button"
        onClick={() => input.current.click()}
        onDragOver={(e) => (e.preventDefault(), setDrag(true))}
        onDragLeave={() => setDrag(false)}
        onDrop={(e) => (e.preventDefault(), setDrag(false), take(e.dataTransfer.files[0]))}
        className={`group relative grid aspect-[4/3] w-full place-items-center overflow-hidden rounded-2xl border-2 border-dashed transition ${drag ? 'border-forest bg-lime-light' : message ? 'border-red-300 bg-red-50/50' : 'border-sage bg-paper hover:border-forest'}`}
      >
        {shown ? (
          <>
            <img src={shown} alt="Product preview" className="absolute inset-0 size-full object-cover" />
            <span className="absolute inset-x-3 bottom-3 flex items-center justify-center gap-2 rounded-xl bg-black/55 py-2 text-sm font-medium text-white opacity-0 backdrop-blur transition group-hover:opacity-100 max-lg:opacity-100">
              <RefreshCw size={15} /> Change photo
            </span>
          </>
        ) : (
          <span className="flex flex-col items-center gap-2 px-4 text-center text-ink/55">
            <span className="grid size-12 place-items-center rounded-full bg-white text-forest shadow"><ImagePlus size={22} /></span>
            <span className="text-sm font-medium text-ink/75">Click or drop a photo</span>
            <span className="text-xs">JPG, PNG or WebP · up to 3 MB</span>
          </span>
        )}
      </button>
      <input ref={input} type="file" accept={TYPES.join(',')} className="hidden" onChange={(e) => take(e.target.files[0])} />
      {message && <p className="mt-1.5 text-xs text-red-600">{message}</p>}
    </div>
  )
}
