import { readFile, writeFile, mkdir } from 'node:fs/promises'
import { createServer } from 'node:http'

async function html() {
  let body = await readFile('README.md', 'utf8')
  for (const mode of ['light', 'dark']) {
    const path = 'profile/cards/header-' + mode + '.svg'
    const data = await readFile(path)
    body = body.replace(path, 'data:image/svg+xml;base64,' + data.toString('base64'))
  }
  return `<!doctype html>
<html lang="en"><head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>A Sumit Ranjan · Selected work</title>
<style>
:root{color-scheme:light dark;--bg:#fff;--text:#1f2328;--link:#0969da;--line:#d1d9e0}
@media(prefers-color-scheme:dark){
  :root{--bg:#0d1117;--text:#f0f6fc;--link:#58a6ff;--line:#30363d}
}
body{margin:0 auto;padding:clamp(16px,4vw,42px) 16px;max-width:840px;
  background:var(--bg);color:var(--text);font:16px/1.55 system-ui,sans-serif}
img{display:block}p{margin:0 0 16px}h3{font-size:20px;margin:24px 0 16px}
a{color:var(--link);text-underline-offset:3px}
hr{border:none;border-top:1px solid var(--line);margin:24px 0 18px}
</style>
</head><body><main>${body}</main></body></html>`
}

if (process.argv.includes('--export')) {
  await mkdir('profile/data', { recursive: true })
  await writeFile('profile/data/preview.html', await html())
} else {
  const port = Number(process.env.PORT || 4173)
  createServer(async (req, res) => {
    try {
      const body = await html()
      res.writeHead(200, { 'Content-Type': 'text/html;charset=utf-8' })
      res.end(body)
    } catch (e) {
      console.error(e)
      res.writeHead(500)
      res.end('Run npm run render first.')
    }
  }).listen(port, '127.0.0.1', () => console.log('http://127.0.0.1:' + port))
}
