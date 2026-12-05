import 'server-only'
import { PrismaClient } from '@prisma/client'
import { TRANSACTION_OPTIONS, withTimeouts } from './dbUrl.js'

// One client per server process (dev hot-reload would otherwise open a new pool each edit).
// The timeouts let a sleeping Neon database wake up instead of failing the request (see dbUrl.js).
const g = globalThis
export const prisma =
  g.__prisma ??
  new PrismaClient({
    datasourceUrl: withTimeouts(process.env.DATABASE_URL),
    transactionOptions: TRANSACTION_OPTIONS,
  })
if (process.env.NODE_ENV !== 'production') g.__prisma = prisma
