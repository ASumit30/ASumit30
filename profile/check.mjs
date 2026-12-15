import { readdir, readFile } from 'node:fs/promises'
import assert from 'node:assert/strict'
import { XMLValidator } from 'fast-xml-parser'
import { breakdown, streaks } from './metrics.mjs'
const files = (await readdir('profile/cards')).filter(f => f.endsWith('.svg'))
assert.equal(files.length, 42)
const md = await readFile('README.md', 'utf8')
assert.equal(md.match(/alt="[^"]+"/g).length, 21)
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
console.log('All 42 SVGs, README references and metric checks passed.')
const { record } = await import('./record.mjs')
for (const first of [0, 1, 6]) {
  const days = Array.from({ length: 367 }, (_, i) => ['', i % 3, i % 3])
  const art = record(days, first, true, 'ASUMIT', () => '')
  const cells = art.match(/<rect [^>]*transform="rotate\([\d.]+\)"/g)
  assert.equal(cells.length, days.length)
  assert.equal(new Set(cells).size, days.length)
}
assert.equal(md.match(/<a href="/g).length, 11)
for (const theme of ['light', 'dark']) {
  const header = await readFile(
    'profile/cards/header-' + theme + '.svg',
    'utf8',
  )
  assert.match(header, /@keyframes rail/)
  const vinyl = await readFile('profile/cards/streak-' + theme + '.svg', 'utf8')
  assert.match(vinyl, /class="vinyl"/)
  assert.equal(header.includes('Sample data'), false)
}

const { route } = await import('./express.mjs')
const { score, loop } = await import('./loop.mjs')
for (let n = 0; n < 730; n++) {
  const date = new Date(Date.UTC(2026, 0, n + 1)).toISOString().slice(0, 10)
  const [mirror, switches] = route(date)
  for (const round of [mirror, switches]) {
    assert.equal(new Set(round.options.map(o => o.code)).size, 3)
    assert.equal(round.options.filter(o => !o.hint).length, 1)
    assert(round.options.every(o => /^[01]{4}$/.test(o.code)))
  }
  const reversed = [...mirror.value].reverse().join('')
  assert.equal(mirror.options.find(o => !o.hint).code, reversed)
  assert.equal(reversed, switches.value)
  assert.equal(switches.mask.split('1').length, 3)
  assert.equal(parseInt(switches.options.find(o => !o.hint).code, 2),
    parseInt(reversed, 2) ^ parseInt(switches.mask, 2))
}
const track = score([['2026-12-15', 3], ['2026-12-14', 2], ['2026-12-13', 0]])
assert.equal(track.flat().reduce((sum, n) => sum + n, 0), 5)
assert(track.some(step => step[2] === 3))
assert.notDeepEqual(loop(track), loop(score([])))
const wav = await readFile('profile/cards/mahanadi.wav')
assert.equal(wav.toString('ascii', 0, 4), 'RIFF')
assert.equal(wav.toString('ascii', 8, 12), 'WAVE')
assert.equal(wav.readUInt32LE(40), wav.length - 44)
assert.equal(wav.readUInt32LE(24) * 4, wav.length - 44)
assert(wav.subarray(44).some(n => n > 170))
assert(wav.subarray(44).every(n => n > 0 && n < 255))
assert.equal(md.match(/<details>/g).length, 10)
assert.equal(md.match(/<\/details>/g).length, 10)
assert.equal(md.match(/<summary>/g).length, 10)
assert.equal(md.match(/mahanadi\.wav/g).length, 2)
assert.doesNotMatch(md, /<script|<iframe|undefined|javascript:/i)
console.log('Verified both stages across 730 dates, native controls and 4-second WAV.')
