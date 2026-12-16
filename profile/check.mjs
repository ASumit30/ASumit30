import { readdir, readFile } from 'node:fs/promises'
import assert from 'node:assert/strict'
import { XMLValidator } from 'fast-xml-parser'
import { breakdown, streaks } from './metrics.mjs'
import { phaseAt, eveningMoon, moonArt } from './moon.mjs'
import cfg from './config.json' with { type: 'json' }
const files = await readdir('profile/cards')
assert.equal(files.length, 34)
const md = await readFile('README.md', 'utf8')
assert.equal(md.match(/alt="[^"]+"/g).length, 17)
for (const f of files) {
  const s = await readFile('profile/cards/' + f, 'utf8')
  assert.equal(XMLValidator.validate(s), true, f)
  assert.match(s, /data:font\/woff2;base64,/)
  assert.match(s, /prefers-reduced-motion:no-preference/)
  assert.doesNotMatch(
    s.replace(/base64,[^)]+/, ''),
    /<script|:hover|href=|NaN|undefined|url\(http/,
  )
  assert(md.includes('profile/cards/' + f))
}
assert.equal(
  breakdown({ a: 1, b: 1, c: 1 }).reduce((s, r) => s + r.pct, 0),
  100,
)
assert.deepEqual(streaks([1, 1, 0, 1].map((n) => ['', n])), {
  total: 3,
  longest: 2,
  current: 1,
  end: 1,
})
console.log('All 34 SVGs, README references and metric checks passed.')
const { record } = await import('./record.mjs')
for (const first of [0, 1, 6]) {
  const days = Array.from({ length: 367 }, (_, i) => ['', i % 3, i % 3])
  const art = record(days, first, true, 'ASUMIT', () => '')
  const cells = art.match(/<rect [^>]*transform="rotate\([\d.]+\)"/g)
  assert.equal(cells.length, days.length)
  assert.equal(new Set(cells).size, days.length)
}
assert.equal(md.match(/<a href="/g).length, md.includes('Latest commit · ') ? 10 : 9)
for (const theme of ['light', 'dark']) {
  const header = await readFile(
    'profile/cards/header-' + theme + '.svg',
    'utf8',
  )
  assert.match(header, /@keyframes rail/)
  assert.equal(header.match(/class="sparkle"/g)?.length, 4)
  assert.match(header, /animation:starlight/)
  if (cfg.photo.file === 'portrait.png' && cfg.photo.crop.join() === '0,0,88,88') {
    for (const side of ['lid', 'wink']) {
      for (const frame of ['half', 'closed']) {
        const rows = header.split('class="' + side + '-' + frame + '" opacity="0"').length - 1
        assert.equal(rows, 5)
      }
    }
    // The first three closures must affect both eyes. Only the last
    // closure should line up with the star, with one eye left open.
    const starts = name => [...header.split('@keyframes ' + name + '{')[1]
      .split('}}')[0].matchAll(/([0-9.]+)%\{opacity:1/g)].map(m => Number(m[1]))
    const normal = starts('lidClosed')
    const wink = starts('winkClosed')
    assert.equal(normal.length, 3)
    assert.equal(wink.length, 4)
    assert.deepEqual(normal, wink.slice(0, 3))
    assert(wink[3] > normal[2] && wink[3] < 83.5)
    assert.match(header, /class="wink-star" opacity="0"/)
    assert.match(header, /animation:winkFlash 16s/)
  }
  assert.equal(header.match(/class="current depth-/g)?.length, 3)
  assert.match(header, /animation:downstream/)
  assert.match(header, /class="moon"|class="sun"/)
  assert(header.includes(cfg.location) && md.includes(cfg.location))
  for (const key of Object.keys(cfg.links)) {
    const card = await readFile('profile/cards/' + key.toLowerCase() + '-' + theme + '.svg', 'utf8')
    assert.match(card, /animation:streak/)
  }
  const footer = await readFile('profile/cards/footer-' + theme + '.svg', 'utf8')
  assert.equal(footer.match(/class="block"/g)?.length, 30)
  assert.match(footer, /animation:confirm/)
  const vinyl = await readFile('profile/cards/streak-' + theme + '.svg', 'utf8')
  assert.match(vinyl, /class="vinyl"/)
  assert.equal(header.includes('Sample data'), false)
}

// Reference phase times in UTC, rounded to the minute (Swiss Ephemeris).
for (const [when, target] of [
  ['09T00:52', 0], ['17T05:43', 90], ['24T01:28', 180], ['30T18:59', 270],
]) {
  const phase = phaseAt(Date.parse('2026-12-' + when + 'Z'))
  assert(Math.abs((phase - target + 540) % 360 - 180) < .5)
}
assert.equal(eveningMoon(Date.parse('2026-12-15T18:29:59Z')).day, '2026-12-15')
assert.equal(eveningMoon(Date.parse('2026-12-15T18:30:00Z')).day, '2026-12-16')
let previous
for (let i = 0; i < 366; i++) {
  const moon = eveningMoon(Date.UTC(2026, 11, 1 + i))
  assert(moon.light >= 0 && moon.light <= 1)
  const shape = moonArt(moon, true).split('shape-rendering')[0].split('d="').at(-1)
  assert.notEqual(shape, previous)
  previous = shape
}
console.log('Wink, star, moon, currents, contacts and footer passed.')

const {sceneAt, scenery} = await import('./local.mjs')
const localAt = time => Date.parse(time + ':00+05:30')
for (const [clock, expected] of [['06:00','sunrise'],['12:00','day'],['17:15','sunset'],['22:00','night']]) {
  assert.equal(sceneAt(localAt('2026-12-15T'+clock)).stage,expected)
}
const weather = {time:'2026-12-15T14:00',temp:26.7,code:63}
const wet = sceneAt(localAt(weather.time),weather)
assert.equal(wet.reading,'27°C · Rain')
assert.match(scenery(wet).showers,/class="rain"/)
assert.equal(sceneAt(localAt('2026-12-15T16:00'),weather).reading,'')
for (const date of ['2027-05-30','2027-10-29','2027-03-22','2026-12-25']) {
  const scene = sceneAt(localAt(date+'T12:00'))
  assert(scene.event)
  assert(scenery(scene).lights.length > 0)
}
console.log('Daylight, weather fallback and calendar checks passed.')

const { metReading } = await import('./local.mjs')
const { river } = await import('./river.mjs')
const { skyDetails, fireflies, currentOnWires } = await import('./effects.mjs')
const { activity, semester, circuit, projectLine } = await import('./activity.mjs')
const { currentProject, documentedVersion, projectDetails } = await import('./latest.mjs')

const metHour = [{time:'2026-12-15T18:00:00Z',data:{
  instant:{details:{wind_speed:5,air_temperature:19}},
  next_1_hours:{summary:{symbol_code:'heavyrainandthunder_night'}},
}}]
const afterMidnight = localAt('2026-12-16T00:17')
const fallback = metReading(metHour,afterMidnight)
assert.equal(fallback.wind,18)
assert.equal(sceneAt(afterMidnight,fallback).reading,'19°C · Storm')
assert.throws(() => metReading(metHour,afterMidnight+3600000))
const city = (clock, code=0, wind=3, date='2026-12-15') => {
  const time = date+'T'+clock
  return sceneAt(localAt(time),{time,code,wind,temp:24,rise:date+'T06:00',set:date+'T17:15'})
}
const night = city('22:00')
assert.match(skyDetails(night),/class="satellite"/)
assert.match(skyDetails(night),/class="golden"/)
assert.match(skyDetails(night),/class="meteor"/)
assert.match(fireflies(night),/class="firefly"/)
assert.equal(fireflies(city('12:00')), '')
for (const clock of ['06:00','17:15']) assert.match(skyDetails(city(clock)), /class="flock"/)
assert.match(skyDetails(city('13:00',95)), /class="lightning"/)
assert.doesNotMatch(skyDetails(city('13:00',63)), /class="lightning"/)
assert.doesNotMatch(skyDetails(night), /class="burst"/)
for (const day of ['2027-10-29','2027-01-01'])
  assert.match(skyDetails(city('22:00',0,0,day)),/class="burst"/)
assert(city('17:15').lit < city('18:15').lit && city('18:15').lit < night.lit)
const drift = speed => Number(scenery(city('13:00',2,speed)).showers.match(/cloudDrift ([\d.]+)s/)[1])
assert(drift(20) < drift(1))
assert.equal(new Set(['03:00','09:00','15:00'].map(t=>city(t).train)).size,3)
for (const mode of [true,false]) {
  for (const s of [night,city('06:00'),city('12:00'),city('17:15'),city('18:15',95),
    city('22:00',0,0,'2027-10-29'),city('22:00',0,0,'2027-05-30')]) {
    const body = river(mode, '#234',()=>'',cfg.location,eveningMoon(afterMidnight),s,.75)
    assert.equal(XMLValidator.validate('<svg>'+body+'</svg>'),true)
    assert.doesNotMatch(body,/NaN|undefined/)
    for (const role of ['electric','passenger']) assert(body.includes('class="'+role+'"'))
    for (const word of ['SAMBALPUR','ASUMIT']) assert(body.includes('aria-label="'+word+'"'))
  }
}
assert.equal(semester('2027-01-03',cfg.semesterStarts),'EEE at VSSUT · Semester 1')
assert.equal(semester('2027-01-04',cfg.semesterStarts),'EEE at VSSUT · Semester 2')
assert.equal(semester('2026-08-17',cfg.semesterStarts),'')
const tick = counts => activity(counts.map((v,i)=>['2026-12-'+(10+i),v,v ? 2 : 0]))
const board = a => circuit(a,{txt:()=>'',blue:'#00f',bg:'#fff',q:['#000','#111','#222','#333','#444']}).body
for (const goal of [100,500,1000]) {
  const hit = tick([goal-1,0,2])
  assert.deepEqual(hit.crossed,[goal])
  assert.match(board(hit),/class="beacon"/)
  assert.deepEqual(tick([goal,0,2]).crossed,[])
}
assert.match(board(tick([0,1])), /class="ignite"/)
assert(tick([1,1,0,1,1,1]).best)
assert.doesNotMatch(board(tick([1,1,0])), /class="ignite"/)
assert.equal(currentOnWires(tick([5,0,0,0,0,0,0,0]).power),'')
assert(tick([2,2]).power < tick([15]).power)
assert.equal(documentedVersion('# App\n\n`v3.2` · Local-first'),'v3.2')
assert.equal(documentedVersion('compare `v4.0`'),undefined)
const details = await projectDetails('a',[{
  nameWithOwner:'a/test',stargazerCount:2,forkCount:1,latestRelease:{publishedAt:'2026-12-14',tagName:'v2.0'},
}],[{name:'test'}],new Map())
assert.equal(projectLine(details.test, {txt:()=>''}).alt,'2 stars · 1 fork · Release v2.0')
assert.equal(details.test.release,'v2.0')
const example = {username:'user',projects:[{name:'user'},{name:'app'}]}
const history = {user:{authored:'2026-12-15'},app:{authored:'2026-12-09'}}
assert.equal(currentProject(example,history,afterMidnight).name,'app')
assert.equal(currentProject(example,history,afterMidnight+31*86400000),undefined)
console.log('Weather, trains, Easter eggs, milestones, circuit and project tracking passed.')

const crossing = s => river(true, '#071328',()=>'',cfg.location,eveningMoon(afterMidnight),s,.75)
const evening = crossing(night)
assert.equal(evening.match(/class="lamp"/g)?.length,14)
assert.match(evening,/class="signal"/)
assert.match(evening,/class="boat"/)
assert.doesNotMatch(crossing(city('12:00')), /class="lamp"|class="signal"/)
assert.doesNotMatch(crossing(city('21:00',95)), /class="boat"/)
