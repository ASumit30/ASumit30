import { readdir, readFile } from 'node:fs/promises'
import assert from 'node:assert/strict'
import { XMLValidator } from 'fast-xml-parser'
import { breakdown, streaks } from './metrics.mjs'
const files = await readdir('profile/cards')
assert.equal(files.length, 32)
const md = await readFile('README.md', 'utf8')
assert.equal(md.match(/alt="[^"]+"/g).length, 16)
for (const f of files) {
  const s = await readFile('profile/cards/' + f, 'utf8')
  assert.equal(XMLValidator.validate(s), true, f)
  assert.match(s, /data:font\/woff2;base64,/)
  assert.match(s, /prefers-reduced-motion:no-preference/)
  assert.doesNotMatch(
    s.replace(/base64,[^)]+/, ''),
    /<script|:hover|href=|NaN|undefined|url\(http/,
  )
  assert(md.includes('profile/cards/' + f))
}
assert.equal(
  breakdown({ a: 1, b: 1, c: 1 }).reduce((s, r) => s + r.pct, 0),
  100,
)
assert.deepEqual(streaks([1, 1, 0, 1].map((n) => ['', n])), {
  total: 3,
  longest: 2,
  current: 1,
  end: 1,
})
console.log('All 32 SVGs, README references and metric checks passed.')
