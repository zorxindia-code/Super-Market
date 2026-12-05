import { randomBytes, scrypt, timingSafeEqual } from 'node:crypto'

// scrypt (memory-hard) password hashing from Node's own crypto: "scrypt$N$r$p$salt$hash"
const N = 16384, R = 8, P = 1, LEN = 64
const derive = (pw, salt, n, r, p) =>
  new Promise((ok, fail) => scrypt(pw, salt, LEN, { N: n, r, p, maxmem: 64 * 1024 * 1024 }, (e, k) => (e ? fail(e) : ok(k))))

export async function hashPassword(pw) {
  const salt = randomBytes(16)
  const key = await derive(pw, salt, N, R, P)
  return ['scrypt', N, R, P, salt.toString('base64'), key.toString('base64')].join('$')
}

export async function verifyPassword(pw, stored) {
  const [alg, n, r, p, salt, hash] = String(stored).split('$')
  if (alg !== 'scrypt' || !hash) return false
  const expected = Buffer.from(hash, 'base64')
  const key = await derive(pw, Buffer.from(salt, 'base64'), +n, +r, +p)
  return key.length === expected.length && timingSafeEqual(key, expected)
}

// Compared against when the email is unknown, so both cases take the same time
export const DUMMY_HASH = 'scrypt$16384$8$1$AAAAAAAAAAAAAAAAAAAAAA==$' + Buffer.alloc(LEN).toString('base64')
