import { PrismaClient } from '@prisma/client'
import { SEED_CATEGORIES, SEED_PRODUCTS } from './seedData.js'
import { hashPassword } from './password.mjs'
import { installTriggers } from './triggers.mjs'
import { backfill } from './backfill.mjs'

// Creates (or resets the password of) the admin from ADMIN_EMAIL / ADMIN_PASSWORD,
// and loads the starting products into an empty table.
const prisma = new PrismaClient()
const email = process.env.ADMIN_EMAIL?.trim().toLowerCase()
const password = process.env.ADMIN_PASSWORD
if (!email || !password || password.length < 12) {
  throw new Error('Set ADMIN_EMAIL and ADMIN_PASSWORD (12+ characters) to seed the admin')
}

const passwordHash = await hashPassword(password)
await prisma.admin.upsert({ where: { email }, update: { passwordHash }, create: { email, passwordHash } })

// Categories first (products link to them by name): only into an empty table, so ones the admin
// deleted stay deleted. Starting categories without a photo get theirs.
if ((await prisma.category.count()) === 0) {
  await prisma.category.createMany({ data: SEED_CATEGORIES, skipDuplicates: true })
  console.log(`Seeded ${SEED_CATEGORIES.length} categories`)
}
for (const c of SEED_CATEGORIES) {
  await prisma.category.updateMany({ where: { name: c.name, image: null }, data: { image: c.image } })
}

if ((await prisma.product.count()) === 0) {
  await prisma.product.createMany({
    data: SEED_PRODUCTS.map(({ featured = false, tag = null, ...p }) => ({ ...p, featured, tag })),
  })
  console.log(`Seeded ${SEED_PRODUCTS.length} products`)
}
await backfill(prisma)
await installTriggers(prisma)
console.log('Admin and database events ready')
await prisma.$disconnect()
