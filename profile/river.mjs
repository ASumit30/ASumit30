import { scenery } from './local.mjs'
import { moonArt } from './moon.mjs'
import { skyDetails, fireflies, currentOnWires, inscription, station } from './effects.mjs'

// The train travels 485 columns in 14 seconds. Peak at the headlight,
// then fade as the last coach clears each lamp.
function platformLights() {
  return Array.from({length:14}, (_,i) => {
    const x = 5 + i*24
    const delay = 14*(x+13)/485 - 7
    return `<g transform="translate(${x} 36.5)"><g class="lamp" opacity="0" style="animation-delay:${delay.toFixed(3)}s">
      <circle r="3.5" fill="#ffd888" opacity=".25"/>
      <path fill="#fff7c7" d="M-1 -1h2v2h-2z"/></g></g>`
  }).join('')
}

// One short, one long, then three short pulses spell A S in Morse.
const beacon = `<g transform="translate(294.5 10.5)"><g class="signal" opacity="0">
  <circle r="2.6" fill="#6ffaff" opacity=".35"/><circle r="1" fill="#fff"/></g></g>`

const paperBoat = `<g transform="translate(0 59)"><g class="boat">
  <g class="bob">
    <path stroke="#88eaff" opacity=".65" stroke-width=".6" d="M-3 0h-6m3 2h-6M1 1h-5"/>
    <path fill="#91c9ff" opacity=".28" d="M2 1h11v1H2zm2 2h7v1H4z"/>
    <path fill="#87c8ff" d="M0 -4l4 4h7l4-4-7 2z"/>
    <path fill="#fff9db" d="M3 -3L8 -8l4 5-4 1z"/>
    <path fill="#398eff" d="M8 -8v6l4-1zM0 -4l8 2-4 2z"/>
    <path fill="#d6ffff" d="M15 -4L8 -2l3 2z"/>
  </g></g></g>`

