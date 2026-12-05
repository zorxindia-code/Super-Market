// Vercel build: sync the database schema, seed the admin + change trigger, then build Next.
// Schema changes use the direct (unpooled) Neon URL; the app itself keeps the pooled DATABASE_URL.
import { execSync } from 'node:child_process'

const direct = process.env.DIRECT_URL || process.env.DATABASE_URL_UNPOOLED || process.env.DATABASE_URL
const run = (cmd, env = {}) => execSync(cmd, { stdio: 'inherit', env: { ...process.env, ...env } })

if (!direct) {
  console.error('DATABASE_URL is not set: add a Neon database to this Vercel project first.')
  process.exit(1)
}
// Same minimums the app enforces at runtime: a weak value would build fine and then make every
// correct admin login fail with "Something went wrong", so stop the deploy here with a clear reason.
const MIN = { JWT_SECRET: 32, ADMIN_EMAIL: 3, ADMIN_PASSWORD: 12 }
for (const [name, min] of Object.entries(MIN)) {
  const value = process.env[name]?.trim() ?? ''
  if (!value) {
    console.error(`${name} is not set in the Vercel project's Environment Variables.`)
    process.exit(1)
  }
  if (value.length < min) {
    console.error(`${name} is too short (${value.length} characters, needs ${min}+). Change it in Vercel → Settings → Environment Variables, then redeploy.`)
    process.exit(1)
  }
}

run('node prisma/prepush.mjs', { DATABASE_URL: direct })
run('npx prisma db push --skip-generate', { DATABASE_URL: direct })
run('node prisma/seed.mjs', { DATABASE_URL: direct })
run('npx next build')
