import { afterEach, expect, test, vi } from 'vitest'

afterEach(() => {
  vi.unstubAllEnvs()
  vi.resetModules()
})

test('connects to the configured project', async () => {
  const { supabase } = await import('../../src/supabaseClient.js')
  expect(supabase.auth).toBeDefined()
})

test.each(['VITE_SUPABASE_URL', 'VITE_SUPABASE_ANON_KEY'])('says what to do when %s is missing', async (name) => {
  vi.stubEnv(name, '')
  await expect(import('../../src/supabaseClient.js')).rejects.toThrow('Supabase is not configured')
})
