// Stepped diamonds echo Sambalpuri textiles. This is an original grid pattern.
export function weave(q, n, pitch = 4) {
  const paths = q.map(() => '')
  for (let i = 0; i < n; i++)
    for (let j = 0; j < 11; j++) {
      const dx = Math.abs((i % 16) - 8),
        dy = Math.abs(j - 5)
      const d = dx + dy
      let ink =
        d === 5 ? 3 : d === 3 ? 2 : d < 2 ? 4 : dx > 5 && dy === dx - 6 ? 2 : 0
      if (dy === 5 && dx >= 3) ink = 1
      if (ink)
        paths[ink] +=
          'M' +
          i * pitch +
          ' ' +
          j * pitch +
          'h' +
          (pitch - 0.4) +
          'v' +
          (pitch - 0.4) +
          'h-' +
          (pitch - 0.4) +
          'Z'
    }
  return paths
    .map((d, i) => (d ? '<path fill="' + q[i] + '" d="' + d + '"/>' : ''))
    .join('')
}
export function player({ txt, box, q, blue, ink, muted, anim, arrow, link }) {
  const bars = Array.from({ length: 39 }, (_, i) => {
    const h = Math.round(
      4 + Math.abs(Math.sin(i * 0.33) * Math.cos(i * 0.137)) * 30,
    )
    return box(
      538 + i * 9,
      65 - h,
      6,
      h * 2,
      q[2 + (i % 3)],
      1,
      anim(i * 68, 'beat'),
    )
  }).join('')
  return (
    box(26, 23, 84, 84, q[1], 11) +
    '<path fill="' +
    blue +
    '" d="M57 43H65V49H73V55H81V61H89V69H81V75H73V81H65V87H57Z"/>' +
    txt(139, 57, link.name, 29, ink, 'start', 370) +
    txt(139, 92, link.tagline, 22, muted, 'start', 380) +
    bars +
    box(930, 31, 313, 68, q[0], 10) +
    txt(1086, 74, link.label, 24, blue, 'middle', 235) +
    arrow(1196, 55)
  )
}
