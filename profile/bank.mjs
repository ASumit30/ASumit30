// Hand-drawn in the same four-pixel units as the bridge.
// The bank is behind the railway. The boat and sign are in front of it.
const leaves = {
  summer:  ['#115568','#138270','#40b48d','#ffe88e'],
  monsoon: ['#08546a','#007e73','#00ad88','#95e5a9'],
  autumn:  ['#633f67','#b7594c','#f28c47','#ffcf70'],
  winter:  ['#164a75','#237791','#60adb0','#bbebd7'],
}

export const bankStyle = `<style>
  @keyframes chimney{0%,100%{opacity:0}0%{transform:translate(0,0)}24%{opacity:.8}75%{opacity:.36}100%{transform:translate(7px,-11px) scale(1.5)}}
  @keyframes lightsOn{0%,22%,100%{opacity:.4}31%,86%{opacity:1}}
  @keyframes canopy{0%,100%{transform:skewX(-1deg)}50%{transform:skewX(4deg)}}
  @keyframes shutter{0%,68%,100%{transform:scaleY(.2)}78%,92%{transform:scaleY(.9)}}
  @keyframes driftBoat{0%,100%{transform:translateX(0)}50%{transform:translateX(203px)}}
  @keyframes bob{0%,100%{transform:rotate(-2deg)}50%{transform:translateY(-1px) rotate(2.5deg)}}
  @keyframes lap{0%,100%{transform:scaleX(.85);opacity:.28}45%{transform:scaleX(1.12);opacity:.85}}
  @keyframes floatLight{0%,100%{transform:translate(0,0)}50%{transform:translate(6px,-2px)}}
  @media(prefers-reduced-motion:no-preference){
    .smoke{animation:chimney 5s linear infinite}
    .window{animation:lightsOn 11s ease-in-out infinite}
    .leaves{animation:canopy 5s ease-in-out infinite}
    .shade{transform-box:fill-box;transform-origin:top;animation:shutter 14s ease-in-out infinite}
    .boat-drift{animation:driftBoat 92s ease-in-out -14s infinite}
    .bob{transform-origin:15px 0;animation:bob 3.6s ease-in-out infinite}
    .wake{transform-origin:15px 0;animation:lap 3.6s ease-in-out infinite}
    .diya{animation:floatLight 9s ease-in-out infinite}
  }</style>`

function tree(x,y,scale,local) {
  const [shadow,mid,lit,accent] = leaves[local.season]
  const lush = local.season === 'monsoon'
  const sparse = local.season === 'winter'
  return `<g transform="translate(${x} ${y}) scale(${scale})">
    <path fill="#092341" d="M-1 -14h2V0h-2zM-4 -9h2v2h2v2h-2v-2h-2zM1 -8h2v-2h2v2H3v2H1z"/>
    <g class="leaves" style="animation-delay:-${x%5}s">
      <path fill="${shadow}" d="M-7 -8v-3h-2v-5h3v-4h3v-2h6v2h3v4h2v2h2v5H7v2H2v-2h-5v1z"/>
      <path fill="${mid}" d="M-8 -12v-4h2v-4h4v-2h5v3h3v4h2v4H4v-2H2v2h-4v-2h-3v1Z"/>
      <path fill="${lit}" d="M-6 -17v-3h3v-2h6v3h-4v2h-3v2h-3v-2zM1 -16h3v2H1z"/>
      <path fill="${accent}" d="M-4 -20h3v1h-3zM-8 -15h2v1h-2zM2 -19h2v1H2z"/>
      ${lush ? `<path d="M-11 -9v-4h3v2h4v3h-3v2h-2v-3zM5 -10h6v4H5z" fill="${mid}"/>` : ''}
      ${sparse ? '<path fill="#133d60" d="M0 -10v-4h-2v-2h1v1h2v3h2v-2h1v3H1v1Z"/>' : ''}
    </g>
  </g>`
}

