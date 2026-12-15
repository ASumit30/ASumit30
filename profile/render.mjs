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
  outline,
} = cfg.photo
const pixels = await sharp('profile/' + file)
  .extract({ left, top, width, height })
  .resize(40, 40)
  .greyscale()
  .raw()
  .toBuffer()
const inside = (x, y) =>
  !outline?.length ||
  outline.reduce((hit, [a, b], i) => {
    const [c, d] = outline[(i + 1) % outline.length]
    return b > y != d > y && x < ((c - a) * (y - b)) / (d - b) + a ? !hit : hit
  }, false)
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
    '#FBF3EC',
    '#EAD3CC',
    '#1E0B0C',
    '#7A5E5A',
    '#F1E2DD',
    '#F7C6BF',
    '#F08A80',
    '#E1141A',
    '#9A0B10',
  ],
  dark: [
    '#140A0B',
    '#2E1A1C',
    '#FBF3EC',
    '#A98F8B',
    '#24100F',
    '#5A0D12',
    '#9A1218',
    '#E1141A',
    '#FF5A5E',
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
@keyframes pop{0%,2%,99%,100%{opacity:0;transform:scale(.12)}6%{opacity:1;transform:scale(1.08)}8%,96%{opacity:1;transform:scale(1)}}
@keyframes flip{0%,2%,99%,100%{opacity:0;transform:scaleX(0)}7%,96%{opacity:1;transform:scaleX(1)}}
@keyframes drop{0%,2%,99%,100%{opacity:0;transform:translateY(-33px)}7%,96%{opacity:1;transform:translateY(0)}}
@keyframes draw{0%,99%,100%{transform:scaleY(0)}13%,96%{transform:scaleY(1)}}
@keyframes shine{0%,10%,19%,100%{opacity:0}14%{opacity:.75}}
@keyframes highlight{0%,12%,96%,100%{opacity:0}15%,93%{opacity:1}}
@media(prefers-reduced-motion:no-preference){
 .a{transform-box:fill-box;transform-origin:center;animation:var(--k,pop) 12s ease-in-out var(--d,0ms) infinite both}
 .draw{transform-origin:top}
}`
// A negative offset puts the first paint in the fully built hold phase.
const anim = (ms, k = 'pop') =>
  'class="a ' +
  k +
  '" style="--d:' +
  Math.round(ms - 10500) +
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
  const red = q[4],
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
    many(4, (i) =>
      sq(32 + (i % 2) * 12, 27 + Math.floor(i / 2) * 12, 10, q[1 + i], i * 60),
    ) +
    txt(68, 48, s, 25) +
    (sample && data.sample
      ? txt(w - 30, 47, 'Sample data', 18, red, 'end')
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
    `<path transform="translate(${x} ${y})" d="M0 18L18 0M2 0H18V16" stroke="${red}" stroke-width="3" fill="none"/>`
  async function save(id, w, h, body, alt, url = '', percent = 100) {
    const bytes = await subset(font, [...new Set(used)].join(''), {
      targetFormat: 'woff2',
    })
    used = ''
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" role="img"><title>${esc(alt)}</title><style>@font-face{font-family:JB;font-weight:600;src:url(data:font/woff2;base64,${bytes.toString('base64')}) format('woff2')}${css}</style>${box(1, 1, w - 2, h - 2, bg, 20, 'stroke="' + line + '" stroke-width="2"')}${body}</svg>`
    await writeFile('profile/cards/' + id + '-' + mode + '.svg', svg)
    if (!dark) cards.push({ id, percent, alt, url })
  }
  const shades = dark
    ? [
        '#ff9291',
        '#ff696b',
        '#ff4048',
        '#e1141a',
        '#b4141c',
        '#891116',
        '#570d12',
      ]
    : [
        '#69080c',
        '#9a0b10',
        '#c81116',
        '#e1141a',
        '#ef655e',
        '#f08a80',
        '#f7b9b1',
      ]
  const portrait = many(1600, (i) => {
    const x = i % 40,
      y = Math.floor(i / 40)
    const tone = Math.min(6, Math.max(0, Math.floor((pixels[i] - 20) / 31)))
    return sq(
      37 + x * 8.7,
      37 + y * 8.7,
      7.4,
      inside(x + 0.5, y + 0.5) ? shades[tone] : q[0],
      (x + y) * 13,
    )
  })
  const columns = Math.max(35, 6 * name.length + 1),
    pitch = Math.floor(799 / columns)
  const offset = Math.floor((columns - 6 * name.length + 1) / 2)
  const letters = many(columns * 9, (i) => {
    const x = i % columns,
      y = Math.floor(i / columns),
      j = x - offset
    const row = alphabet[name[Math.floor(j / 6)]]?.slice((y - 1) * 2, y * 2)
    const on = j >= 0 && y > 0 && y < 8 && parseInt(row, 16) & (16 >> (j % 6))
    const a = 436 + x * pitch,
      b = 176 + (y - 4.5) * pitch
    return (
      sq(
        a,
        b,
        pitch - 3,
        q[Math.floor(Math.abs(Math.sin(i * 33.1)) ** 13 * 2.12)],
      ) +
      (on
        ? sq(a, b, pitch - 3, red, (x * 1100) / columns) +
          box(
            a,
            b,
            pitch - 3,
            pitch - 3,
            ink,
            3,
            'opacity="0" ' + anim((x * 1200) / columns, 'shine'),
          )
        : '')
    )
  })
  const role = wrap(cfg.role, 51)
  await save(
    'header',
    1280,
    420,
    portrait +
      letters +
      txt(436, 51, '@' + cfg.username, 22, red) +
      txt(1238, 51, cfg.fullName, 21, muted, 'end') +
      role
        .map((s, i) =>
          txt(
            436,
            (role.length === 1 ? 326 : 311) + 31 * i,
            s,
            25,
            ink,
            'start',
            795,
          ),
        )
        .join('') +
      sq(437, 370, 13, q[3], 920) +
      txt(465, 384, cfg.location, 21, muted),
    cfg.fullName +
      ' (@' +
      cfg.username +
      ') • ' +
      cfg.role +
      ' • ' +
      cfg.location,
  )
  const log = cfg.about
    .map(([date, msg], i) => {
      const y = 108 + i * 55
      const hash = createHash('sha1').update(msg).digest('hex').slice(0, 7)
      return group(
        i * 220,
        sq(47, y - 15, 18, i ? q[2] : red) +
          txt(92, y, hash, 21, red) +
          txt(213, y, msg, 22, ink, 'start', i ? 815 : 625) +
          (!i ? txt(870, y, '(HEAD -> main)', 20, red) : '') +
          txt(1240, y, date, 20, muted, 'end'),
      )
    })
    .join('')
  await save(
    'about',
    1280,
    150 + 55 * (cfg.about.length - 1),
    title('git log --graph') +
      box(54, 102, 4, (cfg.about.length - 1) * 55, q[2], 0, anim(0, 'draw')) +
      log,
    cfg.about.map(([d, m]) => d + ' ' + m).join('. '),
  )
  await save(
    'stack',
    1280,
    90 + 152 * Math.ceil(cfg.stack.length / 8),
    title('Stack') +
      cfg.stack
        .map((s, i) => {
          const x = 33 + (i % 8) * 153,
            y = 74 + Math.floor(i / 8) * 152
          return group(
            i * 75,
            box(x, y, 141, 141, q[0], 12) +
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
          txt(x, 303 - rows * 22, n, 24, ink, 'middle', 106),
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
    colors = [red, q[3], q[2], q[1], muted]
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
              red,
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
            txt(1248, 61 + i * 89, n + (i ? 'd' : ''), 26, red, 'end') +
            txt(940, 91 + i * 89, d, 18, muted),
        )
        .join(''),
    label + metricsList.map((row) => row.join(' ')).join('. '),
  )
  await save(
    'projects',
    1280,
    78,
    title('Selected projects') +
      many(12, (i) =>
        sq(968 + i * 23, 30, 18, q[Math.floor(i / 3) + 1], i * 80),
      ),
    'Selected projects',
  )
  for (const [i, p] of cfg.projects.entries()) {
    let x = 30
    const tags = p.tags
      .map((s, j) => {
        const w = 24 + s.length * 11
        const chip = group(
          420 + j * 110,
          box(x, 186, w, 34, q[0], 6) + txt(x + 12, 209, s, 17, muted),
        )
        x += w + 10
        return chip
      })
      .join('')
    await save(
      'project-' + (i + 1),
      630,
      250,
      group(
        80,
        sq(31, 34, 19, red) +
          txt(65, 53, p.name, 26, ink, 'start', 477) +
          arrow(580, 34),
      ) +
        wrap(p.description, 42)
          .map((s, j) =>
            group(200 + j * 115, txt(31, 105 + 30 * j, s, 22, muted)),
          )
          .join('') +
        tags +
        sq(578 - 12 * p.language.length, 196, 13, q[3], 620) +
        txt(600, 211, p.language, 20, ink, 'end'),
      p.name + ' • ' + p.description + ' ' + p.language,
      p.link,
      49,
    )
  }
  for (const [key, url] of Object.entries(cfg.links)) {
    await save(
      key.toLowerCase(),
      294,
      92,
      group(30, icon(key, 25, 29, 34), 'flip') +
        group(175, txt(78, 54, key, 24)) +
        group(340, arrow(250, 36)),
      key,
      url,
      23,
    )
  }
  await save(
    'footer',
    1280,
    100,
    group(0, txt(33, 58, '$ git push origin main', 22)) +
      many(
        30,
        (i) =>
          sq(365 + 20 * i, 42, 16, q[0]) +
          sq(365 + 20 * i, 42, 16, q[2 + Math.floor(i / 10)], i * 57),
      ) +
      group(1840, txt(1245, 58, 'Everything up-to-date', 20, red, 'end')),
    'git push origin main — Everything up-to-date',
  )
}
const lines = cards.map(({ id, percent, alt, url }) => {
  const prefix = 'profile/cards/' + id + '-'
  const picture = `<picture><source media="(prefers-color-scheme: dark)" srcset="${prefix}dark.svg"><img src="${prefix}light.svg" width="${percent}%" alt="${esc(alt)}"></picture>`
  return url ? `<a href="${esc(url)}">${picture}</a>` : picture
})
const layout = [1, 1, 1, 2, 1, 1, 2, 2, 4, 1]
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
