import { streaks } from './metrics.mjs'
import { constellation } from './constellation.mjs'

const countLabel = (n, noun) => n + ' ' + noun + (n === 1 ? '' : 's')
export function activity(days, repos = []) {
  const {current} = streaks(days)
  const recent = days.slice(-14)
  const week = streaks(recent.slice(-7)).total
  const best = current > 1 && current > streaks(days.slice(0,-1)).longest
  return {
    repos, recent, best, fresh: current === 1 || current === 2,
    // Logarithmic scaling keeps small and very active weeks distinguishable.
    power: Math.min(1,Math.log1p(week)/Math.log(101)),
  }
}

// Start dates are local to Burla. Avoid claiming a future semester before
// an academic calendar is published for it.
export function semester(day, starts) {
  const index = starts.findLastIndex(d => d <= day)
  if (index < 0 || Date.parse(day)-Date.parse(starts[index]) >= 210*86400000) return ''
  return 'EEE at VSSUT · Semester ' + (index + 1)
}

export function projectLine(info, {txt,blue,muted,line}) {
  if (!info) return {body:'',alt:''}
  const date = info.pushed && new Date(info.pushed).toLocaleDateString('en-GB',
    {timeZone:'Asia/Kolkata',month:'short',day:'numeric',year:'2-digit'})
  const version = info.release ? 'Release ' + info.release : info.version ? 'Version ' + info.version.replace(/^v/,'') : ''
  const updated = date ? 'Updated ' + date : ''
  const alt = [updated,version].filter(Boolean).join(' · ')
  const tag = version.length > 21 ? version.slice(0,18)+'...' : version
  const body = `<path stroke="${line}" d="M30 358H600" stroke-width="2"/>` +
    (updated ? `<g stroke="${muted}" stroke-width="2.2" stroke-linecap="round" fill="none">
      <circle cx="42" cy="388" r="10.5"/><path d="M42 382v6l4 3"/></g>` +
      txt(67,396,updated,21,muted) : '') +
    txt(600,396,tag,21,blue,'end',268)
  return {body,alt}
}

export function circuit(state, {txt,blue,ink,muted,line,bg,q,dark}) {
  const {repos,recent,best,fresh,power} = state
  const gold = dark ? '#ffd177' : '#945200'
  const count = countLabel(streaks(recent).total,'contribution')
  const headline = best ? 'New best streak' : fresh ? 'New streak' : ''
  const style = `<style>
    @keyframes conduct{to{stroke-dashoffset:-112}}
    @keyframes ignite{0%,75%,100%{opacity:0;transform:translateY(4px) scale(.5)}81%{opacity:1;transform:translateY(-2px) scale(1.1)}93%{opacity:0;transform:translateY(-14px)}}
    @media(prefers-reduced-motion:no-preference){
      .conduct{animation:conduct ${(5-4*power).toFixed(2)}s linear infinite}
      .ignite{animation:ignite 5s ease-in-out infinite}
    }</style>`
  const pads = recent.map(([day,n,level],i) => {
    const y = i%2 ? 13 : -13
    const c = n ? q[Math.min(4,1+level)] : q[1]
    return `<g transform="translate(${288+i*41} 490)">
      <title>${day} · ${countLabel(n,'contribution')}</title>
      <path stroke="${c}" stroke-width="3" fill="none" d="M-14 0l8 ${y}h11"/>
      <circle cx="6" cy="${y}" r="8" stroke="${c}" stroke-width="3" fill="${bg}"/>
      ${n ? `<circle cx="6" cy="${y}" r="4" fill="${blue}"/>` : ''}</g>`
  }).join('')
  const track = `<path stroke="${q[1]}" stroke-width="4" d="M265 490H850"/>
    ${power ? `<path class="conduct" d="M265 490H850" stroke="${blue}" stroke-width="4" stroke-dasharray="32 80"/>` : ''}${pads}`
  const celebration = headline ? `<g transform="translate(842 351)" fill="${gold}">
    <path class="ignite" opacity="0" d="M0 -15L4 -4L15 0L4 4L0 15L-4 4L-15 0L-4 -4ZM15 -16h5v5h-5zM-17 11h5v5h-5z"/></g>` : ''
  const caption = countLabel(repos.length, 'public repo')
  const alt = ['14-day circuit · '+count, headline,'Constellation · '+caption].filter(Boolean).join('. ')
  return {alt, body:style + celebration + `<path d="M34 434H1246M873 457V521" stroke="${line}" stroke-width="2"/>` +
    txt(35,480,'14-day circuit',23,ink) + txt(35,514,count,19,muted,'start',215) +
    track + txt(900,480,'Constellation',22,ink) + txt(900,514,caption,20,muted,'start',181) +
    `<g transform="translate(1100 465)">${constellation(repos,blue,ink)}</g>`}
}
