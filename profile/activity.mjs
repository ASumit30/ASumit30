import { streaks } from './metrics.mjs'

const goals = [100, 500, 1000]
const countLabel = (n, noun) => n + ' ' + noun + (n === 1 ? '' : 's')
export function activity(days) {
  const {total,current} = streaks(days)
  const today = days.at(-1)?.[1] ?? 0
  const recent = days.slice(-14)
  const week = streaks(recent.slice(-7)).total
  const crossed = goals.filter(n => total >= n && total - today < n)
  const best = current > 1 && current > streaks(days.slice(0,-1)).longest
  return {
    total, recent, crossed, best, fresh: current === 1 || current === 2,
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

export function projectLine(info, {txt,blue,ink,muted,line}) {
  if (!info) return {body:'',alt:''}
  const date = info.pushed && new Date(info.pushed).toLocaleDateString('en-GB',
    {timeZone:'Asia/Kolkata',month:'short',day:'numeric',year:'2-digit'})
  const version = info.release ? 'Release ' + info.release : info.version ? 'Version ' + info.version.replace(/^v/,'') : ''
  const updated = date ? 'Updated ' + date : ''
  const alt = [countLabel(info.stars,'star'), countLabel(info.forks,'fork'),version,updated].filter(Boolean).join(' · ')
  const tag = version.length > 16 ? version.slice(0,13)+'...' : version
  const body = `<path stroke="${line}" d="M30 359H600" stroke-width="2"/>
    <g fill="none" stroke="${blue}" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round">
    <path d="M41 377l3.5 7.4 8 1.2-5.8 5.7 1.4 8.2-7.1-4-7.1 4 1.4-8.2-5.8-5.7 8-1.2Z"/>
    <path d="M121 384v2q0 4 7 4t7-4v-2M128 390v4"/>
    <circle cx="121" cy="381" r="3"/><circle cx="135" cy="381" r="3"/><circle cx="128" cy="397" r="3"/></g>` +
    txt(61,397,info.stars,22,ink,'start',50) + txt(149,397,info.forks,22,ink,'start',50) +
    txt(204,396,tag,19,blue,'start',174) + txt(600,396,updated,20,muted,'end',215)
  return {body,alt}
}

export function circuit(state, {txt,blue,ink,muted,line,bg,q,dark}) {
  const {total,recent,crossed,best,fresh,power} = state
  const gold = dark ? '#ffd177' : '#945200'
  const count = countLabel(streaks(recent).total,'contribution')
  const headline = best ? 'New best streak' : fresh ? 'New streak' : ''
  const style = `<style>
    @keyframes conduct{to{stroke-dashoffset:-112}}
    @keyframes beacon{0%,68%,100%{transform:scale(.7);opacity:0}73%{opacity:1}93%{transform:scale(1.9);opacity:0}}
    @keyframes ignite{0%,75%,100%{opacity:0;transform:translateY(4px) scale(.5)}81%{opacity:1;transform:translateY(-2px) scale(1.1)}93%{opacity:0;transform:translateY(-14px)}}
    @media(prefers-reduced-motion:no-preference){
      .conduct{animation:conduct ${(5-4*power).toFixed(2)}s linear infinite}
      .beacon{animation:beacon 4s ease-out infinite}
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
  const targets = goals.map((n,i) => {
    const x = 951+i*120
    const achieved = total>=n, hit = crossed.includes(n)
    const color = achieved ? gold : muted
    return `<g transform="translate(${x} 500)">
      ${hit ? `<circle class="beacon" r="13" fill="none" opacity="0" stroke="${gold}" stroke-width="3"/>` : ''}<circle r="11" stroke="${color}" fill="${achieved ? gold : bg}" stroke-width="2.5"/>
      ${achieved ? `<path d="M-6 0l4 4 8-8" stroke="${bg}" stroke-width="3" fill="none"/>` : ''}</g>` + txt(x+21,507,n===1000?'1k':n,20,color)
  }).join('')
  const celebration = headline ? `<g transform="translate(842 351)" fill="${gold}">
    <path class="ignite" opacity="0" d="M0 -15L4 -4L15 0L4 4L0 15L-4 4L-15 0L-4 -4ZM15 -16h5v5h-5zM-17 11h5v5h-5z"/></g>` : ''
  const title = crossed.length ? crossed.at(-1)+' contributions reached!' : 'Yearly milestones'
  const alt = ['14-day circuit · '+count, headline,
    'Yearly milestones · '+goals.map(n => n+(total>=n?' reached':' pending')).join(', ')].filter(Boolean).join('. ')
  return {alt, body:style + celebration + `<path d="M34 434H1246M891 457V521" stroke="${line}" stroke-width="2"/>` +
    txt(35,480,'14-day circuit',23,ink) + txt(35,514,count,19,muted,'start',215) +
    track + txt(934,472,title,21,crossed.length ? gold : ink,'start',310) + targets}
}
