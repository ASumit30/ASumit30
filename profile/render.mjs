import { readFile, writeFile, mkdir } from 'node:fs/promises'
import sharp from 'sharp'
import subset from 'subset-font'
import cfg from './config.json' with { type: 'json' }
import { river } from './river.mjs'

const font = await readFile(
  'node_modules/@fontsource/jetbrains-mono/files/jetbrains-mono-latin-600-normal.woff2',
)
const {
  file,
  crop: [left, top, width, height],
} = cfg.photo
const pixels = await sharp('profile/' + file)
  .extract({ left, top, width, height })
  .resize(88, 88)
  .ensureAlpha()
  .raw()
  .toBuffer()
const alphabet = {
  A: '0e11111f111111',
  B: '1e11111e11111e',
  C: '0f10101010100f',
  D: '1e11111111111e',
  E: '1f10101e10101f',
  F: '1f10101e101010',
  G: '0f10101711110f',
  H: '1111111f111111',
  I: '1f04040404041f',
  J: '0702020212120c',
  K: '11121418141211',
  L: '1010101010101f',
  M: '111b1515111111',
  N: '11191513111111',
  O: '0e11111111110e',
  P: '1e11111e101010',
  Q: '0e11111115120d',
  R: '1e11111e141211',
  S: '0f10100e01011e',
  T: '1f040404040404',
  U: '1111111111110e',
  V: '11111111110a04',
  W: '1111111515150a',
  X: '11110a040a1111',
  Y: '11110a04040404',
  Z: '1f01020408101f',
  ' ': '00000000000000',
}
const name = cfg.name.toUpperCase()

if (!/^[A-Z ]{1,8}$/.test(name)) throw Error('Use 1–8 uppercase letters or spaces')
const escape = value => String(value)
  .replaceAll('&', '&amp;').replaceAll('<', '&lt;')
  .replaceAll('>', '&gt;').replaceAll('"', '&quot;')

const bio = [cfg.role, cfg.tagline]
const bytes = await subset(font, [...new Set(bio.join(''))].join(''), {
  targetFormat: 'woff2',
})
const alt = escape([cfg.fullName, ...bio, cfg.location, cfg.scene].join(' · '))

// Merge horizontal runs of the same colour so the portrait stays small.
const tones = [
  '#031432', '#072761', '#0f47ae', '#1464e5',
  '#258cf9', '#67beff', '#b1e6ff', '#f2fcff',
]
const paths = tones.map(() => '')
function tone(x, y) {
  const i = 4 * (y * 88 + x)
  if (pixels[i + 3] < 120) return -1
  return Math.max(0, Math.min(7, Math.floor((pixels[i] - 11) / 30)))
}
for (let y = 0; y < 88; y++) {
  for (let x = 0; x < 88;) {
    const colour = tone(x, y)
    let end = x + 1
    while (end < 88 && tone(end, y) === colour) end++
    if (colour >= 0) paths[colour] += `M${x} ${y}h${end-x}v1H${x}Z`
    x = end
  }
}
const portrait = paths.map((d, i) => `<path fill="${tones[i]}" d="${d}"/>`).join('')

function wordmark() {
  // An initial gets a three-cell word gap. Letter spacing stays at one.
  const glyphs = [...name].flatMap((c, i) =>
    c === ' '
      ? [0, 0]
      : [
          ...Array.from({ length: 5 }, (_, x) =>
            Array.from({ length: 7 }, (_, y) =>
              Boolean(
                parseInt(alphabet[c].slice(y * 2, y * 2 + 2), 16) & (16 >> x),
              ),
            ),
          ),
          ...(i === name.length - 1 ? [] : [0]),
        ],
  )
  const pitch = Math.min(23, 672 / glyphs.length)

  return glyphs.map((col, x) => col ? col.map((on, y) => {
    if (!on) return ''
    return `<rect x="${x * pitch}" y="${y * pitch}" width="${pitch - 1.25}" height="${pitch - 1.25}" rx="1.2"/>`
  }).join('') : '').join('')
}

function banner(dark) {
  const bg = dark ? '#071328' : '#f6faff'
  const ink = dark ? '#f0f7ff' : '#071c3c'
  const muted = dark ? '#aec9e7' : '#335879'
  const start = dark ? '#e6f6ff' : '#082c8b'
  const end = dark ? '#48afff' : '#0072dd'
  const text = (s, y, size, fill) =>
    `<text x="56" y="${y}" font-size="${Math.min(size, 754 / (s.length * .61))}" fill="${fill}">${escape(s)}</text>`
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1280" height="540" viewBox="0 0 1280 540" role="img">
<title>${alt}</title>
<style>@font-face{font-family:JB;font-weight:600;src:url(data:font/woff2;base64,${bytes.toString('base64')}) format('woff2')}
text{font-family:JB,monospace;font-weight:600}</style>
<defs>
 <linearGradient id="type" gradientUnits="userSpaceOnUse" x1="0" x2="672"><stop stop-color="${start}"/><stop offset="1" stop-color="${end}"/></linearGradient>
 <linearGradient id="fade" x2="0" y2="1"><stop offset=".69" stop-color="white"/><stop offset=".99" stop-color="black"/></linearGradient>
 <mask id="soft"><rect width="88" height="88" fill="url(#fade)"/></mask>
 <radialGradient id="halo"><stop stop-color="${dark ? '#103973' : '#bfdeff'}"/><stop offset="1" stop-color="${bg}"/></radialGradient>
</defs>
<rect x="1" y="1" width="1278" height="538" rx="18" fill="${bg}" stroke="${dark ? '#193251' : '#d0e1f8'}" stroke-width="2"/>
<ellipse cx="1024" cy="196" rx="248" ry="194" fill="url(#halo)"/>
<g transform="translate(71 47) skewX(-5)" fill="url(#type)">${wordmark()}</g>
<g transform="translate(844 10) scale(4.1)" mask="url(#soft)" shape-rendering="crispEdges">${portrait}</g>
${river(dark, bg)}
${text(cfg.role, 241, 35, ink)}
${text(cfg.tagline, 289, 28, muted)}
</svg>`
}

await mkdir('profile/cards', {recursive: true})
for (const mode of ['light', 'dark']) {
  await writeFile('profile/cards/header-' + mode + '.svg', banner(mode === 'dark'))
}

const link = (label, url) => `<a href="${escape(url)}">${escape(label)}</a>`
const projects = cfg.projects.map(p => {
  const demo = p.demo ? ' · ' + link('Live site', p.demo) : ''
  return `<p><strong>${link(p.title, p.link)}</strong> &nbsp; ${escape(p.description)}${demo}</p>`
})
const contacts = Object.entries(cfg.links).map(([label,url]) => link(label, url))
const readme = [
  `<p>
<picture>
  <source media="(prefers-color-scheme: dark)" srcset="profile/cards/header-dark.svg">
  <img src="profile/cards/header-light.svg" width="100%" alt="${alt}">
</picture>
</p>`,
  '<h3>Selected work</h3>',
  ...projects,
  '<hr>',
  '<p>' + contacts.join(' &nbsp; · &nbsp; ') + '</p>',
]
await writeFile('README.md', readme.join('\n\n') + '\n')
