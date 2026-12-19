// A tiny integer plotter. Adjacent cells share a path so the browser
// animates a few layers rather than thousands of individual shapes.
function canvas(palette, w = 126, h = 30) {
  const pixels = new Map()
  const point = (x, y, c) => {
    x = Math.round(x)
    y = Math.round(y)
    if (x >= 0 && y >= 0 && x < w && y < h) pixels.set(y * w + x, c)
  }
  const rect = (x, y, a, b, c) => {
    for (let i = 0; i < a; i++)
      for (let j = 0; j < b; j++) point(x + i, y + j, c)
  }
  const line = (x, y, u, v, c) => {
    const n = Math.max(Math.abs(u - x), Math.abs(v - y), 1)
    for (let i = 0; i <= n; i++)
      point(x + ((u - x) * i) / n, y + ((v - y) * i) / n, c)
  }
  const render = () => {
    const fills = palette.map(() => '')
    for (const [idx, c] of pixels)
      fills[c] +=
        'M' + (idx % w) * 5 + ' ' + Math.floor(idx / w) * 5 + 'h4.6v4.6h-4.6Z'
    return fills
      .map((d, i) =>
        d ? '<path fill="' + palette[i] + '" d="' + d + '"/>' : '',
      )
      .join('')
  }
  return { point, rect, line, render }
}
const sequence = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join('')
export function artwork(art, dark, group, anim) {
  const colors = dark
    ? [
        '#0b2043',
        '#103672',
        '#144aab',
        '#2173f5',
        '#37adff',
        '#55ebff',
        '#e7fcff',
      ]
    : [
        '#e3f1ff',
        '#c8e3ff',
        '#9dcaff',
        '#609cff',
        '#2562f4',
        '#1049ca',
        '#062563',
      ]
  const { point, rect, line, render } = canvas(colors)
  const noise = (i) => Math.abs(Math.sin(i * 173.37 + 42))
  let moving = ''
  for (let x = 0; x < 126; x += 3)
    for (let y = 1; y < 30; y += 3) point(x, y, 1)
  if (art === 'spectrum') {
    moving = sequence(79, (i) => {
      const bar = canvas(colors)
      const peak =
        1 +
        Math.round(
          (12 - (10 * Math.abs(i - 39)) / 39) *
            (0.42 + 0.58 * Math.sin(i * 0.27) ** 2) *
            (0.4 + 0.6 * noise(i)),
        )
      for (let k = -peak; k <= peak; k++)
        bar.point(0, k + 15, Math.min(6, 3 + Math.floor(Math.abs(k) / 3)))
      return (
        '<g transform="translate(' +
        (i * 8 + 1) +
        ' 0)">' +
        group(i * 34, bar.render(), 'beat') +
        '</g>'
      )
    })
  } else if (art === 'acoustic') {
    // Decorative waveform and spectrum: no implied measured values.
    for (let x = 3; x < 58; x++) {
      point(x, 15, 2)
      const y = 15 + 9 * Math.sin(x * 0.53) * (0.55 + 0.45 * Math.cos(x * 0.18))
      const next = 15 + 9 * Math.sin((x+1) * 0.53) * (0.55 + 0.45 * Math.cos((x+1) * 0.18))
      line(x, y, x+1, next, 5)
    }
    rect(63, 3, 1, 24, 2)
    for (let x = 68; x < 124; x++) point(x, 26, 3)
    moving = sequence(26, (i) => {
      const bar = canvas(colors)
      const peak = Math.round(2 + 21 * Math.exp(-((i-5)**2) / 4) +
        14 * Math.exp(-((i-12)**2) / 3) + 8 * Math.exp(-((i-19)**2) / 4))
      for (let y = 0; y < peak; y++) bar.rect(0, 25-y, 1, 1, y > peak-4 ? 5 : 3)
      return '<g transform="translate(' + (340 + i*10) + ' 0)">' +
        group(i*35, bar.render(), 'pulse') + '</g>'
    })
  } else if (art === 'route') {
    for (let i = 0; i < 23; i++) {
      const n = 4 + Math.floor(noise(i) * 11)
      rect(i * 6, 24 - n, 5, n, 1 + (i % 2))
      for (let j = 0; j < n - 2; j += 3) rect(i * 6 + 1, 25 - n + j, 2, 1, 3)
    }
    // Road and a stepped route behind the van.
    rect(0, 24, 126, 1, 4)
    for (let i = 0; i < 126; i += 7) rect(i, 27, 4, 1, 2)
    for (const [x, y] of [
      [13, 12],
      [39, 6],
      [84, 10],
      [109, 5],
    ]) {
      rect(x - 2, y - 2, 5, 5, 5)
      rect(x - 1, y - 1, 3, 3, 0)
      point(x, y, 6)
    }
    moving =
      '<path d="M67 62H152L182 32H302L322 52H475L500 27H547" fill="none" stroke="' +
      colors[5] +
      '" stroke-width="4" stroke-dasharray="8 6" ' +
      anim(0, 'flow') +
      '/>'
    const van = canvas(colors)
    van.rect(2, 1, 24, 12, 6)
    van.rect(0, 3, 30, 10, 6)
    van.rect(29, 7, 4, 6, 6)
    van.rect(0, 8, 33, 4, 4)
    van.rect(31, 9, 2, 2, 6)
    for (let x = 2; x <= 23; x += 5) van.rect(x, 3, 4, 4, 1)
    van.rect(22, 3, 6, 4, 2)
    for (const x of [4, 23]) {
      van.rect(x, 11, 5, 5, 0)
      van.rect(x + 1, 12, 3, 3, 5)
    }
    moving +=
      '<g transform="translate(226 46)">' +
      group(0, van.render(), 'drive') +
      '</g>'
  } else if (art === 'grid') {
    for (let i = 0; i < 126; i++)
      rect(i, 26 - Math.round(2 * Math.cos(i * 0.14)), 1, 8, 1)
    for (const x of [14, 62, 110]) {
      for (let i = 0; i < 2; i++) {
        const s = i ? 1 : -1
        line(x, 2, x + s * 6, 28, 4)
        line(x, 3, x + s * 8, 8, 5)
        line(x, 8, x + s * 8, 8, 5)
        line(x, 10, x + s * 10, 15, 4)
        line(x, 15, x + s * 10, 15, 4)
        line(x + s * 5, 27, x - s * 2, 16, 3)
        line(x + s * 2, 16, x - s, 9, 3)
      }
      for (let k = -24; k <= 24; k++) {
        const t = k < 0 ? k + 48 : k
        point(x + k, 8 + 5 * Math.sin((Math.PI * t) / 48), 3)
        point(x + k, 15 + 5 * Math.sin((Math.PI * t) / 48), 2)
      }
      rect(x - 1, 1, 3, 2, 6)
    }
    moving = sequence(63, (i) => {
      const x = i * 2,
        y = 8 + 5 * Math.abs(Math.sin((Math.PI * (x - 14)) / 48))
      return (
        '<rect x="' +
        x * 5 +
        '" y="' +
        Math.round(y) * 5 +
        '" width="9" height="5" fill="' +
        colors[6] +
        '" opacity="0" ' +
        anim(i * 40, 'spark') +
        '/>'
      )
    })
  } else {
    const cube = (x, y, n) => {
      const tile = canvas(colors, 2 * n + 1, n * 2 + 3)
      for (let dx = -n; dx <= n; dx++) {
        const top = Math.floor(Math.abs(dx) * 0.5),
          mid = n - top
        tile.rect(dx + n, top, 1, mid - top + 1, 5)
        tile.rect(dx + n, mid + 1, 1, n, dx < 0 ? 3 : 4)
        tile.point(dx + n, mid, 6)
      }
      return (
        '<g transform="translate(' +
        x * 5 +
        ' ' +
        y * 5 +
        ')">' +
        group((x * 15) % 1100, tile.render(), 'float') +
        '</g>'
      )
    }
    for (let i = 0; i < 14; i++)
      moving += cube(6 + i * 8, 10 + Math.round(4 * Math.cos(i * 0.92)), 4)
    moving += cube(49, 7, 8) + cube(66, 7, 8) + cube(58, 11, 8) + cube(58, 0, 8)
  }
  return (
    '<clipPath id="frame"><rect x="2" y="2" width="626" height="150" rx="14"/></clipPath><g clip-path="url(#frame)"><rect width="630" height="152" fill="' +
    colors[0] +
    '"/>' +
    render() +
    moving +
    '</g>'
  )
}
