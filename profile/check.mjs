import { readdir, readFile } from 'node:fs/promises'
import assert from 'node:assert/strict'
import { XMLValidator } from 'fast-xml-parser'
import sharp from 'sharp'
import { breakdown, streaks } from './metrics.mjs'
import { phaseAt, eveningMoon, moonArt } from './moon.mjs'
import cfg from './config.json' with { type: 'json' }
const files = await readdir('profile/cards')
const cardCount = 13 + cfg.projects.length
assert.equal(files.length, cardCount * 2)
const md = await readFile('README.md', 'utf8')
assert.equal(md.match(/alt="[^"]+"/g).length, cardCount)
for (const f of files) {
  const s = await readFile('profile/cards/' + f, 'utf8')
  assert.equal(XMLValidator.validate(s), true, f)
  assert.doesNotMatch(s, /[ \t]+$/m, f)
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
console.log('All '+files.length+' SVGs, README references and metric checks passed.')
const { record } = await import('./record.mjs')
for (const first of [0, 1, 6]) {
  const days = Array.from({ length: 367 }, (_, i) => ['', i % 3, i % 3])
  const art = record(days, first, true, 'ASUMIT', () => '')
  const cells = art.match(/<rect [^>]*transform="rotate\([\d.]+\)"/g)
  assert.equal(cells.length, days.length)
  assert.equal(new Set(cells).size, days.length)
}
assert.equal(md.match(/<a href="/g).length, cfg.projects.length + 5 + Number(md.includes('Latest commit · ')))
for (const [i, project] of cfg.projects.entries()) {
  assert(md.includes('<a href="' + project.link + '"><picture><source media="(prefers-color-scheme: dark)" srcset="profile/cards/project-' + (i+1) + '-' + project.art + '-dark.svg">'))
}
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
  assert.match(header,/class="boat"/)
  assert.match(header,/class="station"/)
  assert.match(header,/class="house"/)
  assert.match(vinyl,/Constellation/)
  assert.doesNotMatch(vinyl,/Yearly milestones|contributions reached/)
  const log = await readFile('profile/cards/about-'+theme+'.svg','utf8')
  assert.match(log,/Latest commit per repository/)
  assert.doesNotMatch(log,/Personal milestones|HEAD -&gt; main/)
  const stats = await readFile('profile/cards/stats-'+theme+'.svg','utf8')
  assert.doesNotMatch(stats,/>Stars<|current stars/i)
  for (let i=1;i<=cfg.projects.length;i++) {
    const project = await readFile('profile/cards/project-'+i+'-'+cfg.projects[i-1].art+'-'+theme+'.svg','utf8')
    assert.doesNotMatch(project,/\d+ (stars?|forks?)\b/i)
  }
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
const { currentProject, documentedVersion, projectDetails, latestCommit } = await import('./latest.mjs')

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
for (const clock of ['06:00','12:00','17:15']) assert.match(skyDetails(city(clock)), /class="flock"/)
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
assert.match(board(tick([0,1])), /class="ignite"/)
assert(tick([1,1,0,1,1,1]).best)
assert.doesNotMatch(board(tick([1,1,0])), /class="ignite"/)
assert.equal(currentOnWires(tick([5,0,0,0,0,0,0,0]).power),'')
assert(tick([2,2]).power < tick([15]).power)
assert.equal(documentedVersion('# App\n\n`v3.2` · Local-first'),'v3.2')
assert.equal(documentedVersion('compare `v4.0`'),undefined)
const details = await projectDetails('a',[{
  nameWithOwner:'a/test',latestRelease:{publishedAt:'2026-12-14',tagName:'v2.0'},
}],[{name:'test'}],new Map())
assert.equal(projectLine(details.test, {txt:()=>''}).alt,'Release v2.0')
assert.equal(details.test.release,'v2.0')
const example = {username:'user',projects:[{name:'user'},{name:'app'}]}
const history = {user:{authored:'2026-12-15'},app:{authored:'2026-12-09'}}
assert.equal(currentProject(example,history,afterMidnight).name,'app')
assert.equal(currentProject(example,history,afterMidnight+31*86400000),undefined)
console.log('Weather, trains, Easter eggs, circuit and project tracking passed.')

const crossing = s => river(true, '#071328',()=>'',cfg.location,eveningMoon(afterMidnight),s,.75)
const evening = crossing(night)
assert.equal(evening.match(/class="lamp"/g)?.length,14)
assert.match(evening,/class="signal"/)
assert.match(evening,/class="boat"/)
assert.doesNotMatch(crossing(city('12:00')), /class="lamp"|class="signal"/)
assert.match(crossing(city('21:00',95)), /class="moored"/)
assert.match(evening,/class="boat-drift"/)
assert.match(evening,/animation:chimney/)
assert.match(evening,/animation:lightsOn/)
assert.equal(evening.match(/class="house"/g)?.length,2)
assert.equal(skyDetails(city('12:00')).match(/class="wing"/g)?.length,5)
assert.doesNotMatch(skyDetails(city('12:00',95)),/class="flock"/)
for (const [time, expected] of [['23:59',false],['00:00',true],['00:59',true],['01:00',false]]) {
  const frame = city(time)
  assert.equal(frame.midnight,expected)
  assert.equal(crossing(frame).includes('class="midnight"'),expected)
}
const {riverbank} = await import('./bank.mjs')
const seasons = ['01','04','07','10'].map(m=>city('15:00',0,6,'2027-'+m+'-15'))
assert.equal(new Set(seasons.map(s=>s.season)).size,4)
assert.equal(new Set(seasons.map(s=>riverbank(s).replace(/data-season="[^"]+"/,''))).size,4)
const {constellation} = await import('./constellation.mjs')
for (const n of [0,1,4,13,125]) {
  const repos = Array.from({length:n},(_,i)=>({name:'r'+i,pushedAt:'2026-12-01'}))
  const sky = constellation(repos,'#fff','#000')
  assert.equal(sky.match(/class="repo-star"/g)?.length??0,n)
  assert.equal(sky, constellation(repos.reverse(),'#fff','#000'))
  assert.doesNotMatch(sky,/undefined|NaN/)
  assert.equal((board(activity([['2026-12-12',1,1]],repos)).match(/class="repo-star"/g)??[]).length,n)
}
// Verify both generated base portraits use the source tones, never streak-based retouching.
const [left, top, width, height] = cfg.photo.crop
const portraitPixels = await sharp('profile/' + cfg.photo.file)
  .extract({ left, top, width, height }).resize(88, 88).ensureAlpha().raw().toBuffer()
const portraitTones = ['#031432','#072761','#0f47ae','#1464e5','#258cf9','#67beff','#b1e6ff','#f2fcff']
for (const theme of ['light', 'dark']) {
  const header = await readFile('profile/cards/header-' + theme + '.svg', 'utf8')
  assert.match(header, /data-expression="rest"/)
  const rows = new Map([...header.matchAll(/<g transform="translate\(814 (-?\d+)\)"><g opacity="[^"]+"><g class="a scan" style="[^"]+">((?:<path fill="#[0-9a-f]+" d="[^"]+"\/>)+)/g)]
    .map(m => [(Number(m[1]) + 5) / 5, m[2]]))
  for (let y = 0; y < 88; y++) {
    const paths = portraitTones.map(() => '')
    for (let x = 0; x < 88; x++) {
      const i = 4 * (y * 88 + x)
      const edge = Math.min(x, 87 - x)
      if (portraitPixels[i + 3] < 120 || (edge < 9 && (x * 43 + y * 17) % 11 > edge + 1)) continue
      const level = Math.max(0, Math.min(7, Math.floor((portraitPixels[i] - 11) / 30)))
      paths[level] += 'M' + x * 5 + ' 0h4.85v4.85h-4.85Z'
    }
    const expected = paths.map((d, i) => d ? '<path fill="' + portraitTones[i] + '" d="' + d + '"/>' : '').join('')
    assert.equal(rows.get(y) || '', expected, theme + ' portrait row ' + y)
  }
}
console.log('Responsive river scene, midnight boundaries, original portrait tones and constellations passed.')


const commit = (message, day, digit) => ({
  sha:digit.repeat(40),
  commit:{message,committer:{date:'2026-12-'+day+'T08:00:00Z'}},
})
const projects = [{name:'log'},{name:'app'}]
const sources = projects.map(({name})=>({nameWithOwner:'a/'+name,pushedAt:'2026-12-16'}))
const commits = await latestCommit('a',sources,projects,async url => ({
  ok:true, json:async ()=>url.includes('/log/') ?
    [commit('Refresh profile cards',16,'a'),commit('Adjust the header',12,'b')] :
    [commit('Older title',11,'c'),commit('Ship the site\nDetails',15,'d')],
}))
assert.equal(commits.latest.title,'Ship the site')
assert.deepEqual(commits.history.map(({repo,sha})=>[repo,sha[0]]),[['app','d'],['log','b']])
assert.equal(commits.updates.get('log'),'2026-12-12T08:00:00Z')
console.log('GitHub history uses real commit IDs and excludes auto-refresh commits.')
