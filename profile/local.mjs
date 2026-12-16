// City-level forecast only. No GitHub credentials are sent to the weather service.
async function openMeteo() {
  const url = 'https://api.open-meteo.com/v1/forecast?latitude=21.47&longitude=83.97&current=temperature_2m,weather_code,wind_speed_10m&wind_speed_unit=kmh&daily=sunrise,sunset&timezone=Asia%2FKolkata&forecast_days=1'
  const res = await fetch(url, {signal: AbortSignal.timeout(12000)})
  if (!res.ok) throw Error('Forecast HTTP ' + res.status)
  const {current, daily} = await res.json()
  return {source:'Open-Meteo', time:current.time, temp:current.temperature_2m, code:current.weather_code,
    wind:current.wind_speed_10m, rise:daily.sunrise[0], set:daily.sunset[0]}
}

// MET Norway hourly UTC forecasts are an independent fallback for shared
// runners hitting Open-Meteo's quota. Use the forecast for the current hour.
export function metReading(series, now) {
  const hour = series.find(({time}) => now >= Date.parse(time) && now - Date.parse(time) < 3600000)
  const reading = hour?.data?.instant?.details
  const symbol = hour?.data?.next_1_hours?.summary?.symbol_code
  if (!symbol || !Number.isFinite(reading?.air_temperature)) throw Error('No current MET forecast')
  const code = symbol.includes('thunder') ? 95 : /snow|sleet/.test(symbol) ? 71 :
    symbol.includes('showers') ? 80 : symbol.includes('lightrain') ? 51 :
    symbol.includes('rain') ? 61 : symbol.includes('fog') ? 45 : symbol.includes('cloudy') ? 3 : 0
  const time = new Date(Date.parse(hour.time)+330*60000).toISOString().slice(0,16)
  const wind = Number.isFinite(reading.wind_speed) ? reading.wind_speed*3.6 : null
  return {source:'MET Norway',time,temp:reading.air_temperature,code,wind}
}

export async function forecast() {
  try {
    const reading = await openMeteo()
    if (sceneAt(Date.now(), reading).reading) return reading
  } catch (error) {
    console.warn('Open-Meteo unavailable, trying MET Norway',error.message)
  }
  const res = await fetch('https://api.met.no/weatherapi/locationforecast/2.0/compact?lat=21.47&lon=83.97',{
    signal:AbortSignal.timeout(12000),
    headers:{'User-Agent':'ASumit30-Profile/1.0 https://github.com/ASumit30/ASumit30'},
  })
  if (!res.ok) throw Error('MET Norway HTTP ' + res.status)
  return metReading((await res.json()).properties.timeseries, Date.now())
}

const holidays = {
  '01-01':'Happy New Year', '01-26':'Republic Day', '04-01':'Utkal Divas',
  '05-30':'Happy birthday, Sumit!', '08-15':'Independence Day',
  '12-25':'Merry Christmas', '2026-11-08':'Happy Diwali',
  '2027-03-22':'Happy Holi', '2027-10-29':'Happy Diwali',
}

export function sceneAt(now, weather) {
  const local = new Date(+now + 330*60000)
  const day = local.toISOString().slice(0,10)
  const minutes = local.getUTCHours()*60 + local.getUTCMinutes()
  const month = local.getUTCMonth()+1
  const season = month <= 2 || month === 12 ? 'winter' : month <= 5 ? 'summer' :
    month <= 9 ? 'monsoon' : 'autumn'
  const age = now - Date.parse(weather?.time + ':00+05:30')
  const valid = age >= -900000 && age < 5400000 &&
    Number.isFinite(weather.temp) && Number.isInteger(weather.code)
  // Fallback solar declination and equation of time for Sambalpur.
  const n = (Date.parse(day)-Date.UTC(local.getUTCFullYear(),0,0))/86400000
  const rad = Math.PI/180
  const b = (n-81)*360/365*rad
  const dec = 23.44*rad*Math.sin(b)
  const lat = 21.47*rad
  const half = 4/rad*Math.acos((Math.sin(-.833*rad)-Math.sin(lat)*Math.sin(dec))/(Math.cos(lat)*Math.cos(dec)))
  const noon = 720 - 4*(83.97-82.5) - (9.87*Math.sin(2*b)-7.53*Math.cos(b)-1.5*Math.sin(b))
  const clock = (iso, fallback) => valid && iso?.startsWith(day) && /T\d\d:\d\d$/.test(iso)
    ? Number(iso.slice(11,13))*60+Number(iso.slice(14)) : fallback
  const rise = clock(weather?.rise,noon-half), set = clock(weather?.set,noon+half)
  const stage = Math.abs(minutes-rise)<=45 ? 'sunrise' : Math.abs(minutes-set)<=45 ? 'sunset' :
    minutes>rise && minutes<set ? 'day' : 'night'
  const c = weather?.code
  const sky = !valid ? '' : c>=95 ? 'Storm' : c>=80 ? 'Showers' : c>=71 ? 'Snow' :
    c>=61 ? 'Rain' : c>=51 ? 'Drizzle' : c>=45 ? 'Fog' : c>=2 ? 'Cloudy' : 'Clear'
  const event = holidays[day] || holidays[day.slice(5)] || ''
  const wind = valid && Number.isFinite(weather.wind) && weather.wind >= 0 ? weather.wind : null
  // Keep a stable set of windows and let more of them light up as dusk falls.
  const dusk = minutes >= noon ? minutes - set : rise - minutes
  const lit = Math.max(0, Math.min(1, (dusk + 15) / 105))
  const train = (Math.floor(Date.parse(day)/86400000) + Math.floor(minutes/360)) % 3
  const credit = valid && weather.source ? 'Weather adapted from ' +
    (weather.source === 'MET Norway' ? 'MET Norway' : 'Open-Meteo') +
    ', CC BY 4.0 https://creativecommons.org/licenses/by/4.0/' : ''
  return {day, stage, midnight: minutes < 60, season, event, sky, wind, lit, train, credit,
    reading: valid ? Math.round(weather.temp)+'°C · '+sky : ''}
}

