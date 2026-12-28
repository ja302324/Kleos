import { afterEach, expect, test, vi } from 'vitest'

afterEach(() => {
  vi.unstubAllEnvs()
  vi.unstubAllGlobals()
  vi.resetModules()
})

const load = () => import('../../src/services/kleosApi.js')

test('uses the local backend by default', async () => {
  const api = await load()
  expect(api.BASE_URL).toBe('http://127.0.0.1:8000')
  expect(api.VOICE_URL).toBe('ws://127.0.0.1:8000/ws/voice')
})

test('uses the deployed backend, with a secure voice socket', async () => {
  vi.stubEnv('VITE_API_URL', 'https://api.example.com/')
  const api = await load()
  expect(api.BASE_URL).toBe('https://api.example.com')
  expect(api.VOICE_URL).toBe('wss://api.example.com/ws/voice')
})

test.each([
  ['generateDesignBrief', '/api/design-brief', { project_type: 'a', brief: 'b' }],
  ['generateBrief', '/api/brief', { project_name: 'a', text: 'b' }],
])('%s posts to %s and reports failures', async (name, path, body) => {
  const fetchMock = vi.fn().mockResolvedValueOnce({ ok: true, json: async () => ({ done: true }) })
  vi.stubGlobal('fetch', fetchMock)
  const api = await load()

  expect(await api[name]('a', 'b')).toEqual({ done: true })
  const [url, options] = fetchMock.mock.calls[0]
  expect(url).toBe(`http://127.0.0.1:8000${path}`)
  expect(JSON.parse(options.body)).toEqual(body)

  fetchMock.mockResolvedValueOnce({ ok: false })
  await expect(api[name]('a', 'b')).rejects.toThrow('Failed to generate')
})
