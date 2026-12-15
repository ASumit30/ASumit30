// One sector per calendar week. The innermost groove starts on Sunday.
export function record(days, first, dark, artist, txt) {
  const n = Math.ceil((days.length + first) / 7)
  const palette = ['#193660', '#346ce5', '#319cff', '#46e3fc', '#efffff']
  const bands = days
    .map(([, count, level], i) => {
      const slot = i + first,
        week = Math.floor(slot / 7),
        day = slot % 7
      const angle = ((week * 360) / n).toFixed(3),
        r = 66 + 12 * day
      const color = palette[level] ?? palette[0]
      const size = count ? 9 : 6
      return (
        '<rect x="' +
        -size / 2 +
        '" y="' +
        (-r - size / 2) +
        '" width="' +
        size +
        '" height="' +
        size +
        '" rx="1" fill="' +
        color +
        '" transform="rotate(' +
        angle +
        ')"/>'
      )
    })
    .join('')
  const grooves = Array.from(
    { length: 7 },
    (_, i) =>
      '<circle r="' +
      (60 + 12 * i) +
      '" fill="none" stroke="#214273" stroke-width=".85"/>',
  ).join('')
  const steel = dark ? '#aacfff' : '#305385'
  return `<style>
 @keyframes spin{to{transform:rotate(360deg)}}
 @media(prefers-reduced-motion:no-preference){.vinyl{animation:spin 14s linear infinite;transform-origin:0px 0px}}
 </style>
 <defs><linearGradient id="foil" x2="1" y2=".7"><stop stop-color="#2449ee"/><stop offset=".95" stop-color="#42dcff"/></linearGradient></defs>
 <g transform="translate(196 196)">
 <circle r="173" fill="#020b1e" stroke="#2d69ad" stroke-width="2"/>
 <circle r="163" fill="#061633" stroke="#285698" stroke-width="2"/>
 <g class="vinyl">${grooves}${bands}<path d="M0 -169V-154" stroke="#77faff" stroke-width="4"/></g>
 <path d="M0 0L-149 -64A162 162 0 0 1 -91 -134Z M0 0L149 64A162 162 0 0 1 91 134Z" fill="#9ccfff" opacity=".085"/>
 <circle r="53" fill="url(#foil)"/><circle r="47" fill="none" stroke="#cceaff" stroke-width="1"/>
 <circle r="7" fill="#041a37" stroke="#adf7ff" stroke-width="3"/>
 ${txt(0, -15, artist, 17, '#ffffff', 'middle', 70)}
 ${Array.from({ length: 7 }, (_, i) => '<rect x="' + (i * 6 - 20) + '" y="' + (21 - Math.abs(3 - i) * -1) + '" width="4" height="' + (13 - Math.abs(3 - i) * 3) + '" fill="#071a3b"/>').join('')}
 </g>
 <path d="M364 56V158L311 246" fill="none" stroke="#041331" stroke-width="13"/>
 <path d="M364 56V158L311 246" fill="none" stroke="${steel}" stroke-width="7"/>
 <circle cx="364" cy="56" r="16" fill="#071733" stroke="${steel}" stroke-width="4"/>
 <rect x="302" y="232" width="18" height="33" transform="rotate(29 311 248)" rx="3" fill="#36b7ff" stroke="#041331" stroke-width="3"/>`
}
