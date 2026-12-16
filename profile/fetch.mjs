import { forecast } from './local.mjs'
import { latestCommit, projectDetails } from './latest.mjs'
import { mkdir, writeFile } from 'node:fs/promises'
import config from './config.json' with { type: 'json' }

const token = process.env.GITHUB_TOKEN
if (!token) {
  console.log(
    'No GITHUB_TOKEN. Skipping fetch. Render uses cached or labeled sample data.',
  )
  process.exit(0)
}
async function query(query, variables) {
  const res = await fetch('https://api.github.com/graphql', {
    method: 'POST',
    headers: {
      Authorization: 'Bearer ' + token,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ query, variables }),
    signal: AbortSignal.timeout(45000),
  })
  if (!res.ok) throw Error('GitHub HTTP ' + res.status)
  const { data, errors } = await res.json()
  if (errors?.length) throw Error(errors.map((e) => e.message).join(', '))
  return data
}
const login = config.username
const { user } = await query(
  `query($login:String!){
 user(login:$login){followers{totalCount}
 contributionsCollection{
 totalCommitContributions totalPullRequestContributions totalIssueContributions
 contributionCalendar{weeks{contributionDays{date contributionCount contributionLevel}}}
 }}}`,
  { login },
)
const c = user.contributionsCollection
const levels = [
  'NONE',
  'FIRST_QUARTILE',
  'SECOND_QUARTILE',
  'THIRD_QUARTILE',
  'FOURTH_QUARTILE',
]
const result = {
  login,
  followers: user.followers.totalCount,
  commits: c.totalCommitContributions,
  prs: c.totalPullRequestContributions,
  issues: c.totalIssueContributions,
  skyRepos: [],
  repos: 0,
  languages: {},
  days: c.contributionCalendar.weeks.flatMap((w) =>
    w.contributionDays.map((d) => [
      d.date,
      d.contributionCount,
      levels.indexOf(d.contributionLevel),
    ]),
  ),
}
const publicRepos = []
let after = null
do {
  const {
    user: { repositories: r },
  } = await query(
    `query($login:String!,$after:String){
    user(login:$login){repositories(first:50,after:$after,privacy:PUBLIC,ownerAffiliations:[OWNER]){
      pageInfo{hasNextPage endCursor}
      nodes{id nameWithOwner pushedAt isFork
        latestRelease { tagName publishedAt isDraft isPrerelease }
        languages(first:100){pageInfo{hasNextPage endCursor} edges{size node{name}}}}
    }}}`,
    { login, after },
  )
  for (const repo of r.nodes) {
    result.repos++
    result.skyRepos.push({name:repo.nameWithOwner.split('/')[1], pushedAt:repo.pushedAt})
    if (repo.isFork) continue
    publicRepos.push(repo)
    let page = repo.languages
    while (page) {
      for (const {
        size,
        node: { name },
      } of page.edges)
        result.languages[name] = (result.languages[name] ?? 0) + size
      if (!page.pageInfo.hasNextPage) break
      const { node } = await query(
        `query($id:ID!,$cursor:String!){node(id:$id){... on Repository{
        languages(first:100,after:$cursor){pageInfo{hasNextPage endCursor} edges{size node{name}}}}}}`,
        { id: repo.id, cursor: page.pageInfo.endCursor },
      )
      page = node.languages
    }
  }
  after = r.pageInfo.hasNextPage ? r.pageInfo.endCursor : null
} while (after)
const activity = await latestCommit(login, publicRepos, config.projects)
result.latest = activity.latest
result.history = activity.history
result.projects = await projectDetails(login, publicRepos, config.projects, activity.updates)
result.weather = await forecast().catch(e => { console.warn("Weather unavailable",e.message) })
await mkdir('profile/data', { recursive: true })
await writeFile(
  'profile/data/github.json',
  JSON.stringify(result, null, 2) + '\n',
)
