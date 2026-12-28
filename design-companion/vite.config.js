import { defineConfig } from 'vitest/config'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  test: {
    environment: 'jsdom',
    include: ['tests/unit/**/*.test.{js,jsx}'],
    env: { VITE_SUPABASE_URL: 'http://127.0.0.1:54321', VITE_SUPABASE_ANON_KEY: 'test-only', VITE_API_URL: '' },
    coverage: {
      include: ['src/services/**', 'src/supabaseClient.js', 'src/pages/SignIn.jsx', 'src/pages/SignUp.jsx'],
      reporter: ['text', 'json-summary'],
      thresholds: { lines: 85, branches: 85 },
    },
  },
})
