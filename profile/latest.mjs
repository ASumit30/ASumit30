// Query only owned public, non-fork repositories already returned for stats.
export async function latestCommit(login, repos) {
  let best
  for (const repo of repos.sort((a,b)=>Date.parse(b.pushedAt)-Date.parse(a.pushedAt))) {
    if (best && Date.parse(repo.pushedAt) < Date.parse(best.date)) continue
    const url = 'https://api.github.com/repos/'+repo.nameWithOwner+'/commits?author='+encodeURIComponent(login)+'&per_page=5'
    try {
      const res = await fetch(url,{headers:{Authorization:'Bearer '+process.env.GITHUB_TOKEN},
        signal:AbortSignal.timeout(10000)})
      if (!res.ok) continue
      for (const item of await res.json()) {
        const title = item.commit.message.split(/[\r\n]/)[0].replace(/[^ -~]/g,' ').replace(/\s+/g,' ').trim()
        const date = item.commit.committer.date
        if (!title || /^Refresh profile (cards|banner)$/i.test(title) ||
            !/^[a-f0-9]{40}$/.test(item.sha) || !Number.isFinite(Date.parse(date))) continue
        if (!best || Date.parse(date)>Date.parse(best.date)) {
          best = {repo:repo.nameWithOwner.split('/')[1],sha:item.sha,date,title}
        }
      }
    } catch { console.warn('Latest commit unavailable for',repo.nameWithOwner) }
  }
  return best
}
