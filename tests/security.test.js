import os from 'node:os'
import path from 'node:path'
import fs from 'node:fs/promises'
import { describe, expect, it, vi } from 'vitest'

const dir = await fs.mkdtemp(path.join(os.tmpdir(), 'fb-uploads-'))
process.env.UPLOAD_DIR = dir

const { saveImage, removeImage } = await import('../src/server/uploads.js')

const PNG = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0, 0, 0, 0, 1, 2, 3])
const file = (bytes, type, name = 'x') => new File([bytes], name, { type })

describe('image uploads', () => {
  it('saves a real PNG under a random name and can delete it', async () => {
    const { url } = await saveImage(file(PNG, 'image/png', '../../evil.png'))
    expect(url).toMatch(/^\/uploads\/[0-9a-f-]{36}\.png$/)
    const saved = path.join(dir, path.basename(url))
    await expect(fs.stat(saved)).resolves.toBeTruthy()
    removeImage(url)
    await vi.waitFor(() => expect(fs.stat(saved)).rejects.toThrow())
  })
  it('rejects other types, fake images and files over 3 MB', async () => {
    expect((await saveImage(file('<svg/>', 'image/svg+xml'))).error).toMatch(/JPG, PNG or WebP/)
    expect((await saveImage(file('not really a png file', 'image/png'))).error).toMatch(/not a valid image/)
    expect((await saveImage(file(Buffer.alloc(3 * 1024 * 1024 + 1), 'image/png'))).error).toMatch(/3 MB/)
  })
  it('never deletes anything outside the upload folder', async () => {
    const outside = path.join(dir, '..', `keep-${Date.now()}.txt`)
    await fs.writeFile(outside, 'x')
    removeImage(`/uploads/../${path.basename(outside)}`)
    removeImage('/etc/passwd')
    await new Promise((r) => setTimeout(r, 50))
    await expect(fs.readFile(outside, 'utf8')).resolves.toBe('x')
    await fs.unlink(outside)
  })
})
