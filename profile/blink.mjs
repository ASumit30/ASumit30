// These small masks fit the original 88×88 portrait. Digits index its blue
// palette. Dots leave the skin and glasses untouched.
const eyes = [
  {
    x: 32, y: 31,
    half: [
      '..45543332.',
      '.345443322.',
      '22110001122',
      '..43212223.',
      '...33223...',
    ],
    closed: [
      '..45543332.',
      '.455544332.',
      '34555544333',
      '21134433212',
      '.540000013.',
    ],
  },
  {
    x: 50, y: 32,
    half: [
      '..223333..',
      '.22333332.',
      '1110000112',
      '.22212211.',
      '...2222...',
    ],
    closed: [
      '..223333..',
      '.22334333.',
      '2333444332',
      '1123333321',
      '.21000001.',
    ],
  },
]

// The fourth beat is a longer wink on the viewer's right. Both masks follow
// the scan rows. Only the closed mask covers the lower edge of the eyelid.
function sequence(name, closed, wink) {
  const times = [10, 34, 61]
  if (wink) times.push(82)
  const states = times.map(t => {
    const from = t + (closed ? 0.3 : 0)
    const end = t + (t === 82 ? 3.25 : 1.3) - (closed ? 0.4 : 0)
    return `${from}%{opacity:1}${end.toFixed(2)}%{opacity:0}`
  })
  return `@keyframes ${name}{0%,100%{opacity:0}${states.join('')}}`
}

export const blinkStyle = `
  ${sequence('lidHalf', false, false)}
  ${sequence('lidClosed', true, false)}
  ${sequence('winkHalf', false, true)}
  ${sequence('winkClosed', true, true)}
  @keyframes lensSweep{
    0%,20%{opacity:0;transform:translateX(0)}
    21%,23%{opacity:.65}
    24%,100%{opacity:0;transform:translateX(200px)}
  }
  @keyframes winkFlash{
    0%,82%{opacity:0;transform:translate(0,0) scale(.2)}
    83.5%{opacity:1;transform:translate(24px,-14px) scale(1.12)}
    85%{opacity:1;transform:translate(32px,-21px) scale(.95)}
    88%,100%{opacity:0;transform:translate(44px,-34px) scale(.22)}
  }
  @media(prefers-reduced-motion:no-preference){
    .lid-half{animation:lidHalf 16s step-end infinite}
    .lid-closed{animation:lidClosed 16s step-end infinite}
    .wink-half{animation:winkHalf 16s step-end infinite}
    .wink-closed{animation:winkClosed 16s step-end infinite}
    .wink-star{animation:winkFlash 16s ease-out infinite}
    .lens-sheen{animation:lensSweep 32s linear infinite}
  }`

export const glint = `<defs><clipPath id="lenses">
  <path d="M967 146L980 141H1024L1033 150L1027 172L1014 181H988L970 166Z
    M1063 150H1114L1119 156L1113 186H1074L1062 174Z"/>
  </clipPath></defs><g clip-path="url(#lenses)">
  <path class="lens-sheen" opacity="0" fill="#c7feff"
    d="M939 138h11l-28 56h-11zM956 138h4l-28 56h-4z"/></g>`

export function winkStar(dark) {
  const rim = dark ? '#47dfff' : '#0654d8'
  return `<g transform="translate(1122 157)">
    <g class="wink-star" opacity="0">
      <path fill="${rim}" opacity=".22" d="M-10 -25H10V-10H25V10H10V25H-10V10H-25V-10H-10Z"/>
      <path fill="#fff4ab" stroke="${rim}" stroke-width="3" d="M-3 -30H3V-15H8V-8H15V-3H27V3H15V8H8V15H3V30H-3V15H-8V8H-15V3H-27V-3H-15V-8H-8V-15H-3Z"/>
      <path fill="#fff" d="M-3 -12H3V-3H12V3H3V12H-3V3H-12V-3H-3Z"/>
      <path fill="${rim}" d="M19 -26h6v6h-6zM-25 19h5v5h-5z"/>
    </g>
  </g>`
}

export function eyelids(y, palette) {
  return eyes.map(({x, y: top, ...masks}, index) => {
    const side = index ? 'wink' : 'lid'
    return ['half', 'closed'].map(frame => {
      const row = masks[frame][y - top]
      if (!row) return ''
      const paths = palette.map(() => '')
      for (let i = 0; i < row.length; i++) {
        const shade = row[i]
        if (shade !== '.') paths[shade] += `M${(x + i) * 5} 0h5v5h-5Z`
      }
      const fill = paths.map((path, i) =>
        path ? `<path fill="${palette[i]}" d="${path}"/>` : '',
      ).join('')
      return `<g class="${side}-${frame}" opacity="0">${fill}</g>`
    }).join('')
  }).join('')
}

// Small pixel edits, aligned with the original portrait and rendered inside
// the same scan rows as the eyes. The expression follows the active-day run.
export function expressionFor(current) {
  return current >= 3 ? 'smile' : current > 0 ? 'focused' : 'rest'
}

const brows = {
  focused: [
    '661123345555555554444433322330',
    '310000012344444444333210000142',
    '334432100001222233210001122243',
    '666655543100012120001223332213',
  ],
  smile: [
    '752100000123555554444432223330',
    '411222222012344444210000012342',
    '334344333211222233021221100243',
    '666655555543211121122222210013',
  ],
}
const smile = [
  '4332234776631011012333333',
  '4353456665454110000332122',
  '4235444454433333210122222',
  '3451022223322222221110122',
  '4542100011111111110011222',
  '4534322344555443322112122',
  '4433556677776655443321122',
  '3334555432100012222222122',
  '3234543322100000012222222',
]
export function portraitTone(expression, x, y, base) {
  const row = brows[expression]?.[y-26] ?? (expression==='smile' ? smile[y-45] : null)
  const tone = row?.[x-32]
  return tone == null ? base : Number(tone)
}
