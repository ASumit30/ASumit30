// Query only owned public, non-fork repositories already returned for stats.
export async function latestCommit(login, repos, projects, request = fetch) {
  const byRepo = new Map()
  let best
  for (const repo of repos.sort((a,b)=>Date.parse(b.pushedAt)-Date.parse(a.pushedAt))) {
    const name = repo.nameWithOwner.split('/')[1]
    if (best && Date.parse(repo.pushedAt) < Date.parse(best.date) &&
        !projects.some(p => p.name === name)) continue
    const url = 'https://api.github.com/repos/'+repo.nameWithOwner+'/commits?author='+encodeURIComponent(login)+'&per_page=5'
    try {
      const res = await request(url,{headers:{Authorization:'Bearer '+process.env.GITHUB_TOKEN},
        signal:AbortSignal.timeout(10000)})
      if (!res.ok) continue
      for (const item of await res.json()) {
        const title = item.commit.message.split(/[\r\n]/)[0].replace(/[^ -~]/g,' ').replace(/\s+/g,' ').trim()
        const date = item.commit.committer.date
        if (!title || /^Refresh profile (cards|banner)$/i.test(title) ||
            !/^[a-f0-9]{40}$/.test(item.sha) || !Number.isFinite(Date.parse(date))) continue
        const entry = {repo:name,sha:item.sha,date,title}
        if (!byRepo.has(name) || Date.parse(date)>Date.parse(byRepo.get(name).date))
          byRepo.set(name, entry)
        if (!best || Date.parse(date)>Date.parse(best.date)) best = entry
      }
    } catch { console.warn('Latest commit unavailable for',repo.nameWithOwner) }
  }
  const history = [...byRepo.values()].sort((a,b) => Date.parse(b.date) - Date.parse(a.date))
  const updates = new Map(history.map(item => [item.repo,item.date]))
  return {latest:history[0],updates,history:history.slice(0,6)}
}

// Only explicitly opted-in projects use a documented version as a fallback.
// Never label a README version as a published GitHub release.
export function documentedVersion(text) {
  return text.slice(0, 1024).match(/^`(v\d+\.\d+(?:\.\d+)?)`(?:\s|$)/m)?.[1]
}

export async function projectDetails(login, repos, projects, updates) {
  const details = {}
  for (const {name, readmeVersion} of projects) {
    const repo = repos.find(r => r.nameWithOwner === login + '/' + name)
    if (!repo) continue
    const item = details[name] = {
      pushed:repo.pushedAt, authored:updates.get(name),
    }
    const rel = repo.latestRelease
    if (rel?.publishedAt && !rel.isDraft && !rel.isPrerelease) {
      item.release = rel.tagName.replace(/[^ -~]/g,'').trim()
    } else if (readmeVersion) {
      try {
        const res = await fetch('https://api.github.com/repos/'+repo.nameWithOwner+'/readme', {
          headers:{Authorization:'Bearer '+process.env.GITHUB_TOKEN, Accept:'application/vnd.github.raw+json'},
          signal:AbortSignal.timeout(8000),
        })
        if (res.ok) item.version = documentedVersion(await res.text())
      } catch { console.warn('Version unavailable for', name) }
    }
  }
  return details
}

export function currentProject(config, details, now) {
  const date = p => Date.parse(details?.[p.name]?.authored)
  return config.projects.filter(p => p.name !== config.username &&
    date(p) <= now && now - date(p) < 30*86400000)
    .sort((a,b) => date(b) - date(a))[0]
}
