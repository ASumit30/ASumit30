// Two nested puzzles. Keep all choices native to GitHub's Markdown renderer.
const digits = n => n.toString(2).padStart(4, '0')
const reverse = n => parseInt([...digits(n)].reverse().join(''), 2)
const distinct = Array.from({length: 14}, (_, i) => i + 1)
  .filter(n => n !== reverse(n))
const masks = [3, 5, 6, 9, 10, 12]

export function route(date) {
  const day = Math.floor(Date.parse(date + 'T00:00:00Z') / 86400000)
  const train = distinct[day % distinct.length]
  const key = masks[(Math.floor(day / distinct.length) + day) % masks.length]
  const echo = reverse(train)
  const final = echo ^ key
  function round(value, mask, answer, traps, index) {
    const options = traps.map(([n, hint]) => ({code: digits(n), hint}))
    options.splice(index, 0, {code: digits(answer)})
    return {value: digits(value), mask: digits(mask), options}
  }
  const one = key & -key
  return [
    round(train, 0, echo, [
      [train, 'That’s the original order. Start with the light on the right.'],
      [echo ^ 2, 'Check the second light from the left. It goes second from the right.'],
    ], day % 3),
    round(echo, key, final, [
      [echo ^ one, 'One switch is still waiting. Flip both marked lights.'],
      [echo ^ (15 ^ key), 'Those were the unmarked lights. Flip only the two marked with 1.'],
    ], (Math.floor(day / 3) + day) % 3),
  ]
}

export function reveal(label, body) {
  return '<details>\n<summary>' + label + '</summary>\n\n' + body + '\n\n</details>'
}

export function game(rounds, row, date, reward) {
  const boarding = '<p><strong>All aboard!</strong> Both signals are clear. Here’s your ticket for ' +
    date + '.</p>\n\n' + row('ticket') + '\n\n' + reward
  function stage(i) {
    const rule = i
      ? '<strong>02 / Switchboard.</strong> Flip each bit with a 1 below it. Leave the others alone.'
      : '<strong>01 / River mirror.</strong> Read the four lights from right to left. Which code do you get?'
    const options = rounds[i].options.map(({code, hint}, j) =>
      reveal('<strong>' + (i ? 'Switch ' : 'Gate ') + 'ABC'[j] + '</strong> &nbsp; <code>' + code + '</code>',
        hint ? '<p>' + hint + ' Try again.</p>' : i ? boarding : stage(1)))
    return [row('signal-' + (i + 1)), '<p>' + rule + '</p>', ...options].join('\n\n')
  }
  return reveal('<strong>Play Midnight Express</strong> · Two puzzles, a new ticket every day', stage(0))
}

// Four lights in an instrument panel. Digits carry the same information as colour.
export async function drawExpress({rounds, date, txt, box, save, ink, muted, blue, q, bg, dark, anim}) {
  const amber = dark ? '#ffd287' : '#984908'
  const lamps = (bits, y, switches) => [...bits].map((v, i) => {
    const x = 406 + 147 * i
    const color = switches ? amber : blue
    return box(x, y, 126, 96, q[0], 10) +
      box(x + 10, y + 10, 106, 76, bg, 5, 'stroke="' + (v === '1' ? color : q[1]) + '" stroke-width="3"') +
      txt(x + 51, y + 68, v, 58, v === '1' ? color : muted, 'middle') +
      box(x + 89, y + 41, 14, 14, v === '1' ? color : q[1], 2)
  }).join('')
  for (const [i, r] of rounds.entries()) {
    const h = i ? 268 : 184
    const y = i ? 30 : 44
    const rails = [0, 1, 2].map(j =>
      box(45, h - 58 + 10 * j, 249 - 38 * j, 5, q[j + 1], 1)).join('')
    await save('signal-' + (i + 1), 1080, h,
      txt(44, 58, 'SBP   /   0' + (i + 1), 29, blue) +
      txt(44, 106, i ? 'Switchboard' : 'River mirror', 36, ink) +
      rails + lamps(r.value, y, false) +
      (i ? txt(44, 160, 'Flip on 1', 30, amber) + lamps(r.mask, 142, true) : ''),
      i ? 'Input ' + r.value + '. Switch mask ' + r.mask + '.' : 'Four lights, left to right: ' + r.value)
  }
  const bars = Array.from({length: 40}, (_, i) =>
    box(796 + i * 6, 179, 1 + (i * 7 + date.charCodeAt(i % date.length)) % 5, 44, ink, 0)).join('')
  const sparks = Array.from({length: 15}, (_, i) =>
    box(432 + 19 * i, 53 - (i % 5) * 4, 9, 10 + (i % 5) * 8, q[2 + i % 3], 1, anim(i * 130, 'beat'))).join('')
  await save('ticket', 1080, 264,
    box(20, 20, 12, 224, blue, 4) + sparks +
    txt(62, 66, 'MIDNIGHT EXPRESS', 30, blue) +
    txt(62, 146, 'SAMBALPUR', 57, ink) +
    '<path d="M400 128H500M477 104L501 128L477 152" stroke="' + blue + '" stroke-width="7" fill="none"/>' +
    txt(530, 146, 'BURLA', 57, ink) +
    txt(62, 215, date + '   /   NIGHT PASS', 29, muted) +
    '<path d="M758 4V260" stroke="' + q[2] + '" stroke-dasharray="7 8" stroke-width="3"/>' +
    txt(914, 70, 'SEAT', 28, muted, 'middle') + txt(914, 144, '30 A', 64, amber, 'middle') + bars,
    'Midnight Express · Sambalpur to Burla · Night pass for ' + date + ' · Seat 30 A')
}
