# Fresh & Best Supermarket

Next.js (App Router) site with an admin dashboard. Products live in PostgreSQL (Prisma); the admin
adds, edits and deletes them through Server Actions. Admin sessions are JWTs in an httpOnly cookie.

## Run everything in Docker

```sh
cp .env.example .env   # then fill in real values
docker compose up -d --build
```

The site is on http://localhost:3100 and the admin is at http://localhost:3100/admin.

## Deploy on Vercel (Neon + Blob)

1. In the Vercel project, open **Storage** and add a **Neon** Postgres database.
   It sets `DATABASE_URL` and `DATABASE_URL_UNPOOLED`.
2. Add somewhere for product photos to live, because Vercel's own disk is read-only:
   - **Cloudinary** (what this project uses): add `CLOUDINARY_URL` in **Settings → Environment Variables**,
     in the form `cloudinary://<api_key>:<api_secret>@<cloud_name>` (copy it from the Cloudinary dashboard).
     Photos go into a folder named `SuperMarket`.
   - Or, in **Storage**, add a **Blob** store with **public** access. It sets `BLOB_READ_WRITE_TOKEN`.

   Without one of these, saving a product with a photo fails, because the file cannot be written to disk.
3. In **Settings → Environment Variables**, add `JWT_SECRET` (32+ random characters), `ADMIN_EMAIL` and `ADMIN_PASSWORD` (12+ characters).
4. Redeploy. `npm run vercel-build` creates the tables, the admin and the change trigger, then builds the app.

## Develop locally

```sh
docker compose up -d db   # only the database (127.0.0.1:5435)
npm install
npm run db:push           # create the tables
npm run db:seed           # admin from ADMIN_EMAIL / ADMIN_PASSWORD, plus the starting products
npm run dev
```

## Live data (event-driven)

1. A Postgres trigger on the `Product` table runs `NOTIFY products_changed` on every insert, update, delete or truncate.
   This includes changes made outside the app, such as psql or scripts. It is installed by `npm run db:seed`.
2. Each server LISTENs for it (`src/server/events.js`, started from `src/instrumentation.js`).
   When it arrives, the server clears its product cache and emits a `products` event.
3. Browsers stay connected to `/api/events` (Server-Sent Events). When the data changes, the shop and the admin refetch what is on screen.

## Search and caching

- Search runs in the backend: `GET /api/products?q=&category=&sort=&offset=&limit=`, validated with Zod.
- Results come from an in-memory cache that is cleared by the event above.
  Repeated searches don't touch the database, and they are never stale.
- The browser waits until typing pauses for 300 ms before searching (debounce).
- A newer search cancels the older one (AbortController), and requests time out after 8 s.
- The products page renders the first 12 products on the server, so it shows them right away.

## Database tables

The schema is split by area in `prisma/schema/`. The admin's **Database** page (`/admin/database`) shows every table live:
its columns and Postgres types, keys, links, row count and newest rows. Password hashes are never shown.

| Table | Prisma model | What it holds |
|---|---|---|
| admin | `Admin` | Dashboard logins (scrypt password hashes) |
| users | `User` | Customers, made from the phone number at checkout or the till (no customer login) |
| category | `Category` | Shop categories and their photos; products link to one by name |
| products | `Product` | Everything on sale, prices in AED, stock on the shelf |
| orders | `Order` + `OrderItem` | Online cash-on-delivery orders, linked to their customer |
| sales | `Sale` + `SaleItem` | Money taken: one per delivered order, one per counter sale (Admin → Sales) |
| purchase | `Purchase` + `PurchaseItem` | Stock bought from suppliers at cost price; saving adds the units to stock (Admin → Purchases) |

`npm run db:push` first runs `prisma/prepush.mjs`, which makes sure every category a product uses exists
(products link to categories). The seed then fills in category photos and gives older orders their customer and sale.
