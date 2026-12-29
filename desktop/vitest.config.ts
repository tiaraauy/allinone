import { defineConfig } from 'vitest/config'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  test: {
    globals: true,
    env: { TZ: 'Asia/Jakarta' },
    environment: 'node',
    environmentMatchGlobs: [['tests/ui/**', 'jsdom']],
    include: ['tests/**/*.test.ts', 'tests/**/*.test.tsx']
  }
})
