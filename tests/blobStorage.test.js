import { afterAll, describe, expect, it, vi } from 'vitest'

const put = vi.fn(async (pathname) => ({ url: `https://abc123.public.blob.vercel-storage.com/${pathname}` }))
const del = vi.fn(async () => {})
vi.mock('@vercel/blob', () => ({ put, del }))
process.env.BLOB_READ_WRITE_TOKEN = 'vercel_blob_rw_test'
afterAll(() => delete process.env.BLOB_READ_WRITE_TOKEN)

const { saveImage, removeImage } = await import('../src/server/uploads.js')
const PNG = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0, 0, 0, 0, 1, 2, 3])

describe('uploads on Vercel (Blob store connected)', () => {
  it('sends the checked image to Vercel Blob under a random name', async () => {
    const { url } = await saveImage(new File([PNG], '../../evil.png', { type: 'image/png' }))
    expect(url).toMatch(/^https:\/\/abc123\.public\.blob\.vercel-storage\.com\/products\/[0-9a-f-]{36}\.png$/)
    const [pathname, , options] = put.mock.calls[0]
    expect(pathname).toMatch(/^products\/[0-9a-f-]{36}\.png$/)
    expect(options).toMatchObject({ access: 'public', contentType: 'image/png', addRandomSuffix: false })
  })
  it('still rejects fake images before anything is uploaded', async () => {
    put.mockClear()
    expect((await saveImage(new File(['nope, not a png'], 'x.png', { type: 'image/png' }))).error).toMatch(/not a valid image/)
    expect(put).not.toHaveBeenCalled()
  })
  it('deletes only our own blobs', async () => {
    removeImage('https://abc123.public.blob.vercel-storage.com/products/x.png')
    removeImage('https://images.unsplash.com/photo-1')
    removeImage('https://evil.example/blob.vercel-storage.com/x.png')
    await vi.waitFor(() => expect(del).toHaveBeenCalledTimes(1))
    expect(del).toHaveBeenCalledWith('https://abc123.public.blob.vercel-storage.com/products/x.png')
  })
})
