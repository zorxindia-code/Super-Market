import 'server-only'
import { PrismaClient } from '@prisma/client'

// One client per server process (dev hot-reload would otherwise open a new pool each edit)
const g = globalThis
export const prisma = g.__prisma ?? new PrismaClient()
if (process.env.NODE_ENV !== 'production') g.__prisma = prisma
