// Approximate geocentric elongation from the main periodic terms of the
// lunar and solar longitudes. Good to much less than one pixel at this size.
export function phaseAt(instant) {
  const d = (instant - Date.UTC(2000, 0, 1, 12)) / 86400000
  const rad = Math.PI / 180
  const sin = angle => Math.sin(angle * rad)
  const D = 297.8502 + 12.19074912 * d
  const M = 357.5291 + 0.98560028 * d
  const L = 134.9634 + 13.06499295 * d
  const F = 93.2721 + 13.22935024 * d
  const deg = D + 6.289 * sin(L) + 1.274 * sin(2*D - L) +
    0.658 * sin(2*D) + 0.214 * sin(2*L) - 2.101 * sin(M) -
    0.114 * sin(2*F) + 0.059 * sin(2*D - 2*L) +
    0.057 * sin(2*D - M - L) + 0.053 * sin(2*D + L) -
    0.046 * sin(2*D - M) + 0.041 * sin(M - L) - 0.02 * sin(2*M)
  return ((deg % 360) + 360) % 360
}

// Sample once per local calendar day at 18:00 in Sambalpur. The render
// machine's time zone and the date of the GitHub activity cache are irrelevant.
export function eveningMoon(now = Date.now()) {
  const day = new Date(Number(now) + 330 * 60000).toISOString().slice(0, 10)
  const phase = phaseAt(Date.parse(day + 'T18:00:00+05:30'))
  const light = (1 - Math.cos(phase * Math.PI / 180)) / 2
  const name = light < .005 ? 'New moon' : light > .995 ? 'Full moon' :
    Math.abs(light - .5) <= .05 ? (phase < 180 ? 'First quarter' : 'Last quarter') :
    (phase < 180 ? 'Waxing ' : 'Waning ') + (light < .5 ? 'crescent' : 'gibbous')
  return { day, phase, light, name }
}

// Draw one horizontal strip per pixel row. The terminator is an ellipse
// projected onto the disc, with the lit side reversed after full moon.
export function moonArt({day, phase, light, name}, dark) {
  const r = 11.5
  let shadow = '', lit = ''
  for (let y = -11; y <= 11; y++) {
    const half = Math.floor(Math.sqrt(r*r - y*y))
    const span = 2 * half + 1
    const width = Number((span * light).toFixed(3))
    const start = phase < 180 ? (half + 1 - width).toFixed(3) : -half
    shadow += `M${-half} ${y}h${span}v1h-${span}Z`
    if (width) lit += `M${start} ${y}h${width}v1h-${width}Z`
  }
  const glow = dark ? '#88ddff' : '#fff4b5'
  return `<g transform="translate(174 21)" class="moon">
    <title>${name} · ${day} · ${Math.round(100 * light)}% lit</title>
    <path d="${shadow}" fill="${glow}" opacity="${(.08+.15*light).toFixed(3)}" transform="translate(.5 .5) scale(1.22) translate(-.5 -.5)"/>
    <path d="${shadow}" fill="${dark ? '#173775' : '#71a5db'}"/>
    ${lit ? `<path d="${lit}" fill="${dark ? '#c2f6ff' : '#fff9cc'}" shape-rendering="geometricPrecision"/>` : ''}
  </g>`
}
