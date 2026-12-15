import { artwork } from './scenes.mjs'
import { readFile, writeFile, mkdir } from 'node:fs/promises'
import { createHash } from 'node:crypto'
import sharp from 'sharp'
import * as icons from 'simple-icons'
import subset from 'subset-font'
import cfg from './config.json' with { type: 'json' }
import { metrics, breakdown, streaks } from './metrics.mjs'

const data = await metrics(cfg.username)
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
if (
  !/^[A-Z ]{1,8}$/.test(name) ||
  cfg.stack.length > 16 ||
  cfg.projects.length !== 4
)
  throw Error('Check name, stack or projects in config.json')
const themes = {
  light: [
    '#F6FAFF',
    '#D0E1F8',
    '#071C3C',
    '#415F81',
    '#E4EEFF',
    '#B4D5FF',
    '#65B6FF',
    '#2576F6',
    '#064BCD',
  ],
  dark: [
    '#071328',
    '#193251',
    '#EDF6FF',
    '#A1B9D9',
    '#102747',
    '#194678',
    '#236BD5',
    '#3797FF',
    '#66D9FF',
  ],
}
const esc = (s) =>
  String(s)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
const many = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join('')
const wrap = (s, n) =>
  s.split(' ').reduce(
    (a, w) => {
      if (a.at(-1).length + w.length >= n) a.push(w)
      else a[a.length - 1] = (a.at(-1) + ' ' + w).trim()
      return a
    },
    [''],
  )
const css = `
text{font-family:JB,monospace;font-weight:600}
@keyframes pop{0%,100%{transform:scale(.18);opacity:.1}5%{transform:scale(1.08);opacity:1}7%,97%{transform:scale(1);opacity:1}}
@keyframes flip{0%,100%{transform:scaleX(.05);opacity:.25}6%,97%{transform:scaleX(1);opacity:1}}
@keyframes drop{0%,100%{opacity:0;transform:translateY(-22px)}5%,97%{opacity:1;transform:none}}
@keyframes draw{0%,100%{transform:scaleY(0)}12%,96%{transform:scaleY(1)}}
@keyframes shine{0%,8%,17%,100%{opacity:0}12%{opacity:.86}}
@keyframes highlight{0%,12%,99%,100%{opacity:0}15%,96%{opacity:1}}
@keyframes scan{0%,95%,100%{opacity:1;transform:none}98%{opacity:.26;transform:translateX(9px)}}
@keyframes beat{0%,100%{transform:scaleY(.12)}7%,28%,52%,77%,96%{transform:scaleY(1)}12%,34%,68%,82%{transform:scaleY(.5)}20%,39%,64%,74%,91%{transform:scaleY(.88)}}
@keyframes drive{0%{transform:translateX(-400px)}27%,54%{transform:translateX(-20px)}100%{transform:translateX(430px)}}
@keyframes flow{to{stroke-dashoffset:-280}}
@keyframes spark{0%,4%,22%,26%,44%,48%,66%,70%,88%,92%,100%{opacity:0}2%,24%,46%,68%,90%{opacity:1}}
@keyframes float{0%,100%{opacity:.4;transform:translateY(-9px)}7%,96%{opacity:1;transform:none}28%,76%{transform:translateY(-6px)}52%{transform:translateY(2px)}}
@keyframes pulse{0%,50%,100%{opacity:1}25%,75%{opacity:.25}}
@keyframes rise{0%,100%{opacity:.25;transform:translateY(7px)}6%,97%{opacity:1;transform:none}}
@media(prefers-reduced-motion:no-preference){
 .a{transform-box:fill-box;transform-origin:center;animation:var(--k,pop) 12s ease-in-out var(--d,0ms) infinite both}
 .draw{transform-origin:top}
 .flow,.spark{animation-timing-function:linear}
 .drive{animation-delay:-5s}
}
@media(prefers-reduced-motion:reduce){.a{animation:none!important}}`
// A negative offset puts the first paint in the fully built hold phase.
const anim = (ms, k = 'pop') =>
  'class="a ' +
  k +
  '" style="--d:' +
  Math.round(ms - 9250) +
  'ms;--k:' +
  k +
  '"'
