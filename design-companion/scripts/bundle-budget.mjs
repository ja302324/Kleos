// Fails when the built JavaScript, CSS or fonts grow past their budget (gzipped KB).
import { readdirSync, readFileSync } from 'node:fs'
import { gzipSync } from 'node:zlib'

const DIR = 'dist/assets/'
const files = readdirSync(DIR).map((name) => ({
  name,
  kb: (name.endsWith('.woff2') ? readFileSync(DIR + name) : gzipSync(readFileSync(DIR + name))).length / 1024,
}))
const total = (test) => files.filter(({ name }) => test(name)).reduce((sum, f) => sum + f.kb, 0)

const budgets = [
  ['Landing page JavaScript', total((n) => /^index-.*\.js$/.test(n)), 85],
  ['All JavaScript', total((n) => n.endsWith('.js')), 160],
  ['CSS', total((n) => n.endsWith('.css')), 5],
  ['Fonts', total((n) => n.endsWith('.woff2')), 40],
]

for (const [label, size, limit] of budgets) {
  const ok = size > 0 && size <= limit
  if (!ok) process.exitCode = 1
  console.log(`${ok ? 'ok  ' : 'OVER'}  ${label}: ${size.toFixed(1)} KB (budget ${limit} KB)`)
}
