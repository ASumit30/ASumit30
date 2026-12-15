// The river is drawn at 4x. Keep the animated elements within the landscape
// and away from the temperature, the name and the face above it.
const repeat = (n, f) => Array.from({length:n}, (_, i) => f(i)).join('')
const motion = `<style>
 @keyframes transit{0%,56%,100%{opacity:0}60%,94%{opacity:.85}56%{transform:translate(0,0)}100%{transform:translate(98px,-5px)}}
 @keyframes meteor{0%,95%,100%{opacity:0}95%{transform:translate(0,0)}96.5%,98%{opacity:1}100%{transform:translate(-49px,13px)}}
 @keyframes rare{0%,99%,100%{opacity:0}99%{transform:translate(0,0)}99.3%,99.7%{opacity:1}100%{transform:translate(52px,12px)}}
 @keyframes flight{0%,100%{opacity:0}12%,88%{opacity:1}from{transform:translate(-40px,3px)}to{transform:translate(145px,-3px)}}
 @keyframes flap{50%{transform:scaleY(-.52)}}
 @keyframes glowBug{0%,100%{opacity:0}29%,75%{opacity:.8}45%{opacity:.24;transform:translate(4px,-4px)}74%{transform:translate(6px,-2px)}}
 @keyframes lightning{0%,77%,82%,100%{opacity:0}78%{opacity:.85}}
 @keyframes burst{0%,78%,100%{opacity:0}78%{transform:scale(.05)}81%{opacity:1}91%{opacity:.7;transform:scale(1)}100%{transform:translateY(4px) scale(1.2)}}
 @keyframes charge{to{stroke-dashoffset:-54}}
 @keyframes riding{0%,21%,68%,100%{opacity:0}28%,60%{opacity:1}}
 @media(prefers-reduced-motion:no-preference){
   .satellite{animation:transit 31s linear -16s infinite}
   .meteor{animation:meteor 17s linear -12s infinite}
   .golden{animation:rare 113s linear -37s infinite}
   .flock{animation:flight 19s linear -8s infinite}
   .wing{animation:flap .64s ease-in-out infinite}
   .firefly{animation:glowBug 7s ease-in-out infinite}
   .lightning{animation:lightning 14s linear -7s infinite}
   .burst{animation:burst 8s ease-out infinite}
   .passenger{animation:riding 29s ease-in-out infinite}
   .electric{animation:charge linear infinite}
 }
</style>`

export function skyDetails({stage, event, sky}) {
  const night = stage === 'night'
  let art = motion
  if (sky === 'Storm') {
    // A localised stroke, never a full-frame flash.
    art += `<g class="lightning" opacity="0" fill="#d0eaff">
      <path d="M222 12l-9 9h5l-8 10 15-12h-6l6-7z"/>
      <path opacity=".25" d="M213 20l-6 1-5 5 7-4 7-1z"/></g>`
  } else if (stage === 'sunrise' || stage === 'sunset') {
    art += `<g transform="translate(0 18)"><g class="flock" fill="none" stroke="#11295d" stroke-width=".85">
      ${repeat(5, i => `<g transform="translate(${24-i*5} ${[0,-2,2,-3,4][i]})">
      <path class="wing" style="animation-delay:-${i*.15}s" d="M-2 -1L0 0L2 -1"/></g>`)}</g></g>`
  } else if (night && !['Fog','Rain','Showers','Drizzle'].includes(sky)) {
    art += `<g transform="translate(48 19)"><g class="satellite" opacity="0">
      <path fill="#8adfff" d="M-3 0h2v1h-2zM1 0h2v1H1z"/>
      <path fill="white" d="M-1 -1h2v2h-2z"/></g></g>
      <g transform="translate(147 11)"><g class="meteor" opacity="0">
      <path fill="#83dbff" d="M0 0l16 -4 -15 6z"/><circle r="1.2" fill="#fff"/></g></g>
      <g transform="translate(67 12)"><g class="golden" opacity="0">
      <path d="M0 0l-19 -5 18 7zM-3 0h6v1h-6zM0 -3h1v7H0z" fill="#ffbf39"/>
      <circle r="1.5" fill="#fffad9"/></g></g>`
  }
  if (night && ['Happy Diwali','Happy New Year'].includes(event)) {
    art += [[71,20,'#ffd371'],[126,18,'#9bfaff'],[220,23,'#ff90a9']].map(([x,y,c],i) =>
      `<g transform="translate(${x} ${y})"><g class="burst" opacity="0" style="animation-delay:-${4-1.4*i}s">
      ${repeat(12,j => `<path transform="rotate(${j*30})" fill="${j%3?c:'#fff'}" d="M0 -${j%2?6:8}h1v2H0zM0 -4h1v1H0z"/>`)}</g></g>`).join('')
  }
  return art
}

export function fireflies({stage,sky}) {
  if (stage !== 'night' || ['Storm','Rain','Showers'].includes(sky)) return ''
  return repeat(10, i => `<g transform="translate(${7+(i*83)%302} ${47+(i*11)%9})">
    <g class="firefly" opacity=".45" style="animation-delay:-${i*.73}s">
    <circle r="2" fill="#ffeb66" opacity=".19"/><path fill="#fff29a" d="M0 0h1v1H0z"/></g></g>`)
}

export function currentOnWires(power) {
  if (!power) return ''
  // The quadratic curves follow the sag of each span on the pixel grid.
  return `<g fill="none" stroke="#a6faff" stroke-width=".9" stroke-linecap="round" opacity="${(.48+.5*power).toFixed(2)}">
    ${repeat(3,i => `<path class="electric" stroke-dasharray="3 51"
      style="animation-duration:${(6-4.6*power).toFixed(2)}s;animation-delay:-${i*1.4}s"
      d="M221 ${20+6*i}q12 0 24 -5q24.5 10 49 0q12 5 24 5"/>`)}</g>`
}

// Keep both inscriptions legible on zoom without relying on tiny system fonts.
const glyphs = {
  A:'25755', S:'74317', U:'55557', M:'57755', I:'72227', T:'72222',
  B:'65656', L:'44447', P:'65644', R:'65655',
}
export function inscription(word, x, y, shade, scale) {
  const d = [...word].map((c,i) => [...glyphs[c]].map((row,j) =>
    repeat(3, k => (Number(row) & (4 >> k)) ? `M${i*4+k} ${j}h1v1h-1Z` : '')
  ).join('')).join('')
  return `<path aria-label="${word}" transform="translate(${x} ${y}) scale(${scale})" shape-rendering="geometricPrecision" fill="${shade}" d="${d}"/>`
}

export function station(black) {
  return `<g transform="translate(72 26)">
    <path fill="${black}" d="M2 4h1v12H2zM18 4h1v12h-1zM0 0h21v6H0z"/>
    <path fill="#ffd45b" d="M.5 .5h20v5H.5z" shape-rendering="geometricPrecision"/>
    ${inscription('SAMBALPUR',1.3,1.7,black,.52)}</g>`
}

export function birthdayCake(blue) {
  return `<g transform="translate(46 371)" class="cake">
    <path fill="${blue}" d="M0 20h24v4H0zM2 10h20v9H2zM11 5h3v5h-3z"/>
    <path fill="#ff9a69" d="M11 0h3v5h-3zM2 10h20v3H2zM5 13h3v3H5zM15 13h3v3h-3z"/></g>`
}
