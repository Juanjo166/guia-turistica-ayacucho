import { defineConfig } from 'vitest/config'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  test: {
    include: ['tests/**/*.test.{js,jsx}'],
    exclude: ['tests/e2e/**'],
    environment: 'node',
    environmentMatchGlobs: [['tests/components/**', 'jsdom']],
    setupFiles: ['tests/setup.js'],
    testTimeout: 15_000,
    hookTimeout: 15_000,
    coverage: {
      provider: 'v8',
      reporter: ['text', 'json-summary', 'html', 'lcov'],
      reportsDirectory: 'coverage',
      include: [
        'src/utils/**/*.js',
        'src/api/*Core.js',
        'src/context/*State.js',
        'supabase/functions/chat-turistico-ia/{core,provider}.js',
      ],
      exclude: ['src/main.jsx', 'src/api/*Service.js'],
      thresholds: {
        statements: 80,
        lines: 80,
        functions: 80,
        branches: 75,
        'supabase/functions/chat-turistico-ia/**': { statements: 85, lines: 90, functions: 80, branches: 85 },
        'src/context/authState.js': { statements: 95, lines: 100, functions: 100, branches: 80 },
      },
    },
  },
})
