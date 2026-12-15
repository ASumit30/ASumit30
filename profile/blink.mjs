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

// Use the same twelve-second clock as the portrait scan. Each blink takes
// about 200 ms, opening slightly more slowly than it closes.
export const blinkStyle = `
  @keyframes lidHalf{
    0%,100%,16.7%,53.7%,93.7%{opacity:0}
    15%,52%,92%{opacity:1}
  }
  @keyframes lidClosed{
    0%,100%,16.1%,53.1%,93.1%{opacity:0}
    15.4%,52.4%,92.4%{opacity:1}
  }
  @media(prefers-reduced-motion:no-preference){
    .lid-half{animation:lidHalf 12s step-end infinite}
    .lid-closed{animation:lidClosed 12s step-end infinite}
  }`

// Paint each eyelid inside its existing scan row so it never slips off the face.
export function eyelids(y, palette) {
  return ['half', 'closed'].map(frame => {
    const paths = palette.map(() => '')
    for (const eye of eyes) {
      const row = eye[frame][y - eye.y]
      if (!row) continue
      for (let i = 0; i < row.length; i++) {
        const shade = row[i]
        if (shade !== '.') paths[shade] += `M${(eye.x + i) * 5} 0h5v5h-5Z`
      }
    }
    const fill = paths.map((path, i) =>
      path ? `<path fill="${palette[i]}" d="${path}"/>` : '',
    ).join('')
    return fill ? `<g class="lid-${frame}" opacity="0">${fill}</g>` : ''
  }).join('')
}
