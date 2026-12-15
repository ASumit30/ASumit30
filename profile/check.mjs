import { readFile, readdir } from 'node:fs/promises'
import { XMLValidator } from 'fast-xml-parser'
import assert from 'node:assert/strict'
import cfg from './config.json' with { type: 'json' }

const md = await readFile('README.md', 'utf8')
const files = ['header-dark.svg', 'header-light.svg']
assert.deepEqual((await readdir('profile/cards')).sort(), files)
assert.equal(md.match(/<img /g)?.length, 1)
assert.match(md, /<source media="\(prefers-color-scheme: dark\)"/)
assert.doesNotMatch(md, /<details|<summary|<script|<audio|<button|\.wav|undefined/i)
assert.equal(cfg.projects.length, 3)
const urls = [
  ...cfg.projects.flatMap(p => [p.link, p.demo]).filter(Boolean),
  ...Object.values(cfg.links),
]
assert.deepEqual([...md.matchAll(/href="([^"]+)"/g)].map(m => m[1]), urls)
for (const url of urls) assert.match(url, /^(https:\/\/|mailto:)/)

for (const name of files) {
  const path = 'profile/cards/' + name
  assert(md.includes(path))
  const svg = await readFile(path, 'utf8')
  assert.equal(XMLValidator.validate(svg), true, name)
  assert.match(svg, /data:font\/woff2;base64,/)
  assert.match(svg, /prefers-reduced-motion:no-preference/)
  assert.match(svg, /@keyframes rail/)
  assert.doesNotMatch(svg, /<script|:hover|href=|NaN|undefined|url\(http/)
}
console.log('Both banners, profile structure and project and contact links passed.')