// A fictional riverside view inspired by Sambalpur. All geometry is drawn
// on a 320-column pixel grid. Layers animate as units, including reflections.
export function river(dark, bg, txt, location, moon, local, power = 0) {
  const scene = scenery(local)
  const sky = [bg, ...scene.colors]
  const [far, mid, near, black, shine, glass] = scene.night || dark
    ? ['#3459aa', '#193d8c', '#0a2150', '#04122e', '#ffce76', '#72edff']
    : ['#6bafe0', '#427bc2', '#154394', '#072759', '#fff7bb', '#8ffaff']
  const random = (i) => {
    const n = Math.sin(i * 341.4 + 548.9) * 4993
    return n - Math.floor(n)
  }
  function layer() {
    const paths = new Map()
    function rect(x, y, w, h, c) {
      paths.set(
        c,
        (paths.get(c) || '') +
          'M' +
          Math.round(x) +
          ' ' +
          Math.round(y) +
          'h' +
          w +
          'v' +
          h +
          'h-' +
          w +
          'Z',
      )
    }
    const dot = (x, y, c) => rect(x, y, 1, 1, c)
    const draw = () =>
      Array.from(
        paths,
        ([fill, d]) => '<path fill="' + fill + '" d="' + d + '"/>',
      ).join('')
    return { rect, dot, draw }
  }
  // Keep the four large stars in clear sky between the lettering and hills.
  const points = [
    [54, 15, 2],
    [110, 15, 2],
    [149, 15, 2],
    [196, 11, 3],
  ]
  const sparkles = points.map(([x, y, r], i) => {
    const tint = dark ? '#7edfff' : '#236bd5'
    const core = dark ? '#fff8d6' : '#f7fcff'
    const cross = (n, color) =>
      `<path fill="${color}" d="M-${n} 0h${n * 2 + 1}v1H-${n}ZM0 -${n}h1v${n * 2 + 1}H0Z"/>`
    return `<g transform="translate(${x} ${y})">
      <g class="sparkle" style="animation-delay:-${i * 1.3}s">
        <path fill="${tint}" opacity=".17" d="M-1 -2h3v5h-3ZM-2 -1h5v3h-5Z"/>
        <path fill="${tint}" opacity=".52" d="M-1 -1h3v3h-3Z"/>
        ${cross(r, tint)}${cross(r - 1, core)}
      </g>
    </g>`
  }).join('')
  const stars = [layer(), layer(), layer()]
  for (let i = 0; i < 95; i++) {
    const x = 3 + random(i) * 314,
      y = 2 + random(i + 729) * 24
    if ((x < 151 && y < 14) || (x > 201 && y < 20)) continue
    if (points.some(([px, py]) => Math.hypot(x - px, y - py) < 6)) continue
    const s = stars[i % 3],
      color = dark ? '#c9f9ff' : '#fff'
    if (i % 14 === 0) {
      s.rect(x - 1, y, 3, 1, color)
      s.rect(x, y - 1, 1, 3, color)
    } else s.dot(x, y, color)
  }
  const hills = [layer(), layer()]
  for (let x = 0; x < 320; x++) {
    const h = Math.round(
      26 +
        6 * Math.sin(x * 0.033 + 2) +
        2 * Math.sin(x * 0.15) +
        random(x) * 1.5,
    )
    hills[0].rect(x, h, 1, 49 - h, far)
    const k = Math.round(
      33 + 4 * Math.sin(x * 0.059) + Math.sin(x * 0.28) + random(x + 86) * 2,
    )
    hills[1].rect(x, k, 1, 48 - k, mid)
  }
  const skyline = layer(),
    lights = layer(),
    wire = layer()
  for (let i = 0; i < 90; i++) {
    const x = Math.floor(random(i + 489) * 320),
      y = Math.floor(34 + random(i + 478) * 12)
    const w = 2 + Math.floor(random(98 + i) * 7)
    skyline.rect(x, y, w, 48 - y, near)
    for (let j = 1; j < w - 1; j += 2)
      if (random(i + j) > 0.39 && random(823 + i * 11 + j) < local.lit)
        lights.dot(x + j, y + 1, random(i + j + 63) > 0.5 ? shine : glass)
  }
  // Stepped spires and two transmission towers.
  for (const [x, h] of [
    [17, 11],
    [30, 18],
    [42, 14],
    [52, 9],
  ]) {
    for (let i = 0; i < h; i++) {
      const w = Math.floor(i * 0.25) + (i % 3 === 0 ? 1 : 0)
      skyline.rect(x - w, 41 - h + i, 2 * w + 1, 1, near)
    }
    skyline.rect(x, 35 - h, 1, 7, near)
    skyline.rect(x + 1, 35 - h, 3, 2, shine)
    lights.rect(x, 39 - h, 1, 2, shine)
  }
  for (const x of [245, 294]) {
    for (let i = 0; i < 33; i++) {
      const w = Math.floor(i * 0.17)
      for (const dir of [-1, 1]) {
        wire.dot(x + w * dir, 11 + i, near)
        if (i > 6) wire.dot(x + dir * Math.cos(i * 0.38) * w, 11 + i, near)
      }
    }
    for (let j = 0; j < 3; j++) {
      const y = 15 + 6 * j,
        w = 5 + j * 2
      wire.rect(x - w, y, w * 2 + 1, 1, near)
      wire.rect(x - w + 2, y - 1, w * 2 - 3, 1, near)
      for (let k = -24; k < 25; k++) {
        const t = Math.abs(k)
        wire.dot(x + k, y + Math.sin((t * Math.PI) / 49) * 5, mid)
      }
    }
    lights.dot(x, 10, shine)
  }
  const bridge = layer()
  bridge.rect(0, 42, 320, 3, black)
  bridge.rect(0, 42, 320, 1, glass)
  for (let x = 1; x < 320; x += 24) {
    bridge.rect(x, 43, 7, 3, black)
    bridge.rect(x + 1, 46, 5, 7, black)
    bridge.rect(x, 52, 7, 2, black)
    bridge.rect(x + 2, 35, 1, 7, black)
    bridge.rect(x + 2, 35, 3, 1, black)
    bridge.dot(x + 4, 36, shine)
    bridge.rect(x + 6, 45, 2, 2, black)
    bridge.rect(x - 1, 45, 2, 2, black)
  }
  const variant = local.train
  const [stripe, roof] = [
    ['#438cff', glass], ['#16c5bb', '#b7ffef'], ['#e55c78', '#b8d6ff'],
  ][variant]
  const train = layer(),
    windows = layer()
  let riders = ''
  for (let i = 0; i < 5; i++) {
    const x = i * 24
    train.rect(x, 34, 23, 7, black)
    train.rect(x + 1, 33, 21, 1, roof)
    train.rect(x, 39, 23, 1, stripe)
    for (const k of [2, 16]) train.rect(x + k, 41, 5, 1, black)
    for (let j = 2; j < 21; j += 3) {
      windows.rect(x + j, 35, 2, 3, (i + j) % 4 === 0 ? glass : shine)
      if ((i*7+j+variant)%8 === 2) {
        riders += `<g transform="translate(${x+j} 35)"><path class="passenger" opacity="0"
          fill="${black}" style="animation-delay:-${6+i*4}s"
          shape-rendering="geometricPrecision" d="M.5 .6h1v1h-1zM.25 1.6h1.5V3H.25z"/></g>`
      }
    }
    train.rect(x + 10, 32, 5, 1, black)
  }
  train.rect(120, 33, 19, 8, black)
  train.rect(139, 36, 3, 5, black)
  train.rect(121, 41, 5, 1, black)
  train.rect(135, 41, 5, 1, black)
  if (variant === 0) {
    train.rect(121, 32, 18, 1, roof)
    train.rect(140, 34, 2, 2, black)
    train.rect(138, 33, 3, 1, black)
    train.rect(127, 31, 3, 1, black)
    train.rect(129, 30, 4, 1, black)
  } else if (variant === 1) {
    train.rect(133, 31, 6, 2, black)
    train.rect(124, 31, 3, 2, black)
    train.rect(132, 30, 8, 1, roof)
  } else {
    train.rect(120, 32, 13, 1, roof)
    train.rect(134, 32, 4, 1, black)
    train.rect(139, 34, 1, 2, black)
    train.rect(140, 35, 1, 1, black)
  }
  windows.rect(135, variant === 1 ? 32 : 34, 3, 2, glass)
  windows.rect(120, 39, 22, 1, stripe)
  windows.rect(141, 37, 2, 1, '#fff')
  // Three depths drift at different speeds. Each 160-pixel pattern starts
  // one tile upstream so its final frame matches the first at both edges.
  const currents = [0, 1, 2].map(depth => {
    const water = layer()
    for (let i = 0; i < 36; i++) {
      const seed = depth * 113 + i
      const x = Math.floor(random(seed + 710) * 160)
      const y = 49 + 5 * depth + Math.floor(random(seed + 1000) * 5)
      const w = 1 + Math.floor(random(seed + 75) * (6 + depth))
      const color = random(seed + 32) > .76 ? glass : sky[2]
      for (let left = x - 320; left < 320; left += 160) {
        if (left + w > -160) water.rect(left, y, w, 1, color)
      }
    }
    return `<g class="current depth-${depth}"><g class="glint" style="animation-delay:-${depth * 4}s">${water.draw()}</g></g>`
  }).join('')
  // Broken highlights remain directly below the moon as the current passes.
  const reflection = [layer(), layer(), layer()]
  for (let i = 0; i < 28; i++) {
    const y = 49 + Math.floor(random(i + 420) * 15)
    const spread = 2 + (y - 48) * .86
    const x = 174 + (random(i + 300) * 2 - 1) * spread
    const w = 1 + Math.floor(random(i + 580) * 7)
    reflection[i % 3].rect(x - w / 2, y, w, 1, i % 4 ? shine : glass)
  }
  const twinkle = (parts) =>
    parts
      .map(
        (l, i) =>
          '<g class="glint" style="animation-delay:-' +
          4 * i +
          's">' +
          l.draw() +
          '</g>',
      )
      .join('')
  const loco =
    train.draw() +
    windows.draw() +
    riders + inscription('ASUMIT',121,34.5,roof,.55) +
    '<path d="M143 37L154 35V40L143 38Z" fill="' +
    shine +
    '" opacity=".35"/>'

  return (
    `<defs>
 <clipPath id="rainArea"><rect y="13" width="320" height="52"/></clipPath>
 <clipPath id="land"><rect x="2" y="2" width="1276" height="606" rx="17"/></clipPath>
 <linearGradient id="sky" x2="0" y2="1"><stop stop-color="${bg}" stop-opacity="0"/><stop offset=".18" stop-color="${sky[1]}"/><stop offset=".41" stop-color="${sky[2]}"/><stop offset="1" stop-color="${sky[3]}"/></linearGradient>
 <linearGradient id="water" x2="0" y2="1"><stop stop-color="${mid}"/><stop offset="1" stop-color="${black}"/></linearGradient>
 </defs>
 <style>
 .rail{transform:translateX(90px)}
 .boat{transform:translateX(67px)}
 @keyframes sail{from{transform:translateX(-18px)}to{transform:translateX(335px)}}
 @keyframes bob{0%,100%{transform:rotate(-3deg)}50%{transform:translateY(-1px) rotate(3deg)}}
 @keyframes lightPass{0%,100%{opacity:1}24%{opacity:.55}31%,98%{opacity:0}}
 @keyframes morse{0%,6%,24%,30%,36%{opacity:1}3%,15%,27%,33%,39%,100%{opacity:0}}
 @keyframes rail{from{transform:translateX(-155px)}to{transform:translateX(330px)}}
 @keyframes downstream{to{transform:translateX(160px)}}
 @keyframes ripple{0%,100%{transform:translateX(-1.5px)}50%{transform:translateX(1.5px)}}
 @keyframes glint{0%,100%{opacity:.28}45%{opacity:.96}70%{opacity:.46}}
 @keyframes starlight{0%,100%{opacity:.55;transform:scale(.72)}34%{opacity:1;transform:scale(1.14)}65%{opacity:.8;transform:scale(.93)}}
 @media(prefers-reduced-motion:no-preference){
 .boat{animation:sail 52s linear -12.5s infinite}
 .bob{transform-origin:7px 0;animation:bob 3.4s ease-in-out infinite}
 .lamp{animation:lightPass 14s linear infinite}
 .signal{animation:morse 8s step-end infinite}
 .sparkle{transform-box:fill-box;transform-origin:center;animation:starlight 5.2s ease-in-out infinite}
 .rail{animation:rail 14s linear -7s infinite}
 .current{animation:downstream 27s linear infinite}
 .depth-1{animation-duration:18s}
 .depth-2{animation-duration:12s}
 .glint{animation:glint 12s ease-in-out infinite}
 .reflection .glint{animation:glint 3.7s ease-in-out infinite,ripple 2.6s ease-in-out infinite}
 }
 </style>
 <g clip-path="url(#land)"><g transform="translate(0 350) scale(4)" shape-rendering="crispEdges">
 ${local.credit ? '<desc>' + local.credit + '</desc>' : ''}
 <rect y="10" width="320" height="38" fill="url(#sky)"/>
 <g opacity="${scene.night ? 1 : .14}">${twinkle(stars)}${sparkles}</g>
 ${scene.night ? moonArt(moon, true) : scene.sun}
 ${scene.cloudLayer}${skyDetails(local)}
 ${hills[0].draw()}${hills[1].draw()}${wire.draw()}${currentOnWires(power)}${skyline.draw()}${lights.draw()}
 <rect y="48" width="320" height="18" fill="url(#water)"/>
 <g opacity=".23" transform="translate(0 80) scale(1 -.65)"><g class="rail">${loco}</g></g>
 ${currents}
 <g class="reflection" opacity="${(scene.night ? Math.sqrt(moon.light) : .8).toFixed(3)}">${twinkle(reflection)}</g>
 ${bridge.draw()}${station(black)}
 <g class="rail" data-engine="${variant}">${loco}</g>
 ${scene.night ? platformLights() + beacon : ''}
 ${local.sky === 'Storm' ? '' : paperBoat}
 ${scene.lights}${fireflies(local)}${scene.showers}
 </g></g>` + txt(80, 393, location, 22, dark ? '#9beeff' : '#064bcd') +
    txt(320, 393, local.event || local.reading, 20, dark ? '#eef8ff' : '#143d76', 'start', 270)
  )
}
