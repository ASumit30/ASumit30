// The lower chart and the night sky share the same star positions.
// Each point is a public repository, sorted by name. A halo marks the latest push.
export function constellation(repos, color, highlight) {
  if (!repos?.length) return ''
  const positions = [[0,34],[37,4],[77,45],[117,15],[62,18],[99,0],
    [104,45],[31,35],[15,11],[60,49],[82,14],[7,52]]
  const list = [...repos].sort((a,b) => a.name.localeCompare(b.name,'en'))
  const latest = list.reduce((a,b) => (Date.parse(a.pushedAt)||0) >= (Date.parse(b.pushedAt)||0) ? a : b)
  const dense = list.length > positions.length
  const cols = Math.ceil(Math.sqrt(list.length*2.2))
  const rows = Math.ceil(list.length/cols)
  const points = list.map((repo,i) => {
    if (!dense) return positions[i]
    const row = Math.floor(i/cols)
    const col = row%2 ? cols-1-i%cols : i%cols
    return [Math.round(116*col/(cols-1)), Math.round(44*row/(rows-1))+((i*7)%11)]
  })
  const links = []
  // Give each star a short link to its closest preceding neighbour.
  for (let i=1;i<points.length;i++) {
    const [x,y] = points[i]
    let near = Infinity, peer
    for (let j=Math.max(0,i-12);j<i;j++) {
      const d = Math.hypot(points[j][0]-x, points[j][1]-y)
      if (d < near) { near=d; peer=points[j] }
    }
    links.push(`M${x} ${y}L${peer.join(' ')}`)
  }
  const size = Math.min(1,Math.sqrt(10/list.length))
  const stars = list.map((repo,i) => {
    const [x,y] = points[i]
    const active = repo === latest
    const name = repo.name.replace(/[^A-Za-z0-9._-]/g,'')
    return `<g class="repo-star" transform="translate(${x} ${y}) scale(${(size*(active?1.25:1)).toFixed(2)})">
      <title>${name}</title>
      ${active ? `<circle class="orbit-light" r="8" fill="none" stroke="${color}" stroke-width="1.4" opacity=".55"/>` : ''}
      <path fill="${color}" d="M-2 -6h4v4h4v4H2v4h-4V2h-4v-4h4z"/>
      <rect x="-2" y="-2" width="4" height="4" fill="${highlight}"/></g>`
  }).join('')
  return `<g class="constellation" shape-rendering="geometricPrecision">
    <style>@keyframes halo{0%,100%{opacity:.35;transform:scale(.9)}50%{opacity:.84;transform:scale(1.2)}}
    @media(prefers-reduced-motion:no-preference){.orbit-light{animation:halo 4s ease-in-out infinite}}</style>
    ${links.length ? `<path d="${links.join('')}" stroke="${color}" stroke-width="1.8" opacity=".65" fill="none"/>` : ''}
    ${stars}</g>`
}
