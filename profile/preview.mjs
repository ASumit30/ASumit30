import { readFile, writeFile, mkdir } from 'node:fs/promises'
import { createServer } from 'node:http'
async function html() {
  const md = await readFile('README.md', 'utf8')
  let out = `<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>GitHub profile · Light and dark</title>
 <style>*{box-sizing:border-box}body{margin:0;font:16px monospace;background:#0d1117}nav{display:flex;gap:26px;justify-content:center;padding:18px;background:#191f26;color:white;}a{color:inherit}section{padding:26px 12px;scroll-margin-top:55px}#light{background:white}#dark{color:white}main{max-width:896px;margin:auto}p{display:flex;align-items:center;justify-content:space-between;margin:0 0 12px}img{display:block;width:100%}h2{font-size:16px;margin:0 0 18px}</style>
 <nav><a href="#light">Light</a><a href="#dark">Dark</a></nav>`
  for (const mode of ['light', 'dark']) {
    let page = md
    for (const [match, link, id, w, alt] of md.matchAll(
      /(?:<a href="([^"]+)">)?<picture>.*?<img src="profile\/cards\/([\w-]+)-light.svg" width="(\d+)%" alt="([^"]*)"><\/picture>(?:<\/a>)?/g,
    )) {
      const b = await readFile('profile/cards/' + id + '-' + mode + '.svg')
      const still = Buffer.from(
        b
          .toString()
          .replace('</style>', '.a,.orbit,.sync{animation:none!important}</style>'),
      ).toString('base64')
      const tag = link ? 'a' : 'span'
      page = page.replace(
        match,
        () =>
          `<${tag} style="width:${w}%"${link ? ' href="' + link + '"' : ''}><picture><source media="(prefers-reduced-motion: reduce)" srcset="data:image/svg+xml;base64,${still}"><img alt="${alt}" src="data:image/svg+xml;base64,${b.toString('base64')}"></picture></${tag}>`,
      )
    }
    out +=
      '<section id="' +
      mode +
      '"><main><h2>' +
      mode.toUpperCase() +
      ' / README</h2>' +
      page +
      '</main></section>'
  }
  return out + '</html>'
}
if (process.argv.includes('--export')) {
  await mkdir('profile/data', { recursive: true })
  await writeFile('profile/data/preview.html', await html())
} else {
  const port = Number(process.env.PORT || 4173)
  createServer(async (req, res) => {
    try {
      res.writeHead(200, { 'Content-Type': 'text/html;charset=utf-8' })
      res.end(await html())
    } catch (e) {
      res.end('Run npm run render first.')
    }
  }).listen(port, '127.0.0.1', () => console.log('http://127.0.0.1:' + port))
}
