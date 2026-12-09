import { createHash } from 'node:crypto'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

// Google's key set and signature check are stubbed: what's tested is what this site checks on top
const jwtVerify = vi.fn()
vi.mock('jose', () => ({ createRemoteJWKSet: () => 'google-keys', jwtVerify: (...a) => jwtVerify(...a) }))

const { googleAuthUrl, googleProfile, safeBack } = await import('../src/server/googleAuth.js')
const login = { nonce: 'n1', verifier: 'v'.repeat(43) }
const token = (over = {}) => ({ payload: { sub: '42', email: 'sara@mail.com', email_verified: true, name: 'Sara', nonce: 'n1', ...over } })

beforeEach(() => {
  vi.stubEnv('GOOGLE_CLIENT_ID', 'client-1')
  vi.stubEnv('GOOGLE_CLIENT_SECRET', 'secret-1')
  vi.stubEnv('GOOGLE_REDIRECT_URI', 'http://localhost:3001/api/auth/google/callback')
  vi.stubGlobal('fetch', vi.fn(async () => ({ ok: true, json: async () => ({ id_token: 'jwt' }) })))
  jwtVerify.mockResolvedValue(token())
})
afterEach(() => {
  vi.unstubAllEnvs()
  vi.unstubAllGlobals()
})

describe('googleAuthUrl', () => {
  it('asks Google for name and email only, with state and nonce, and never the secret', () => {
    const url = new URL(googleAuthUrl({ state: 's1', ...login }))
    expect(url.origin + url.pathname).toBe('https://accounts.google.com/o/oauth2/v2/auth')
    expect(Object.fromEntries(url.searchParams)).toMatchObject({ client_id: 'client-1', scope: 'openid email profile', state: 's1', nonce: 'n1', response_type: 'code' })
    expect(url.href).not.toContain('secret-1')
    // PKCE: only the hash of the verifier goes to the browser
    expect(url.searchParams.get('code_challenge_method')).toBe('S256')
    expect(url.searchParams.get('code_challenge')).toBe(createHash('sha256').update(login.verifier).digest('base64url'))
    expect(url.href).not.toContain(login.verifier)
  })
  it('fails clearly when the keys are missing', () => {
    vi.stubEnv('GOOGLE_CLIENT_SECRET', '')
    expect(() => googleAuthUrl({ state: 's', ...login })).toThrow(/GOOGLE_CLIENT_SECRET/)
  })
})

describe('googleProfile', () => {
  it('swaps the code server-side and checks the token is for this site', async () => {
    expect(await googleProfile('code-1', login)).toEqual({ sub: '42', email: 'sara@mail.com', name: 'Sara' })
    const body = fetch.mock.calls[0][1].body
    expect(body.get('code')).toBe('code-1')
    expect(body.get('client_secret')).toBe('secret-1')
    expect(body.get('code_verifier')).toBe(login.verifier)
    expect(jwtVerify.mock.calls[0][2]).toMatchObject({ audience: 'client-1' })
  })
  it('refuses a token made for another login (nonce)', async () => {
    jwtVerify.mockResolvedValue(token({ nonce: 'other' }))
    await expect(googleProfile('c', login)).rejects.toThrow(/nonce/)
  })
  it('refuses an email Google has not verified', async () => {
    jwtVerify.mockResolvedValue(token({ email_verified: false }))
    await expect(googleProfile('c', login)).rejects.toThrow(/verified/)
  })
  it('fails when Google turns the code down', async () => {
    fetch.mockResolvedValue({ ok: false, status: 400, json: async () => ({ error: 'invalid_grant' }) })
    await expect(googleProfile('c', login)).rejects.toThrow(/invalid_grant/)
  })
})

describe('safeBack', () => {
  it('keeps paths on this site and drops anything else', () => {
    expect(safeBack('/products?q=milk')).toBe('/products?q=milk')
    for (const bad of ['//evil.com', '/\\evil.com', 'https://evil.com', undefined, 5]) expect(safeBack(bad)).toBe('/')
  })
})
