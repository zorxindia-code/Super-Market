// Prisma CLI settings (replaces the deprecated "prisma" key in package.json).
import { existsSync } from 'node:fs'
import { defineConfig } from 'prisma/config'

// With a config file Prisma no longer reads .env by itself. Load the same files Next.js does,
// .env.local first so it wins; variables already set (Vercel, --env-file, the shell) keep priority.
for (const file of ['.env.local', '.env']) if (existsSync(file)) process.loadEnvFile(file)

export default defineConfig({
  schema: 'prisma/schema',
})
