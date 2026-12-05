import { afterAll, describe, expect, it, vi } from 'vitest'

const CLOUD = 'https://res.cloudinary.com/demo/image/upload/v1700000000'
const uploaded = []
const upload_stream = vi.fn((options, cb) => ({
  end: (bytes) => {
    uploaded.push({ options, bytes })
    cb(null, { secure_url: `${CLOUD}/${options.folder}/${options.public_id}.png` })
  },
}))
const destroy = vi.fn(async () => ({ result: 'ok' }))
const config = vi.fn()
vi.mock('cloudinary', () => ({ v2: { config, uploader: { upload_stream, destroy } } }))
process.env.CLOUDINARY_URL = 'cloudinary://key:secret@demo'
afterAll(() => delete process.env.CLOUDINARY_URL)

const { saveImage, removeImage } = await import('../src/server/uploads.js')
const PNG = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0, 0, 0, 0, 1, 2, 3])

describe('uploads on Cloudinary', () => {
  it('sends the checked image to the SuperMarket folder under a random name', async () => {
    const { url } = await saveImage(new File([PNG], '../../evil.png', { type: 'image/png' }))
    expect(url).toMatch(/^https:\/\/res\.cloudinary\.com\/demo\/image\/upload\/v\d+\/SuperMarket\/[0-9a-f-]{36}\.png$/)
    expect(uploaded[0].options).toMatchObject({ folder: 'SuperMarket', resource_type: 'image', overwrite: false })
    expect(uploaded[0].options.public_id).toMatch(/^[0-9a-f-]{36}$/)
  })

  it('still rejects fake images before anything is uploaded', async () => {
    upload_stream.mockClear()
    expect((await saveImage(new File(['nope, not a png'], 'x.png', { type: 'image/png' }))).error).toMatch(/not a valid image/)
    expect(upload_stream).not.toHaveBeenCalled()
  })

  it('deletes only our own photos, by their public id', async () => {
    removeImage(`${CLOUD}/SuperMarket/abc.png`)
    removeImage('https://images.unsplash.com/photo-1')
    removeImage('https://evil.example/res.cloudinary.com/image/upload/SuperMarket/x.png')
    await vi.waitFor(() => expect(destroy).toHaveBeenCalledTimes(1))
    expect(destroy).toHaveBeenCalledWith('SuperMarket/abc', { resource_type: 'image' })
  })

  it('deletes a photo stored without a version segment', async () => {
    destroy.mockClear()
    removeImage('https://res.cloudinary.com/demo/image/upload/SuperMarket/plain.webp')
    await vi.waitFor(() => expect(destroy).toHaveBeenCalledTimes(1))
    expect(destroy).toHaveBeenCalledWith('SuperMarket/plain', { resource_type: 'image' })
  })
})
