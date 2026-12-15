// Fold active dates onto a two-bar grid. Weekday chooses pitch, count sets velocity.
// The rhythm section is original accompaniment. No audio files or samples are used.
export function score(days) {
  const steps = Array.from({length: 16}, () => Array(7).fill(0))
  for (const [date, count] of days) {
    if (!count) continue
    const d = new Date(date + 'T00:00:00Z')
    const step = Math.floor(d.getTime() / 86400000) % steps.length
    steps[step][d.getUTCDay()] += count
  }
  return steps
}

export function loop(steps) {
  const rate = 16000
  const size = rate / 4 // 120 BPM, one eighth per step
  const samples = new Float64Array(16 * size)
  const tau = 2 * Math.PI
  const sin = Math.sin
  const exp = Math.exp
  const scale = [62, 65, 67, 69, 72, 74, 77] // D minor pentatonic
  const hz = note => 440 * 2 ** ((note - 69) / 12)
  let seed = 30
  const noise = () => ((seed = seed * 16807 % 2147483647) / 1073741824) - 1
  function voice(step, length, sound) {
    for (let i = 0; i < rate * length; i++) {
      const t = i / rate
      const fade = Math.min(1, i / 36, (length - t) * 80)
      samples[(step * size + i) % samples.length] += sound(t) * fade
    }
  }
  const density = steps.flat().filter(Boolean).length / steps.length
  const trim = 1 / Math.sqrt(Math.max(1, density))
  steps.forEach((notes, s) => {
    if (s % 4 === 0 || s === 7 || s === 13)
      voice(s, .32, t => .55 * exp(-13*t) * sin(tau * (53*t + 2 * (1 - exp(-44*t)))))
    if (s % 4 === 2)
      voice(s, .19, t => (.24 * noise() + .14 * sin(tau*189*t)) * exp(-21*t))
    if (s % 2)
      voice(s, .09, t => .12 * exp(-46*t) * noise())
    if (s % 2 === 0) {
      const f = tau * hz([38, 45, 41, 48, 34, 41, 36, 43][s/2])
      voice(s, .47, t => .31 * exp(-5*t) * (sin(f*t) + .18 * sin(2*f*t)))
    }
    notes.forEach((count, weekday) => {
      if (!count) return
      const f = tau * hz(scale[weekday])
      const volume = trim * Math.min(.46, .18 + .07 * Math.log1p(count))
      for (const [offset, gain] of [[0, 1], [3, .26], [6, .09]]) {
        voice(s + offset, 1.2, t => volume * gain * exp(-4.7*t) *
          (sin(f*t) + .35*sin(f*2.002*t) + .2*exp(-7*t)*sin(f*4*t)))
      }
    })
  })
  // Mono PCM keeps the downloadable loop small enough for daily profile updates.
  const wav = new Uint8Array(44 + samples.length)
  const view = new DataView(wav.buffer)
  const write = (text, offset) => wav.set(new TextEncoder().encode(text), offset)
  write('RIFF', 0)
  view.setUint32(4, wav.length - 8, true)
  write('WAVEfmt ', 8)
  view.setUint32(16, 16, true)
  view.setUint16(20, 1, true)
  view.setUint16(22, 1, true)
  view.setUint32(24, rate, true)
  view.setUint32(28, rate, true)
  view.setUint16(32, 1, true)
  view.setUint16(34, 8, true)
  write('data', 36)
  view.setUint32(40, samples.length, true)
  samples.forEach((n, i) => { wav[44+i] = Math.round(128 + 124 * Math.tanh(n * 1.2)) })
  return wav
}

export async function drawScore({steps, txt, box, save, q, ink, blue, muted, anim, label}) {
  const names = ['Sun','Mon','Tue','Wed','Thu','Fri','Sat']
  const notes = ['D4','F4','G4','A4','C5','D5','F5']
  const max = Math.max(1, ...steps.flat())
  const rows = names.map((name, d) => {
    const y = 95 + (6 - d) * 39
    return txt(33, y + 24, name, 23, muted) +
      steps.map((step, i) => {
        const level = step[d] ? 1 + Math.ceil(3 * Math.sqrt(step[d] / max)) : 0
        const x = 108 + i * 55 + Math.floor(i / 4) * 11
        return box(x, y, 49, 32, q[level], 4) +
          (level ? box(x + 5, y + 5, 39, 4, ink, 1, anim(100*i, 'pulse')) : '')
      }).join('') + txt(1052, y + 24, notes[d], 22, muted, 'end')
  }).join('')
  const bars = Array.from({length: 4}, (_, i) => txt(108 + 231*i, 398, '0' + (i+1), 20, muted)).join('')
  const marker = '<style>@keyframes playhead{to{transform:translateX(924px)}}' +
    '@media(prefers-reduced-motion:no-preference){.head{animation:playhead 4s steps(16) infinite}}</style>' +
    '<g class="head">' + box(107, 81, 48, 6, blue, 2) + '</g>'
  const counts = names.map((name, i) =>
    name + ' ' + notes[i] + ' × ' + steps.reduce((n, s) => n + s[i], 0)).join(', ')
  await save('score', 1080, 425,
    txt(32, 52, 'Side B  /  Mahanadi', 32, ink) +
    txt(1046, 50, 'D minor   ·   120 BPM', 23, blue, 'end') +
    rows + bars + marker + '<metadata id="steps">' + JSON.stringify(steps) + '</metadata>',
    label + 'Side B · Mahanadi. Contributions by weekday and note: ' + counts)
}
