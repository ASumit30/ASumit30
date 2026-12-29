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
// Pixel layers run from backdrop to highlights, with separate daylight contrast.
const projectColors = {
  spectrum: {
    dark: ['#062823','#104736','#107754','#0caa76','#25e78d','#94ffaf','#edffbb'],
    light: ['#e1fbef','#b9ebd7','#80ceac','#1cb981','#00875f','#00694e','#054036'],
  },
  route: {
    dark: ['#0a1e3b','#15385e','#235483','#55a8c6','#61bde2','#6dfff5','#ffce43'],
    light: ['#e3f5ff','#bfdfef','#90bddc','#f5ffff','#34719c','#007489','#d6650a'],
  },
  grid: {
    dark: ['#29152a','#572238','#bd5154','#ff8651','#ffb335','#ffe292','#fffbe0'],
    light: ['#fff2dc','#f8d7af','#ce7665','#ac4648','#9c361e','#652742','#e44b12'],
  },
  ev: {
    dark: ['#24132e','#4a2456','#823b67','#c65a55','#f49b4a','#5ee6c0','#e7fff4'],
    light: ['#fff1e4','#f6d4bd','#e9a28b','#c95e59','#9e3b56','#007f78','#25334f'],
  },
  acoustic: {
    dark: ['#21113c','#402467','#754bb2','#9965ff','#d6a7ff','#ff84d5','#fff0ff'],
    light: ['#f6edff','#e0cff8','#b488ea','#743ad4','#4c2292','#bb166c','#550734'],
  },
}
export function artwork(art, dark, group, anim) {
  if (art === 'ev') {
    const c = dark
      ? ['#071a2b','#102e47','#1c5366','#5ee6c0','#ffb45e','#d9f7ff','#8b63d8']
      : ['#eef9f8','#cbe8e5','#86bebd','#007e78','#d46a28','#153d5a','#6b42a6']
    return `<defs>
      <linearGradient id="evbg" x2="0" y2="1"><stop stop-color="${c[0]}"/><stop offset="1" stop-color="${c[1]}"/></linearGradient>
      <pattern id="evscan" width="18" height="12" patternUnits="userSpaceOnUse"><path d="M0 11H18" stroke="${c[2]}" opacity=".32"/></pattern>
      <style>
        @keyframes regenflow{0%{stroke-dashoffset:110;opacity:.25}45%,85%{opacity:1}100%{stroke-dashoffset:0;opacity:.25}}
        @keyframes cellpulse{0%,100%{opacity:.35}50%{opacity:1}}
        @media(prefers-reduced-motion:no-preference){.regenflow{animation:regenflow 2.8s linear infinite}.cellpulse{animation:cellpulse 1.8s ease-in-out infinite}}
      </style>
    </defs>
    <rect x="2" y="2" width="626" height="150" rx="14" fill="url(#evbg)"/>
    <rect x="2" y="2" width="626" height="150" rx="14" fill="url(#evscan)"/>
    <path d="M20 126H610" stroke="${c[2]}" stroke-width="3"/>
    <path d="M20 132H610" stroke="${c[2]}" stroke-width="1" stroke-dasharray="4 10"/>
    <g transform="translate(66 58)">
      <path d="M0 56V39L22 16H118L145 39V56Z" fill="${c[5]}" stroke="${c[3]}" stroke-width="4"/>
      <path d="M30 20H113L132 40H14Z" fill="${c[2]}" stroke="${c[5]}" stroke-width="3"/>
      <path d="M70 21V40M113 21L125 40" stroke="${c[5]}" stroke-width="2"/>
      <path d="M8 47H139" stroke="${c[4]}" stroke-width="4"/>
      <circle cx="33" cy="58" r="16" fill="${c[0]}" stroke="${c[5]}" stroke-width="5"/>
      <circle cx="112" cy="58" r="16" fill="${c[0]}" stroke="${c[5]}" stroke-width="5"/>
      <circle cx="33" cy="58" r="5" fill="${c[4]}"/>
      <circle cx="112" cy="58" r="5" fill="${c[4]}"/>
      <path d="M141 38h17" stroke="${c[4]}" stroke-width="4"/>
    </g>
    <path class="regenflow" d="M218 82C260 38 306 37 350 67" fill="none" stroke="${c[4]}" stroke-width="5" stroke-dasharray="12 9"/>
    <path d="M344 58l17 9-17 9 5-9z" fill="${c[3]}"/>
    <g transform="translate(384 25)">
      <rect x="0" y="0" width="164" height="92" rx="10" fill="${c[0]}" stroke="${c[5]}" stroke-width="4"/>
      <rect x="14" y="13" width="136" height="18" rx="4" fill="${c[1]}" stroke="${c[3]}" stroke-width="2"/>
      <rect class="cellpulse" x="20" y="18" width="20" height="8" rx="2" fill="${c[4]}"/>
      <rect class="cellpulse" x="45" y="18" width="20" height="8" rx="2" fill="${c[4]}" style="animation-delay:.2s"/>
      <rect class="cellpulse" x="70" y="18" width="20" height="8" rx="2" fill="${c[4]}" style="animation-delay:.4s"/>
      <rect class="cellpulse" x="95" y="18" width="20" height="8" rx="2" fill="${c[4]}" style="animation-delay:.6s"/>
      <rect class="cellpulse" x="120" y="18" width="20" height="8" rx="2" fill="${c[4]}" style="animation-delay:.8s"/>
      <path d="M24 67h116" stroke="${c[2]}" stroke-width="4"/>
      <path d="M34 67V49M61 67V43M88 67V53M115 67V37" stroke="${c[3]}" stroke-width="5"/>
      <path d="M22 78h28M62 78h38M112 78h28" stroke="${c[6]}" stroke-width="3"/>
      <path d="M77 37l-12 18h11l-6 15 20-24H78z" fill="${c[4]}"/>
    </g>
    <path d="M28 20H170" stroke="${c[3]}" stroke-width="3" stroke-dasharray="5 8" opacity=".7"/>
    <path d="M460 137H602" stroke="${c[3]}" stroke-width="3" stroke-dasharray="5 8" opacity=".7"/>
  `
  }
  if (art === 'bridge') return bridgeScene(dark)
  if (art === 'haunted') return diningRoom()
  const colors = projectColors[art]?.[dark ? 'dark' : 'light'] ?? (dark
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
  )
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
      for (let y = 0; y < peak; y++) bar.rect(0, 25-y, 1, 1, y > peak-4 ? 4 : 3)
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
    const van = canvas(['#081429','#153356','#285476','#fff9c7','#f08319','#d5ecff','#ffcf41'])
    van.rect(2, 1, 24, 12, 6)
    van.rect(0, 3, 30, 10, 6)
    van.rect(29, 7, 4, 6, 6)
    van.rect(0, 8, 33, 4, 4)
    van.rect(31, 9, 2, 2, 3)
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

function diningRoom() {
  const plates = [[315,98,21],[247,111,27],[383,111,27],[210,135,34],[420,135,34]]
  return `<defs>
    <clipPath id="room"><rect x="2" y="2" width="626" height="150" rx="14"/></clipPath>
    <radialGradient id="glow"><stop stop-color="#ff442e"/><stop offset=".38" stop-color="#8b2032"/><stop offset="1" stop-color="#091328"/></radialGradient>
    <linearGradient id="wood" x2="0" y2="1"><stop stop-color="#883442"/><stop offset="1" stop-color="#170f21"/></linearGradient>
    <pattern id="tape" width="6" height="4" patternUnits="userSpaceOnUse"><path stroke="#000" opacity=".32" d="M0 0H6"/></pattern>
    <style>
    @keyframes visitor{0%,64%,68%,91%,100%{opacity:0}65%,67%,75%,90%{opacity:1}}
    @keyframes hum{0%,60%,64%,68%,100%{opacity:1}62%,66%{opacity:.54}}
    @keyframes tracking{0%,88%,100%{transform:translateY(-10px)}96%{transform:translateY(156px)}}
    @media(prefers-reduced-motion:no-preference){.visitor{animation:visitor 10s infinite}.bulb{animation:hum 10s infinite}.tracking{animation:tracking 10s linear infinite}}
    </style></defs>
    <g clip-path="url(#room)" shape-rendering="crispEdges">
    <rect width="630" height="152" fill="#050918"/>
    <path fill="#101d35" d="M0 0H630L459 34H171Z"/>
    <rect x="124" width="382" height="125" fill="url(#glow)"/>
    ${[0,1].map(side=>`<g transform="${side?'translate(630 0) scale(-1 1)':'translate(0 0)'}">
      <path fill="#10192e" d="M0 0L176 20V94L0 156Z"/>
      <path fill="#080e20" d="M0 100L176 73V94L0 156Z"/>
      <path stroke="#394667" stroke-width="3" d="M0 99L176 73M0 1L176 20M176 21V94"/>
      <path fill="#040a14" stroke="#32547c" stroke-width="3" d="M66 20L145 27V75L66 86Z"/>
      <path fill="#23507a" d="M72 26L139 32V70L72 79Z"/>
      <path stroke="#081325" stroke-width="5" d="M94 25V79M117 26V77M70 51H142"/>
      <path stroke="#7faacf" stroke-width="2" d="M76 33l-3 9m15 16l-4 12m24-36l-3 9m23 13l-3 10"/>
      <path fill="#05091a" d="M0 0H65L59 39L45 67L58 145H0Z"/>
      <path fill="#19223e" d="M31 0H46L34 60L43 126L27 135Z"/>
      <path fill="#070b1a" stroke="#a5474b" stroke-width="3" d="M158 143V87H207V128H194V97H171V143Z M219 107V74H253V99H246V81H226V107Z"/>
      <path fill="#120e1e" stroke="#ae5360" stroke-width="2" d="M205 27H240V60H205Z"/>
      <path fill="#613240" d="M212 52v-8h6V33h9v11h6v8Z"/>
    </g>`).join('')}
    <rect x="272" y="7" width="86" height="86" fill="#1b0a19" stroke="#c34b43" stroke-width="3"/>
    <g class="bulb"><path fill="#fe513b" d="M280 14H350V90H280Z"/><path fill="#ff9360" d="M284 18H346V83H284Z"/>
    <path fill="#73182e" d="M280 14L305 23V91H280Z"/><path fill="#ffce90" d="M299 54h4v4h-4Z"/></g>
    <path class="visitor" fill="#140b18" d="M306 87L310 55L317 50V45H315V33H318V30H329V34H331V45H328V50L336 55L340 87Z"/>
    <path fill="url(#wood)" stroke="#ff785e" stroke-width="2" d="M249 88H381L521 157H109Z"/>
    <path stroke="#d05a53" opacity=".48" d="M270 90L184 152M300 90L272 152M330 90L358 152M360 90L446 152M234 102H396M180 126H450"/>
    ${plates.map(([x,y,r],i)=>`<g transform="translate(${x} ${y})"><ellipse cy="3" rx="${r+2}" ry="${r/4}" fill="#09091a"/><ellipse rx="${r}" ry="${r/4}" fill="${i?'#a5bfd9':'#ff7855'}"/><ellipse rx="${r-5}" ry="${r/4-2}" fill="${i?'#38415f':'#8c1524'}"/><path stroke="#fff0db" stroke-width="2" d="M-${r/2} -${Math.round(r/6)}h${r}"/></g>`).join('')}
    <rect width="630" height="152" fill="url(#tape)"/>
    <path stroke="#d1e6fa" fill="none" stroke-width="3" d="M17 35V16H38M592 16H613V35M17 117V136H38M592 136H613V117"/>
    <circle class="bulb" cx="36" cy="34" r="7" fill="#ff3e3e"/>
    <path class="tracking" stroke="#c6ecff" opacity=".38" stroke-width="2" d="M0 0H630M15 4H218M465 6H581"/>
    </g>`
}

// Separate radio links for upstream Wi-Fi and the local hotspot.
function bridgeScene(dark) {
  const [bg, grid, shell, ice, lime] = dark
    ? ['#031f2c','#154552','#137485','#51f2ef','#d4ff58']
    : ['#e0faf7','#afe1dc','#69bbba','#006d79','#537700']
  const waves = (color) => [0,1,2,3].map(i =>
    `<path class="radio" style="animation-delay:${-2.4+i*.28}s" stroke="${color}" stroke-width="8" fill="none" d="M${166+i*24} ${62-i*9}q${11+i*6} ${14+i*9} 0 ${28+i*18}"/>`).join('')
  return `<defs>
    <pattern id="dots" width="16" height="16" patternUnits="userSpaceOnUse"><rect width="3" height="3" fill="${grid}"/></pattern>
    <style>@keyframes broadcast{0%,85%,100%{opacity:.28}35%,50%{opacity:1}}
    @media(prefers-reduced-motion:no-preference){.radio{animation:broadcast 2.4s ease-in-out infinite}}</style>
  </defs>
  <rect x="2" y="2" width="626" height="150" rx="14" fill="${bg}"/>
  <rect x="2" y="2" width="626" height="150" rx="14" fill="url(#dots)"/>
  <g shape-rendering="crispEdges">
    <path fill="${grid}" d="M16 124h146v6H16zM458 124h155v6H458z"/>
    <path stroke="${ice}" stroke-width="8" d="M45 39V88M125 39V88"/>
    <rect x="27" y="81" width="116" height="32" rx="6" fill="${shell}" stroke="${ice}" stroke-width="5"/>
    <path fill="${lime}" d="M40 93h8v8h-8zM56 93h8v8h-8zM72 93h8v8h-8z"/>
    <path fill="${bg}" d="M99 93h30v8H99z"/>
    <rect x="276" y="12" width="78" height="128" rx="12" fill="${bg}" stroke="${ice}" stroke-width="6"/>
    <path stroke="${shell}" stroke-width="6" d="M303 25h24M303 127h24"/>
    <path fill="${lime}" d="M311 93h8v8h-8z"/>
    <path fill="none" stroke="${lime}" stroke-width="7" d="M289 67q26-24 52 0M297 79q18-17 36 0M305 89q10-10 20 0"/>
    <rect x="484" y="34" width="110" height="73" rx="6" stroke="${lime}" stroke-width="6" fill="${bg}"/>
    <path fill="${shell}" d="M470 112h138l-9 8H479z"/>
    <path fill="${ice}" d="M514 80h9v10h-9zM528 69h9v21h-9zM542 58h9v32h-9zM556 47h9v43h-9z"/>
  </g>
  ${waves(ice)}<g transform="translate(630 0) scale(-1 1)">${waves(lime)}</g>`
}
