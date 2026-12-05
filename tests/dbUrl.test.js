import { describe, expect, it } from 'vitest'
import { withTimeouts } from '../src/server/dbUrl.js'

describe('withTimeouts', () => {
  it('gives a sleeping Neon database time to wake, keeping the URL as it was', () => {
    const u = new URL(withTimeouts('postgresql://u:p@ep-x-pooler.us-east-1.aws.neon.tech/db?sslmode=require&channel_binding=require'))
    expect(u.searchParams.get('connect_timeout')).toBe('20')
    expect(u.searchParams.get('pool_timeout')).toBe('20')
    expect(u.searchParams.get('sslmode')).toBe('require')
    expect(u.username).toBe('u')
  })
  it('keeps timeouts already in the URL, and leaves empty values alone', () => {
    expect(new URL(withTimeouts('postgresql://u@h/db?connect_timeout=5')).searchParams.get('connect_timeout')).toBe('5')
    expect(withTimeouts(undefined)).toBeUndefined()
    expect(withTimeouts('not a url')).toBe('not a url')
  })
})
