import { readFile } from 'node:fs/promises'

export async function metrics(login) {
  try {
    const data = JSON.parse(await readFile('profile/data/github.json', 'utf8'))
    if (data.login === login) return data
  } catch (error) {
    if (error.code !== 'ENOENT') throw error
  }
  // Reproducible illustrative fixture. Never saved as GitHub data.
  let seed = 39
  const days = Array.from({ length: 365 }, (_, i) => {
    seed = (seed * 16807) % 2147483647
    const n = i >= 359 ? 2 : Math.max(0, (seed % 12) - 4)
    return [
      new Date(Date.UTC(2026, 0, 1 + i)).toISOString().slice(0, 10),
      n,
      Math.ceil(n / 2),
    ]
  })
  return {
    sample: true,
    days,
    commits: 624,
    prs: 38,
    issues: 12,
    skyRepos: Array.from({length:16},(_,i) => ({name:'sample-'+i})),
    repos: 16,
    followers: 32,
    languages: { JavaScript: 39, Python: 25, Dart: 19, HTML: 11, CSS: 6 },
  }
}

export function streaks(days) {
  let current = 0,
    longest = 0,
    end = -1,
    total = 0
  days.forEach(([, count], i) => {
    total += count
    current = count ? current + 1 : 0
    if (current > longest) {
      longest = current
      end = i
    }
  })
  return { total, current, longest, end }
}

// Largest remainders keep the legend and all 100 cells in agreement.
export function breakdown(languages) {
  let pairs = Object.entries(languages)
    .filter(([, n]) => n > 0)
    .sort((a, b) => b[1] - a[1])
  if (pairs.length > 5)
    pairs = [
      ...pairs.slice(0, 4),
      ['Other', pairs.slice(4).reduce((s, p) => s + p[1], 0)],
    ]
  const total = pairs.reduce((sum, p) => sum + p[1], 0)
  const rows = pairs.map(([name, n]) => ({
    name,
    pct: Math.floor((100 * n) / total),
    rem: (100 * n) % total,
  }))
  const extra = 100 - rows.reduce((sum, r) => sum + r.pct, 0)
  for (const r of [...rows].sort((a, b) => b.rem - a.rem).slice(0, extra))
    r.pct++
  return rows
}
