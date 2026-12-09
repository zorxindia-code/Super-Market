# Fresh & Best: Next.js app (pages + Server Actions + Prisma) in one container
FROM node:22-slim AS base
# Prisma's query engine needs OpenSSL
RUN apt-get update && apt-get install -y --no-install-recommends openssl && rm -rf /var/lib/apt/lists/*
WORKDIR /app

FROM base AS deps
COPY package.json package-lock.json prisma.config.ts ./
COPY prisma ./prisma
RUN npm ci

FROM deps AS build
COPY . .
ENV NEXT_TELEMETRY_DISABLED=1
RUN npm run build

FROM base AS run
ENV NODE_ENV=production NEXT_TELEMETRY_DISABLED=1 PORT=3000 HOSTNAME=0.0.0.0 UPLOAD_DIR=/app/uploads
# Full node_modules for the Prisma CLI (schema sync + seed), then the standalone server on top
COPY --from=deps /app/node_modules ./node_modules
COPY --from=build /app/.next/standalone ./
COPY --from=build /app/.next/static ./.next/static
COPY --from=build /app/public ./public
COPY --from=build /app/prisma ./prisma
# The seed shares the phone-number rule with the app
COPY --from=build /app/src/lib/phone.js ./src/lib/phone.js
RUN mkdir -p uploads .next/cache && chown -R node:node uploads .next

# Run as the unprivileged "node" user, never root
USER node
EXPOSE 3000
# Sync the schema, seed the admin (+ products on first run), then start Next
CMD ["sh", "-c", "node prisma/prepush.mjs && node node_modules/prisma/build/index.js db push --skip-generate --schema prisma/schema && node prisma/seed.mjs && node server.js"]