function house(x, y, scale, night, warm, small) {
  const wall = night ? '#315697' : '#b5dbf6'
  const trim = night ? '#89cdef' : '#fff0c8'
  const shadow = night ? '#0e2856' : '#3f73a5'
  const tile = small ? '#2263ac' : night ? '#984c62' : '#da5a43'
  const edge = small ? '#80cbff' : night ? '#ff9370' : '#ffbd78'
  const smoke = Array.from({length:3},(_,i) =>
    `<path class="smoke" fill="${night?'#adbbec':'#fff'}" opacity="${i?0:.6}" style="animation-delay:-${.8+i*1.67}s" d="M-1 -1h3v-2h2v3H2v1h-3z"/>`).join('')
  const windows = [3,17,23].map((u,i) =>
    `<g transform="translate(${u} -9)">
      <path fill="#06224b" d="M0 0h5v6H0z"/>
      <g class="window" style="animation-delay:-${(small?4:0)+i*3}s">
        <path fill="${warm?'#ffce67':'#83e6ff'}" d="M1 1h3v4H1z"/>
        <path fill="${warm?'#fff5b0':'#ebffff'}" d="M1 1h3v1H1z"/>
      </g>
      <path fill="${shadow}" d="M2 1h1v4H2z"/>
      <rect class="shade" x="1" y="1" width="3" height="3" transform="scale(1 .38)" fill="${tile}" style="animation-delay:-${i*5}s"/>
      <path fill="${trim}" d="M0 6h5v1H0z"/>
    </g>`).join('')
  return `<g class="house" transform="translate(${x} ${y}) scale(${scale})">
    <g transform="translate(23 -21)">${smoke}</g>
    <path fill="#071d40" d="M21 -21h4v8h-4zM20 -22h6v2h-6zM0 -13h30V0H0z"/>
    <path fill="${wall}" d="M1 -12h14v11H1zM2 -12l6-7 6 7z"/>
    <path fill="${shadow}" d="M15 -12h14v11H15zM1 -12h14v2H1z"/>
    <path fill="#091f46" d="M-2 -11v-2h2v-2h2v-2h2v-2h2v-2h18v2h2v2h2v2h2v2h2v3H15v-2h-2v-2h-2v-2H9v-2H7v2H5v2H3v2H1v1Z"/>
    <path fill="${tile}" d="M8 -20h15v2h2v2h2v2h2v2H16v-2h-2v-2h-2v-2H8z"/>
    <path fill="${edge}" d="M-1 -13v-2h2v-2h2v-2h2v-2h18v1H9v1H6v2H4v2H2v2zM14 -17h9v1h-9zM19 -14h8v1h-8z"/>
    <path fill="#071d40" d="M9 -9h5v9H9zM6 -15h4v3H6z"/>
    <path fill="${warm?'#fff2a9':'#79dafa'}" d="M7 -14h2v2H7zM10 -8h3v2h-3zM10 -4h1v1h-1z"/>
    ${windows}
    <path fill="${trim}" d="M8 -1h7v1H8zM0 -2h8v1H0z"/>
  </g>`
}

export function riverbank(local) {
  const night = local.stage==='night'
  const warm = night || local.stage==='sunset'
  const foliage = [[7,50,.88],[53,50,.82],[94,50,.73],[125,49,1.05],[137,50,.78],
    [189,49,.82],[228,50,1.1],[267,51,.74],[312,50,1.05]]
  const trees = foliage.map(args=>tree(...args,local)).join('')
  return `<g data-season="${local.season}" opacity="${night ? .78 : 1}">${trees}</g>` +
    house(101,46,.76,night,warm,true) + house(194,46,1.02,night,warm,false)
}

// Travel inside the viewport. In storm weather the boat stays near the bank.
export function paperBoat(local) {
  const moored = local.sky === 'Storm'
  return `<g transform="translate(${moored?19:42} 81)">
    <g class="boat"><g class="${moored?'moored':'boat-drift'}">
      <g class="wake">
        <path fill="#90efff" d="M-11 -1h9v1h-9zM-5 1h16v1H-5zM23 1h13v1H23zM34 -1h5v1h-5z"/>
        <path fill="#9bfaff" opacity=".48" d="M7 3h18v1H7zM11 5h10v1H11z"/>
      </g>
      <g class="bob" shape-rendering="geometricPrecision">
        <path fill="#031d46" stroke="#031d46" stroke-width="2" stroke-linejoin="round" d="M0 -9L8 -7L16 -16L23 -7L31 -9L24 0H7z"/>
        <path fill="#b9dcff" d="M0 -9l16 5 15-5-7 9H7Z"/>
        <path fill="#fffad7" d="M6 -6L16 -16L25 -6L16 -3Z"/>
        <path fill="#66bcff" d="M16 -16L25 -6L16 -3Z"/>
        <path fill="#3f88e7" d="M0 -9L16 -4L7 0Z"/>
        <path fill="#efffff" d="M31 -9L16 -4L24 0Z"/>
        <path fill="#94e3ff" d="M7 0L16 -4L24 0Z"/>
        <path stroke="#fdfdff" stroke-width=".9" d="M1 -8.5L16 -4L30 -8.5" fill="none"/>
      </g>
    </g></g>
  </g>`
}

export function lanterns() {
  return `<g class="midnight">${[[19,74],[107,81],[143,71],[232,76],[286,83]].map(([x,y],i)=>
    `<g transform="translate(${x} ${y})"><g class="diya" style="animation-delay:-${i*1.6}s">
      <circle r="7" cy="-2" fill="#ffd65a" opacity=".12"/>
      <circle r="4" cy="-2" fill="#ffb436" opacity=".31"/>
      <path fill="#ff9462" d="M-4 -1h8v1H3v1H-3V0h-1zM-2 3h5v1h-5z"/>
      <path fill="#fffabc" d="M-1 -4h1v-2h1v2h1v3h-3zM-3 2h6v1h-6z"/>
    </g></g>`).join('')}</g>`
}
