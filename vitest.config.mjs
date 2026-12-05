import { fileURLToPath } from 'node:url'
import { defineConfig } from 'vitest/config'

export default defineConfig({
  resolve: {
    // 'server-only' throws outside Next's server bundles; in tests it's just an empty module
    alias: { 'server-only': fileURLToPath(new URL('./tests/stubs/empty.js', import.meta.url)) },
  },
  test: {
    include: ['tests/**/*.test.{js,jsx}'],
    environment: 'node', // hook tests switch to jsdom with a comment at the top of the file
    restoreMocks: true,
  },
})
