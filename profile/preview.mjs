import { readFile, writeFile, mkdir } from 'node:fs/promises'
import { createServer } from 'node:http'
import { loop } from './loop.mjs'

// Export the exact cards and music grid from the last render, even without a token.
async function html() {
  let md = await readFile('README.md', 'utf8')
  const template = await readFile('profile/preview.html', 'utf8')
  const assets = {}
  let steps
  for (const [match, link, id, width, alt] of md.matchAll(
    /(?:<a href="([^"]+)">)?<picture>.*?<img src="profile\/cards\/([\w-]+)-light.svg" width="(\d+)%" alt="([^"]*)"><\/picture>(?:<\/a>)?/g,
  )) {
    for (const mode of ['light', 'dark']) {
      const b = await readFile('profile/cards/' + id + '-' + mode + '.svg')
      if (id === 'score') steps = JSON.parse(b.toString().match(/<metadata id="steps">([^<]+)/)[1])
      assets[id + mode] = b.toString('base64')
    }
    const image = `<img alt="${alt}" data-card="${id}">`
    const style = `style="width:${width}%"`
    const tag = link ? `<a ${style} href="${link}">${image}</a>` : `<span ${style}>${image}</span>`
    md = md.replace(match, () => tag)
  }
  const wav = await readFile('profile/cards/mahanadi.wav')
  if (!wav.equals(loop(steps))) throw Error('Render the cards before exporting.')
  md = md.replace(/<p><a href="[^"]+mahanadi.wav".*?<\/p>/g,
    '<audio controls loop preload="none" aria-label="Mahanadi loop" src="data:audio/wav;base64,' +
    wav.toString('base64') + '"></audio>')
  return template.replace('<!--profile-->', () => md)
    .replace('/*assets*/', () => 'const assets = ' + JSON.stringify(assets))
    .replace('/*music*/', () => loop.toString() + '\nconst original = ' + JSON.stringify(steps))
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
