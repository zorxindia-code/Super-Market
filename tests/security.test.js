import os from 'node:os'
import path from 'node:path'
import fs from 'node:fs/promises'
import { describe, expect, it, vi } from 'vitest'

vi.mock('next/headers', () => ({ headers: async () => new Headers({ 'x-forwarded-for': '1.2.3.4' }) }))
const dir = await fs.mkdtemp(path.join(os.tmpdir(), 'fb-uploads-'))
process.env.UPLOAD_DIR = dir

const { clearFails, clientIp, isLimited, recordFail } = await import('../src/server/rateLimit.js')
const { saveImage, removeImage } = await import('../src/server/uploads.js')

describe('login rate limit', () => {
  it('blocks after 5 failures and clears on success', async () => {
    const keys = [`ip:${await clientIp()}`, 'email:a@b.co']
    expect(keys[0]).toBe('ip:1.2.3.4')
    for (let i = 0; i < 4; i++) recordFail(keys)
    expect(isLimited(keys)).toBe(false)
    recordFail(keys)
    expect(isLimited(keys)).toBe(true)
    expect(isLimited(['email:a@b.co'])).toBe(true) // per email too, whatever the IP
    clearFails(keys)
    expect(isLimited(keys)).toBe(false)
  })
})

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
