// Turns recent GitHub activity into a night field of gold obelisks (SVG, no dependencies).
// Usage: GITHUB_TOKEN=... node scripts/obelisks.mjs <login> <out folder>   or: --data calendar.json
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs'

const [login = 'sbahgatt', out = 'dist', flag, file] = process.argv.slice(2)
const query = `query($login:String!){user(login:$login){contributionsCollection{contributionCalendar{weeks{contributionDays{date contributionCount}}}}}}`

async function load() {
  if (flag === '--data') return JSON.parse(readFileSync(file, 'utf8'))
  const res = await fetch('https://api.github.com/graphql', {
    method: 'POST',
    headers: { authorization: `bearer ${process.env.GITHUB_TOKEN}`, 'content-type': 'application/json' },
    body: JSON.stringify({ query, variables: { login } }),
  })
  const json = await res.json()
  if (!res.ok || !json.data?.user) throw new Error(`GitHub API: ${res.status} ${JSON.stringify(json.errors ?? '')}`)
  return json
}

const font = readFileSync(new URL('./instrument-serif.woff2', import.meta.url)).toString('base64')
const round = (n) => Math.round(n * 10) / 10

function draw(weeks, { width, height, tile, slope, ox, oy, lift, title, titleAt, stars }) {
  // Isometric grid: weeks run down to the right, weekdays down to the left
  const at = (w, d) => [ox + w * tile - d * tile, oy + w * tile * slope + d * tile * slope * 1.9]
  const poly = (points, fill, extra = '') => `<path d="M${points.map((p) => p.map(round).join(' ')).join('L')}Z" fill="${fill}"${extra}/>`
  let floor = '', towers = ''
  weeks.forEach((week, w) => week.contributionDays.forEach((day) => {
    const d = new Date(`${day.date}T00:00:00Z`).getUTCDay()
    const a = at(w + 0.07, d + 0.07), b = at(w + 0.93, d + 0.07), c = at(w + 0.93, d + 0.93), e = at(w + 0.07, d + 0.93)
    floor += poly([a, b, c, e], day.contributionCount ? '#5b4312' : (w + d) % 2 ? '#0d1a38' : '#101f42')
    if (!day.contributionCount) return
    const h = lift * (0.32 + 0.68 * Math.min(1, Math.sqrt(day.contributionCount / 25)))
    const up = ([x, y], k = 1) => [x, y - h * k]
    const mid = [(a[0] + c[0]) / 2, (a[1] + c[1]) / 2]
    const taper = (p) => [mid[0] + (p[0] - mid[0]) * 0.62, mid[1] + (p[1] - mid[1]) * 0.62]
    const [tb, tc, te] = [b, c, e].map((p) => up(taper(p)))
    const tip = [mid[0], mid[1] - h - tile * 1.15]
    const delay = round(0.25 + w * 0.028)
    const glyphs = Array.from({ length: Math.floor(h / (tile * 0.62)) }, (_, i) => {
      const k = (i + 0.7) * (tile * 0.62) / h, y = mid[1] + (c[1] - mid[1]) - h * k
      return `<path d="M${round(c[0] + tile * 0.24)} ${round(y - tile * 0.2)}l${round(tile * 0.3)} ${round(-tile * 0.12)}" stroke="#5a3a08" stroke-width="1.3"/>`
    }).join('')
    towers += `<g class="t" style="animation-delay:${delay}s;transform-origin:${round(mid[0])}px ${round(c[1])}px"><title>${day.date}: ${day.contributionCount}</title>`
      + poly([e, c, tc, te], 'url(#l)') + poly([c, b, tb, tc], 'url(#r)') + glyphs
      + poly([te, tc, tip], '#fff1c4') + poly([tc, tb, tip], '#e8a93a') + '</g>'
      + `<circle class="g" style="animation-delay:${round(delay + 0.8)}s" cx="${round(tip[0])}" cy="${round(tip[1])}" r="${round(tile * 1.5)}" fill="url(#h)"/>`
  }))
  let seed = 11
  const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647
  const sky = Array.from({ length: stars }, () => {
    const x = round(rand() * width), y = round(rand() * height * 0.62), r = round(0.6 + rand() * 1.3)
    return `<circle cx="${x}" cy="${y}" r="${r}" fill="#dbe7ff" opacity="${round(0.25 + rand() * 0.6)}"${rand() > 0.72 ? ` class="s" style="animation-delay:${round(rand() * 5)}s"` : ''}/>`
  }).join('')
  const lines = title.map((t, i) => `<text x="${titleAt[0]}" y="${titleAt[1] + i * titleAt[2] * 1.02}" font-size="${titleAt[2]}" fill="#f6efdf">${t}</text>`).join('')
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}" role="img" aria-label="${title.join(' ')}">
<style>@font-face{font-family:IS;src:url(data:font/woff2;base64,${font})}text{font-family:IS,Georgia,serif;letter-spacing:-.01em}
.t{animation:rise 1.4s cubic-bezier(.16,1,.3,1) backwards}.g{animation:lit 1.2s ease-out backwards,pulse 5s ease-in-out 3s infinite}.s{animation:tw 5s ease-in-out infinite}
@keyframes rise{from{transform:scaleY(0)}}@keyframes lit{from{opacity:0}}@keyframes pulse{50%{opacity:.45}}@keyframes tw{50%{opacity:.1}}
@media(prefers-reduced-motion:reduce){*{animation:none!important}}</style>
<defs><linearGradient id="bg" x2="0" y2="1"><stop stop-color="#04060c"/><stop offset=".7" stop-color="#0a1736"/><stop offset="1" stop-color="#04060c"/></linearGradient>
<linearGradient id="l" x2="0" y2="1"><stop stop-color="#ffd983"/><stop offset="1" stop-color="#a86a12"/></linearGradient>
<linearGradient id="r" x2="0" y2="1"><stop stop-color="#c98722"/><stop offset="1" stop-color="#4b2c06"/></linearGradient>
<radialGradient id="h"><stop stop-color="#ffdf8f" stop-opacity=".75"/><stop offset="1" stop-color="#ffb53a" stop-opacity="0"/></radialGradient>
<radialGradient id="m"><stop offset=".3" stop-color="#7fa8ff" stop-opacity=".28"/><stop offset="1" stop-color="#7fa8ff" stop-opacity="0"/></radialGradient></defs>
<rect width="${width}" height="${height}" fill="url(#bg)"/>${sky}
<circle cx="${width * 0.83}" cy="${height * 0.2}" r="${height * 0.34}" fill="url(#m)"/><path transform="translate(${round(width * 0.83)} ${round(height * 0.2)}) scale(${round(height * 0.085)})" d="M.3-.95A1 1 0 1 1-.95.3 .82.82 0 0 0 .3-.95Z" fill="#f3ecd8"/>
<g>${floor}</g>${towers}${lines}</svg>`
}

const weeks = (await load()).data.user.contributionsCollection.contributionCalendar.weeks
mkdirSync(out, { recursive: true })
const title = ['Each obelisk is a day', 'I spent building.']
writeFileSync(`${out}/obelisks.svg`, draw(weeks.slice(-18), { width: 1600, height: 720, tile: 49, slope: 0.22, ox: 560, oy: 300, lift: 230, title, titleAt: [84, 128, 78], stars: 130 }))
writeFileSync(`${out}/obelisks-phone.svg`, draw(weeks.slice(-10), { width: 800, height: 860, tile: 42, slope: 0.3, ox: 350, oy: 480, lift: 250, title, titleAt: [48, 104, 74], stars: 70 }))