// Work in the river's existing 320-column pixel coordinates.
export function scenery({stage, season, event, sky, wind, midnight}) {
  const night = stage === 'night'
  const rain = ['Storm','Showers','Rain','Drizzle'].includes(sky)
  const cloud = rain || sky === 'Cloudy'
  const fog = sky === 'Fog'
  const colors = midnight ? ['#12154c','#452c99','#bc91ff'] :
    night ? ['#0c2562','#345ac6','#69d4ff'] :
    sky === 'Storm' ? ['#1c396c','#4f7096','#9cc7e5'] :
    stage === 'sunrise' ? ['#5279ca','#f5a49a','#ffe39c'] :
    stage === 'sunset' ? ['#493e98','#f57972','#ffc767'] :
    ['#529bea','#73caff','#ddf7ff']
  const height = stage === 'day' ? 20 : 33
  const sun = `<g class="sun" opacity="${rain ? .16 : fog ? .43 : 1}" transform="translate(174 ${height})"><circle r="14" fill="#fff5c1" opacity=".25"/><circle r="10" fill="#fff6c5"/></g>`
  const clouds = Array.from({length:cloud ? 8 : 3},(_,i)=>
    `<path transform="translate(${(i*93+22)%300} ${24+(i*7)%14})" fill="${cloud?'#8daed9':'#ffffff'}" d="M0 0h6v-3h6v-2h8v2h4v3h7v2H0Z"/>`).join('')
  const mist = fog || season === 'winter'
    ? `<path fill="#c8edff" opacity="${fog ? .38 : .1}" d="M0 32h140v2H0zM106 40h214v3H106zM0 46h320v2H0z"/>` : ''
  const drops = rain ? Array.from({length:sky==='Drizzle'?40:100},(_,i)=>
    `M${(i*67)%329} ${(i*41)%92}l-1 3`).join('') : ''
  const showers = rain ? `<path class="rain" d="${drops}" stroke="#b6eaff" opacity=".52"/>` : ''
  const tricolor = ['Utkal Divas','Independence Day','Republic Day'].includes(event)
  const palette = tricolor ? ['#ff9933','#ffffff','#36d690'] :
    event === 'Merry Christmas' ? ['#fd626b','#fff','#53f6ba'] :
    event === 'Happy Diwali' ? ['#ffbd54','#fff6a5','#ff9055'] :
    ['#ffd05a','#ff8bca','#6efaff','#fff']
  const confetti = event && !tricolor && event !== 'Happy Diwali' && !(night && event === 'Happy New Year')
  const accents = {winter:'#c3f6ff',summer:'#ffdf78',monsoon:'#56f3cd',autumn:'#ffae65'}
  const lights = Array.from({length:event?36:12},(_,i)=>{
    const color = event ? palette[i%palette.length] : accents[season]
    const x = event ? 3+9*i : 5+24*i
    const y = confetti ? 15+(i*13)%20 : 36
    return `<rect x="${x}" y="${y}" width="${event?2:1}" height="${confetti?3:1}" fill="${color}" class="${confetti?'party':'glint'}" style="animation-delay:-${i*.73}s"/>`
  }).join('')
  const details = Array.from({length:9}, (_,i) => {
    const x = 9 + 36*i, y = 20 + (i*17)%10
    if (season === 'winter') return ''
    const path = season === 'summer' ? 'M0 0h1v1H0z' :
      season === 'monsoon' ? 'M0 0h2v1H0ZM2 -1h2v1H2Z' : 'M0 0h2v1H0ZM1 1h2v1H1Z'
    return `<g transform="translate(${x} ${y})"><path class="season" style="animation-delay:-${i*.83}s" d="${path}" fill="${accents[season]}"/></g>`
  }).join('')
  const drift = Number.isFinite(wind) ? Math.max(3, 26/(1 + wind/6)).toFixed(1) : 10
  const effects = `<style>
    @keyframes driftLeaf{0%,100%{opacity:0}30%,60%{opacity:.85}100%{transform:translate(14px,9px)}}
    @keyframes rainFall{from{transform:translate(4px,-11px)}to{transform:translate(-4px,11px)}}
    @keyframes cloudDrift{to{transform:translateX(14px)}}
    @keyframes celebrate{0%,100%{opacity:0}15%,75%{opacity:1}100%{transform:translate(4px,13px) rotate(180deg)}}
    @media(prefers-reduced-motion:no-preference){
      .season{animation:driftLeaf 7s linear infinite}
      .rain{animation:rainFall .85s linear infinite}
      .clouds{animation:cloudDrift ${drift}s ease-in-out infinite alternate}
      .party{transform-box:fill-box;transform-origin:center;animation:celebrate 3.8s linear infinite}
    }</style>`
  return {night,colors,sun,lights:lights+details,showers:effects+`<g clip-path="url(#rainArea)">${showers}</g>`,
    cloudLayer:(cloud || !night ? `<g class="clouds" opacity="${cloud ? .62 : .32}">${clouds}</g>` : '')+mist}
}