const group = (ms, s, k) => `<g ${anim(ms, k)}>${s}</g>`
const box = (x, y, w, h, fill, r = 3, attr = '') =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}" ${attr}/>`
const sq = (x, y, s, c, d, k) =>
  box(x, y, s, s, c, s < 11 ? 1.4 : 3, d == null ? '' : anim(d, k))
const cards = []
await mkdir('profile/cards', { recursive: true })
for (const [mode, [bg, line, ink, muted, ...q]] of Object.entries(themes)) {
  const blue = q[4],
    dark = mode === 'dark'
  let used = ''
  const txt = (
    x,
    y,
    s,
    size = 22,
    color = ink,
    anchor = 'start',
    max = 1200,
  ) => {
    used += s
    return `<text x="${x}" y="${y}" font-size="${Math.min(size, max / (String(s).length * 0.61)).toFixed(2)}" fill="${color}" text-anchor="${anchor}">${esc(s)}</text>`
  }
  const title = (s, sample = false, w = 1280) =>
    many(3, (i) =>
      box(
        32 + i * 9,
        39 - [8, 16, 11][i],
        6,
        [16, 32, 22][i],
        q[i + 2],
        1,
        anim(i * 130, 'beat'),
      ),
    ) +
    txt(73, 49, s, 27) +
    (sample && data.sample
      ? txt(w - 30, 47, 'Sample data', 18, blue, 'end')
      : '')
  const icon = (label, x, y, size) => {
    const slug =
      { 'C++': 'cplusplus', 'Node.js': 'nodedotjs' }[label] ??
      label.toLowerCase()
    const logo = icons['si' + slug[0].toUpperCase() + slug.slice(1)]
    const paths = {
      linkedin: 'M4 9V21 M4 4v1 M10 21V9 M10 14Q11 9 16 9T21 14V21',
      email: 'M2 5H22V19H2Z M2 5L12 13L22 5',
      matlab: 'M2 14L9 10L15 3L22 21L13 15L9 19Z M9 10L13 15L15 3',
      java: 'M4 12H17V16Q17 21 10 21T4 16Z M17 13Q24 13 18 17 M9 9Q5 6 12 2 M13 9L16 5',
    }
    return (
      `<g transform="translate(${x} ${y}) scale(${size / 24})">` +
      (logo
        ? `<path fill="${ink}" d="${logo.path}"/>`
        : `<path fill="none" stroke="${ink}" stroke-linecap="round" stroke-width="2" d="${paths[slug] ?? 'M8 6L2 12L8 18 M16 6L22 12L16 18 M14 3L10 21'}"/>`) +
      '</g>'
    )
  }
  const arrow = (x, y) =>
    `<path transform="translate(${x} ${y})" d="M0 18L18 0M2 0H18V16" stroke="${blue}" stroke-width="3" fill="none"/>`
  async function save(id, w, h, body, alt, url = '', percent = 100) {
    const bytes = await subset(font, [...new Set(used)].join(''), {
      targetFormat: 'woff2',
    })
    used = ''
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" role="img"><title>${esc(alt)}</title><style>@font-face{font-family:JB;font-weight:600;src:url(data:font/woff2;base64,${bytes.toString('base64')}) format('woff2')}${css}</style>${box(1, 1, w - 2, h - 2, bg, 20, 'stroke="' + line + '" stroke-width="2"')}${body}</svg>`
    await writeFile('profile/cards/' + id + '-' + mode + '.svg', svg)
    if (!dark) cards.push({ id, percent, alt, url })
  }
  // Group portrait pixels by row and tone to keep the SVG lightweight.
  const tones = [
    '#031432',
    '#072761',
    '#0f47ae',
    '#1464e5',
    '#258cf9',
    '#67beff',
    '#b1e6ff',
    '#f2fcff',
  ]
  const portrait = many(88, (y) => {
    const paths = tones.map(() => '')
    for (let x = 0; x < 88; x++) {
      const i = 4 * (y * 88 + x)
      if (pixels[i + 3] < 120) continue
      const edge = Math.min(x, 87 - x)
      if (edge < 9 && (x * 43 + y * 17) % 11 > edge + 1) continue
      const level = Math.max(0, Math.min(7, Math.floor((pixels[i] - 11) / 30)))
      paths[level] += 'M' + x * 5 + ' 0h4.85v4.85h-4.85Z'
    }
    const row = paths
      .map((d, i) => (d ? '<path fill="' + tones[i] + '" d="' + d + '"/>' : ''))
      .join('')
    return row
      ? '<g transform="translate(814 ' +
          (y * 5 - 5) +
          ')">' +
          group(y * 14, row, 'scan') +
          '</g>'
      : ''
  })
  const ring = many(3, (i) =>
    many(128, (j) => {
      const a = (j * Math.PI) / 64,
        r = 163 + 15 * i
      if (i === 2 && j % 4) return ''
      const x = Math.round(1031 + Math.cos(a) * r),
        y = Math.round(205 + Math.sin(a) * r)
      return sq(x, y, i === 0 ? 6 : 4, i === 0 ? blue : q[2])
    }),
  )
  const grid =
    '<defs><pattern id="dots" width="16" height="16" patternUnits="userSpaceOnUse"><rect width="3" height="3" fill="' +
    line +
    '"/></pattern><linearGradient id="type" gradientUnits="userSpaceOnUse" x1="50" y1="102" x2="717" y2="270"><stop stop-color="' +
    (dark ? '#effaff' : '#082c8b') +
    '"/><stop offset=".6" stop-color="' +
    (dark ? '#69d8ff' : '#0655e5') +
    '"/><stop offset="1" stop-color="' +
    (dark ? '#3583ff' : '#078adf') +
    '"/></linearGradient><clipPath id="hero"><rect x="2" y="2" width="1276" height="416" rx="17"/></clipPath></defs>' +
    box(764, 14, 500, 390, 'url(#dots)')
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
  const letters =
    '<g transform="translate(19 0) skewX(-6)">' +
    glyphs
      .map((col, x) => {
        const blocks = many(7, (y) => {
          const px = 50 + x * pitch,
            py = 158 + (y - 3.5) * pitch
          if (!col?.[y])
            return box(
              px + pitch * 0.32,
              py + pitch * 0.32,
              pitch * 0.24,
              pitch * 0.24,
              q[1],
              1,
            )
          return (
            box(px, py, pitch - 1.6, pitch - 1.6, 'url(#type)', 1.6) +
            box(
              px,
              py,
              pitch - 1.6,
              pitch - 1.6,
              dark ? '#fff' : '#64ebff',
              2,
              'opacity="0" ' + anim(x * 41 + y * 12, 'shine'),
            )
          )
        })
        return group(x * 27, blocks, 'rise')
      })
      .join('') +
    '</g>'
  // An animated square-wave trace connects the name and portrait.
  const trace = many(67, (i) => {
    const h = Math.round(
      1 + 7 * Math.sin(i * 0.43) ** 2 * Math.sin(i * 0.12) ** 2,
    )
    return group(
      i * 33,
      many(2 * h - 1, (j) =>
        sq(731 + i * 8, 208 + (j - h + 1) * 8, 6, q[2 + (j % 2)]),
      ),
      'beat',
    )
  })
  const instruments = `<style>
    @keyframes orbit{to{transform:rotate(360deg)}}
    @keyframes sync{0%,100%{transform:translateX(0)}50%{transform:translateX(605px)}}
    @media(prefers-reduced-motion:no-preference){
      .orbit{transform-origin:1034px 207px;animation:orbit 24s linear infinite}
      .reverse{animation-direction:reverse;animation-duration:36s}
      .sync{animation:sync 12s ease-in-out infinite}
    }</style>
    <g fill="none" stroke="${q[3]}">
      <circle class="orbit" cx="1034" cy="207" r="187" stroke-width="4" stroke-dasharray="82 16 9 10 32 145"/>
      <circle class="orbit reverse" cx="1034" cy="207" r="198" stroke-width="2" stroke-dasharray="2 7 2 7 2 7 2 7 86 33"/>
      <path d="M802 74V49L823 28H863 M1208 28H1247V74 M802 297V325L822 345" stroke-width="3"/>
      <path d="M50 253H690L706 237H745" stroke-width="2" opacity=".6"/>
    </g>
    <g class="sync" fill="${blue}"><path d="M50 250h32v6H50zM85 250h6v6h-6zM94 250h4v6h-4z"/></g>`
  const mark = many(5, (i) =>
    box(
      51 + i * 8,
      47 - [6, 12, 18, 10, 6][i],
      5,
      [12, 24, 36, 20, 12][i],
      blue,
      1,
      anim(i * 170, 'beat'),
    ),
  )
  await save(
    'header',
    1280,
    420,
    grid +
      instruments +
      ring +
      trace +
      '<g clip-path="url(#hero)">' +
      portrait +
      '</g>' +
      mark +
      txt(106, 55, cfg.fullName, 24) +
      txt(721, 54, '@' + cfg.username, 22, blue, 'end') +
      letters +
      txt(50, 304, cfg.role, 29, ink, 'start', 733) +
      txt(50, 347, cfg.tagline, 22, muted, 'start', 750) +
      sq(52, 379, 12, blue, 90, 'pulse') +
      txt(78, 392, cfg.location, 20, blue),
    [
      name,
      cfg.fullName,
      '@' + cfg.username,
      cfg.role,
      cfg.tagline,
      cfg.location,
    ].join(' · '),
  )
  await save(
    'projects',
    1280,
    82,
    title('Selected projects') +
      many(60, (i) => {
        const h =
          2 +
          Math.floor(13 * Math.sin(i * 0.29) ** 2 * Math.sin(i * 0.075) ** 2)
        return box(
          826 + i * 7,
          40 - h,
          4,
          2 * h,
          q[2 + (i % 3)],
          1,
          anim(i * 45, 'beat'),
        )
      }),
    'Selected projects',
  )
  for (const [i, p] of cfg.projects.entries()) {
    let x = 30
    const tags = p.tags
      .map((s, j) => {
        const w = 24 + s.length * 11
        const chip = group(
          420 + j * 110,
          box(x, 306, w, 34, q[0], 6) + txt(x + 12, 329, s, 17, blue),
          'rise',
        )
        x += w + 10
        return chip
      })
      .join('')
    const desc = wrap(p.description, 42)
    await save(
      'project-' + (i + 1),
      630,
      366,
      artwork(p.art, dark, group, anim) +
        txt(30, 199, p.title || p.name, 31, ink, 'start', 512) +
        arrow(577, 177) +
        desc.map((s, j) => txt(30, 240 + 29 * j, s, 22, muted)).join('') +
        tags +
        sq(578 - 12 * p.language.length, 316, 13, q[3], 620) +
        txt(600, 331, p.language, 20, ink, 'end'),
      p.name + ' · ' + p.description + ' ' + p.language,
      p.link,
      49,
    )
  }
  const log = cfg.about
    .map(([date, msg], i) => {
      const y = 108 + i * 55
      const hash = createHash('sha1').update(msg).digest('hex').slice(0, 7)
      return group(
        i * 220,
        sq(47, y - 15, 18, i ? q[2] : blue) +
          txt(92, y, hash, 21, blue) +
          txt(213, y, msg, 23, i === 2 ? blue : ink, 'start', i ? 835 : 625) +
          (!i ? txt(870, y, '(HEAD -> main)', 20, blue) : '') +
          txt(1240, y, date, 20, muted, 'end'),
      )
    })
    .join('')
  await save(
    'about',
    1280,
    150 + 55 * (cfg.about.length - 1),
    title('git log --graph') +
      txt(1242, 48, 'Personal milestones', 19, muted, 'end') +
      box(54, 102, 4, (cfg.about.length - 1) * 55, q[2], 0, anim(0, 'draw')) +
      log,
    cfg.about.map(([d, m]) => d + ' ' + m).join('. '),
  )
  await save(
    'stack',
    1280,
    90 + 152 * Math.ceil(cfg.stack.length / 8),
    title('Tools & languages') +
      cfg.stack
        .map((s, i) => {
          const x = 33 + (i % 8) * 153,
            y = 74 + Math.floor(i / 8) * 152
          return group(
            i * 75,
            box(x, y, 141, 141, q[0], 12) +
              sq(x + 12, y + 12, 7, q[2 + (i % 3)], i * 110, 'pulse') +
              icon(s, x + 46, y + 26, 49) +
              txt(x + 70.5, y + 112, s, 19, ink, 'middle', 130),
            'flip',
          )
        })
        .join(''),
    cfg.stack.join(', '),
  )
  const label = data.sample ? 'Sample data. ' : ''
  const stats = [
    ['Commits', data.commits],
    ['PRs', data.prs],
    ['Issues', data.issues],
    ['Stars', data.stars],
    ['Repos', data.repos],
  ]
  const peak = Math.log1p(Math.max(1, ...stats.map((s) => s[1])))
  const towers = stats
    .map(([key, n], i) => {
      const x = 85 + i * 115,
        rows = n ? Math.max(1, Math.round((10 * Math.log1p(n)) / peak)) : 0
      return (
        many(30, (j) =>
          sq(x - 31 + (j % 3) * 22, 298 - Math.floor(j / 3) * 22, 19, q[0]),
        ) +
        many(rows * 3, (j) => {
          const r = Math.floor(j / 3)
          return sq(
            x - 31 + (j % 3) * 22,
            298 - r * 22,
            19,
            q[1 + Math.floor((r * 4) / rows)],
            i * 105 + r * 80 + (j % 3) * 26,
            'drop',
          )
        }) +
        group(
          i * 105 + rows * 80,
          box(x - 41, 274 - rows * 22, 82, 34, bg, 6) +
            txt(x, 300 - rows * 22, n, 27, ink, 'middle', 106),
        ) +
        txt(x, 349, key, 20, muted, 'middle')
      )
    })
    .join('')
  await save(
    'stats',
    630,
    410,
    title('GitHub stats', true, 630) +
      towers +
      txt(
        315,
        386,
        'Yearly activity  /  Current stars & repos',
        17,
        muted,
        'middle',
      ),
    label + stats.map(([k, n]) => n + ' ' + k).join(', '),
    '',
    49,
  )
  const rows = breakdown(data.languages),
    colors = [
      dark ? '#2675FE' : '#1255DC',
      dark ? '#67E3FF' : '#079ECF',
      dark ? '#AAA5FF' : '#6A56C4',
      dark ? '#F4FBFF' : '#122F62',
      muted,
    ]
  const cells = rows.flatMap(({ pct }, i) => Array(pct).fill(colors[i]))
  await save(
    'languages',
    630,
    410,
    title('Languages', true, 630) +
      many(100, (i) =>
        sq(
          32 + (i % 10) * 27,
          88 + Math.floor(i / 10) * 27,
          24,
          cells[i] ?? q[0],
          i * 13,
        ),
      ) +
      rows
        .map(({ name, pct }, i) =>
          group(
            i * 190,
            sq(328, 106 + i * 50, 18, colors[i]) +
              txt(359, 122 + i * 50, name, 20, ink, 'start', 166) +
              txt(599, 122 + i * 50, pct + '%', 20, muted, 'end'),
          ),
        )
        .join('') +
      txt(
        32,
        387,
        rows.length
          ? 'By code size in public, non-fork repos'
          : 'No language data yet',
        17,
        muted,
      ),
    label +
      'Language bytes: ' +
      (rows.map((r) => r.name + ' ' + r.pct + '%').join(', ') || 'none'),
    '',
    49,
  )
  const { days } = data,
    { total, current, longest, end } = streaks(days)
  const day = (i) => new Date(days[i][0] + 'T00:00:00Z')
  const fmt = (i) =>
    day(i).toLocaleDateString('en-GB', {
      day: 'numeric',
      month: 'short',
      year: '2-digit',
      timeZone: 'UTC',
    })
  const range = (i, n) =>
    n ? fmt(i - n + 1) + ' - ' + fmt(i) : 'No active days'
  const first = day(0).getUTCDay(),
    last = days.length - 1
  const graph = days
    .map(([, count, level], i) => {
      const col = Math.floor((i + first) / 7),
        row = (i + first) % 7,
        x = 36 + col * 16,
        y = 116 + row * 16
      const j = i - end + longest - 1
      return (
        (day(i).getUTCDate() === 1 && col < 52
          ? txt(x, 97, fmt(i).split(' ')[1], 16, muted)
          : '') +
        sq(x, y, 13, q[level] ?? q[0], col * 19 + row * 34) +
        (j >= 0 && j < longest
          ? box(
              x,
              y,
              13,
              13,
              blue,
              3,
              'stroke="' +
                ink +
                '" stroke-width="1.5" ' +
                anim((2200 * j) / longest, 'highlight'),
            )
          : '')
      )
    })
    .join('')
  const metricsList = [
    ['Contributions', total, range(last, days.length)],
    ['Current streak', current, range(last, current)],
    ['Longest streak', longest, range(end, longest)],
  ]
  await save(
    'streak',
    1280,
    310,
    title('Contribution calendar', true, 890) +
      graph +
      txt(36, 272, 'Less', 17, muted) +
      many(5, (i) => sq(92 + 17 * i, 259, 14, q[i], i * 70)) +
      txt(190, 272, 'More', 17, muted) +
      txt(884, 272, 'Outlined squares mark the longest run', 17, muted, 'end') +
      box(910, 28, 2, 254, line) +
      metricsList
        .map(
          ([key, n, d], i) =>
            txt(940, 61 + i * 89, key, 20) +
            txt(1248, 61 + i * 89, n + (i ? 'd' : ''), 26, blue, 'end') +
            txt(940, 91 + i * 89, d, 18, muted),
        )
        .join(''),
    label + metricsList.map((row) => row.join(' ')).join('. '),
  )
  for (const [key, url] of Object.entries(cfg.links)) {
    await save(
      key.toLowerCase(),
      294,
      92,
      group(30, icon(key, 25, 29, 34), 'flip') +
        group(175, txt(78, 54, key, 24), 'rise') +
        group(340, arrow(250, 36), 'float'),
      key,
      url,
      23,
    )
  }
  await save(
    'footer',
    1280,
    100,
    group(0, txt(33, 58, '$ git push origin main', 22), 'rise') +
      many(
        30,
        (i) =>
          sq(365 + 20 * i, 42, 16, q[0]) +
          sq(365 + 20 * i, 42, 16, q[2 + Math.floor(i / 10)], i * 57),
      ) +
      group(
        1840,
        txt(1245, 58, 'Everything up-to-date', 20, blue, 'end'),
        'rise',
      ),
    'git push origin main — Everything up-to-date',
  )
}
const lines = cards.map(({ id, percent, alt, url }) => {
  const prefix = 'profile/cards/' + id + '-'
  const picture = `<picture><source media="(prefers-color-scheme: dark)" srcset="${prefix}dark.svg"><img src="${prefix}light.svg" width="${percent}%" alt="${esc(alt)}"></picture>`
  return url ? `<a href="${esc(url)}">${picture}</a>` : picture
})
const layout = [1, 1, 2, 2, 1, 1, 2, 1, 4, 1]
const readme = layout
  .map((n) => '<p align="center">\n' + lines.splice(0, n).join('\n') + '\n</p>')
  .join('\n\n')
await writeFile('README.md', readme + '\n')
console.log(
  'Rendered',
  cards.length * 2,
  'cards.',
  data.sample ? 'Sample data.' : 'GitHub data.',
)
