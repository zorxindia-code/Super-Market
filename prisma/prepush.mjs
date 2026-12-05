// Runs before `prisma db push`. Products link to their category by name, so every category a product
// uses must exist first, or the push can't add that link (older databases only stored the name).
// Safe on a brand-new database (it does nothing) and on every later run.
import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()
const exists = async (table) =>
  (await prisma.$queryRawUnsafe(`SELECT to_regclass('public."${table}"') IS NOT NULL AS ok`))[0].ok

try {
  if (await exists('Product')) {
    // Same table Prisma would create, so the push sees no difference
    await prisma.$executeRawUnsafe(`CREATE TABLE IF NOT EXISTS "Category" (
      "id" SERIAL NOT NULL, "name" VARCHAR(40) NOT NULL,
      "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
      CONSTRAINT "Category_pkey" PRIMARY KEY ("id"))`)
    await prisma.$executeRawUnsafe(`CREATE UNIQUE INDEX IF NOT EXISTS "Category_name_key" ON "Category"("name")`)
    const added = await prisma.$executeRawUnsafe(
      `INSERT INTO "Category" ("name") SELECT DISTINCT "category" FROM "Product" ORDER BY 1 ON CONFLICT ("name") DO NOTHING`,
    )
    if (added) console.log(`Added ${added} categories that products already used`)
  }
} finally {
  await prisma.$disconnect()
}
