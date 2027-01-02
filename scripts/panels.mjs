// Draws the still-life panels of the profile: one scene per project (SVG with CSS animation, no dependencies).
// Usage: node scripts/panels.mjs <out folder>
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs'

const out = process.argv[2] ?? 'assets'
mkdirSync(out, { recursive: true })
const b64 = (f) => readFileSync(new URL(`./${f}`, import.meta.url)).toString('base64')
const IS = `@font-face{font-family:IS;src:url(data:font/woff2;base64,${b64('instrument-serif.woff2')})}`
const PM = `@font-face{font-family:PM;src:url(data:font/woff2;base64,${b64('plex-mono.woff2')})}`
const calm = '@media(prefers-reduced-motion:reduce){*{animation:none!important}}'
const esc = (t) => t.replace(/&/g, '&amp;').replace(/</g, '&lt;')

const page = (w, h, label, css, body) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" role="img" aria-label="${esc(label)}"><style>${css}${calm}</style>${body}</svg>`
const words = (x, y, size, name, lines, small, fill = '#f6efdf', soft = '#e9c476') =>
  `<g font-family="IS,Georgia,serif"><text x="${x}" y="${y}" font-size="${size}" letter-spacing="-.02em" fill="${fill}">${esc(name)}</text>`
  + lines.map((l, i) => `<text x="${x + 3}" y="${y + small * 1.5 + i * small * 1.2}" font-size="${small}" fill="${soft}">${esc(l)}</text>`).join('') + '</g>'

/* Ramses: one message going through the agent, line by line */
function ramses(phone) {
  const w = phone ? 800 : 1600, h = phone ? 1000 : 620
  const chat = [
    ['#8fb8ff', 'me', 'remind me at 19:00 to call the bank'],
    ['#6f7f9f', 'ramses', 'reading memory and recent messages'],
    ['#6f7f9f', 'ramses', 'choosing 1 of 10 tools'],
    ['#ffc766', 'tool', 'set_reminder("call the bank", 19:00)'],
    ['#6f7f9f', 'sqlite', 'saved'],
    ['#f6efdf', 'ramses', 'Done. I\'ll ping you at 19:00.'],
  ]
  const x = phone ? 44 : 700, y = phone ? 470 : 118, size = phone ? 29 : 31, step = phone ? 76 : 71, gap = phone ? 0 : 150
  const css = `${IS}${PM}.l{animation:on 12s infinite both}@keyframes on{0%{opacity:0}2%,92%{opacity:1}96%,100%{opacity:0}}.c{animation:bl 1s steps(1) infinite}@keyframes bl{50%{opacity:0}}
  ${chat.map((_, i) => { const a = 2 + i * 9; return `.l${i}{animation-name:o${i}}@keyframes o${i}{0%,${a}%{opacity:0;transform:translateY(10px)}${a + 3}%,94%{opacity:1;transform:none}98%,100%{opacity:0}}` }).join('')}
  .key{animation:key 6s cubic-bezier(.3,0,.2,1) infinite}@keyframes key{0%,8%,18%,100%{transform:none}11%,14%{transform:translateY(15px)}}`
  const rows = chat.map(([fill, who, text], i) => `<g class="l l${i}" fill="${fill}">${phone
    ? `<text x="${x}" y="${y + i * step}"><tspan fill="#4d638f">${who} </tspan>${esc(text)}</text>`
    : `<text x="${x}" y="${y + i * step}" fill="#4d638f">${who}</text><text x="${x + gap}" y="${y + i * step}">${esc(text)}</text>`}</g>`).join('')
  // The key that calls him, with the eye of Horus on its cap
  const eye = `<g transform="translate(${phone ? 560 : 88} ${phone ? 52 : 372}) scale(${phone ? 1 : 0.94})"><rect y="16" width="190" height="180" rx="30" fill="#7a4c0c"/><g class="key"><rect width="190" height="172" rx="30" fill="#ffc766"/><rect x="14" y="8" width="162" height="146" rx="22" fill="#0b1733"/><g transform="translate(37 34) scale(.54)" fill="none" stroke="#ffc766" stroke-width="13" stroke-linecap="round" stroke-linejoin="round"><path d="M4 74C46 26 130 20 206 74 150 108 60 112 4 74Z"/><circle cx="104" cy="66" r="24" fill="#5db4ff" stroke="none"/><path d="M2 36C56-8 146-10 214 36M92 106C94 138 88 162 76 186M130 104C146 146 182 172 206 160 224 150 216 126 200 132"/></g></g></g>`
  return page(w, h, 'Ramses, my AI agent. I press one key, talk to him, and he answers out loud. The log shows one request: he reads his memory, picks a tool, saves the reminder and answers.', css,
    `<defs><radialGradient id="b" cx="${phone ? 0.5 : 0.72}" cy=".5" r=".8"><stop stop-color="#0c1a38"/><stop offset="1" stop-color="#04060c"/></radialGradient></defs><rect width="${w}" height="${h}" fill="url(#b)"/>${eye}`
    + words(phone ? 44 : 84, phone ? 170 : 178, phone ? 150 : 170, 'Ramses', phone ? ['My AI agent. I press one key, talk to', 'him, and he answers out loud.'] : ['My AI agent. I press one key, talk', 'to him, and he answers out loud.'], phone ? 42 : 44)
    + `<g font-family="PM,Consolas,monospace" font-size="${size}">${rows}<rect class="c" x="${phone ? x : x + gap}" y="${y + chat.length * step - size * 0.8}" width="${size * 0.55}" height="${size}" fill="#ffc766"/></g>`)
}

/* RVRS: a record that never stops */
function rvrs() {
  const w = 800, h = 760, cx = 400, cy = 290
  const grooves = Array.from({ length: 17 }, (_, i) => `<circle r="${112 + i * 9}" stroke="#fff" stroke-opacity="${i % 4 ? 0.07 : 0.17}"/>`).join('')
  const bars = Array.from({ length: 40 }, (_, i) => `<rect class="q" style="animation-delay:${-((i * 37) % 23) / 10}s;animation-duration:${0.9 + ((i * 7) % 9) / 10}s" x="${i * 20}" y="${h - 42}" width="13" height="42" fill="#ff5a36"/>`).join('')
  const css = `${IS}.s{animation:sp 4.5s linear infinite}@keyframes sp{to{transform:rotate(-360deg)}}.q{transform-origin:0 ${h}px;animation:eq 1.2s ease-in-out infinite alternate}@keyframes eq{from{transform:scaleY(.12)}}`
  return page(w, h, 'RVRS. Smash burgers, coffee and music in Egypt. Website launching soon.', css,
    `<rect width="${w}" height="${h}" fill="#150807"/><g transform="translate(${cx} ${cy})"><circle r="268" fill="#060505"/><g fill="none" stroke-width="2">${grooves}</g>
<path d="M0 0L-150-222A268 268 0 0 1-60-261ZM0 0L150 222A268 268 0 0 1 60 261Z" fill="#fff" opacity=".07"/>
<g class="s"><circle r="98" fill="#ff5a36"/><text font-family="IS,Georgia,serif" font-size="58" text-anchor="middle" y="-22" fill="#150807">RVRS</text><path d="M-60 40H60M-40 58H40" stroke="#150807" stroke-width="5"/></g><circle r="9" fill="#150807"/></g>
<g fill="none" stroke="#e8ddd2" stroke-width="9" stroke-linecap="round"><path d="M716 62L690 330 588 424"/></g><circle cx="716" cy="62" r="26" fill="#e8ddd2"/><rect x="556" y="408" width="52" height="28" rx="5" transform="rotate(-42 582 422)" fill="#e8ddd2"/>
${bars}` + words(48, h - 178, 0, '', ['RVRS: smash burgers, coffee and music, Egypt.', 'Website launching soon.'], 41, '', '#ffd9c9').replace('<text x="48" y="' + (h - 178) + '" font-size="0" letter-spacing="-.02em" fill=""></text>', ''))
}

/* Meat & Greet: charcoal, bars, sparks */
function grill() {
  const w = 800, h = 760
  let seed = 5
  const r = () => (seed = (seed * 16807) % 2147483647) / 2147483647
  const coals = Array.from({ length: 64 }, () => { const x = r() * 840 - 20, y = 385 + r() * 190, a = 34 + r() * 34
    return `<path class="k" style="animation-delay:${(-r() * 4).toFixed(1)}s" d="M${x - a} ${y}l${a * 0.5} ${-a * 0.62} ${a * 0.95}-4 ${a * 0.6} ${a * 0.6}-${a * 0.42} ${a * 0.6}-${a} 6Z" fill="${['#ff7a1f', '#d93a0c', '#ffab3d', '#8f1f08'][Math.floor(r() * 4)]}"/>` }).join('')
  const sparks = Array.from({ length: 34 }, () => `<circle class="p" style="animation-delay:${(-r() * 6).toFixed(1)}s;animation-duration:${(2.6 + r() * 3).toFixed(1)}s;--x:${Math.round(r() * 120 - 60)}px" cx="${Math.round(r() * w)}" cy="400" r="${(1.6 + r() * 3).toFixed(1)}" fill="#ffc46b"/>`).join('')
  const bars = Array.from({ length: 12 }, (_, i) => `<rect x="${i * 72 - 8}" y="330" width="17" height="262" rx="8" fill="#0b0807"/><rect x="${i * 72 - 5}" y="334" width="3" height="254" fill="#ff9d4d" opacity=".5"/>`).join('')
  const css = `${IS}.k{animation:k 3.4s ease-in-out infinite alternate}@keyframes k{from{opacity:.35}}.p{animation:p 4s linear infinite}@keyframes p{from{opacity:1}to{opacity:0;transform:translate(var(--x),-400px)}}`
  return page(w, h, 'Meat & Greet. Butchery and charcoal grill in Jordan. Website launching soon.', css,
    `<defs><linearGradient id="g" x2="0" y2="1"><stop stop-color="#0d0605"/><stop offset=".45" stop-color="#4a1206"/><stop offset=".7" stop-color="#1a0805"/><stop offset="1" stop-color="#0d0605"/></linearGradient></defs><rect width="${w}" height="${h}" fill="url(#g)"/>${coals}${bars}<rect y="322" width="800" height="16" fill="#0b0807"/><rect y="588" width="800" height="${h - 588}" fill="#0d0605"/>${sparks}`
    + words(48, 150, 142, 'Meat & Greet', [], 40) + words(48, h - 178, 0, '', ['Butchery and charcoal grill, Jordan.', 'Website launching soon.'], 41, '', '#ffcf9e').replace(/<text x="48" y="\d+" font-size="0"[^>]*><\/text>/, ''))
}

/* Both clients in one picture: side by side, or stacked on a phone */
function clients(phone) {
  const inner = (svg, x, y) => svg.replace(IS, '').replace('<svg ', `<svg x="${x}" y="${y}" `).replace(/ role="img" aria-label="[^"]*"/, '')
  return page(phone ? 800 : 1600, phone ? 1520 : 760, 'Client websites, both launching soon. RVRS: smash burgers, coffee and music in Egypt. Meat & Greet: butchery and charcoal grill in Jordan.', IS,
    inner(rvrs(), 0, 0) + inner(grill(), phone ? 0 : 800, phone ? 760 : 0))
}

/* TAGE MAGE: a question answering itself against the clock */
function tage(phone) {
  const w = phone ? 800 : 1600, h = phone ? 900 : 480
  const x = phone ? 48 : 760, y = phone ? 420 : 74, bw = phone ? 704 : 756
  const css = `${IS}.a{animation:a 8s infinite}@keyframes a{0%,34%{fill:#16285c}40%,92%{fill:#1f9d62}100%{fill:#16285c}}.d{stroke-dasharray:289;animation:d 8s linear infinite}@keyframes d{0%{stroke-dashoffset:0}36%,92%{stroke-dashoffset:190}100%{stroke-dashoffset:0}}`
  const opts = ['80 km', '100 km', '125 km'].map((t, i) => `<rect class="${i === 1 ? 'a' : ''}" x="${x}" y="${y + 146 + i * 72}" width="${bw}" height="58" rx="10" fill="#16285c"/><text x="${x + 26}" y="${y + 186 + i * 72}" font-size="35" fill="#f6efdf">${t}</text>`).join('')
  const qs = phone ? ['À 20 km/h il arrive à 12 h,', 'à 25 km/h il arrive à 11 h. Quelle distance ?'] : ['À 20 km/h il arrive à 12 h, à 25 km/h', 'il arrive à 11 h. Quelle distance ?']
  return page(w, h, 'TAGE MAGE trainer. 900 questions for the French business school admission test. Free, works offline.', css,
    `<rect width="${w}" height="${h}" fill="#0a1436"/>` + words(phone ? 48 : 84, phone ? 160 : 190, phone ? 128 : 136, 'TAGE MAGE', phone ? ['A free trainer for the French business', 'school test. 900 questions, offline.'] : ['A free trainer for the French business', 'school test. 900 questions, offline.', 'Click to try it.'], phone ? 45 : 44, '#f6efdf', '#a9c1ff')
    + `<g font-family="IS,Georgia,serif">${qs.map((q, i) => `<text x="${x}" y="${y + 50 + i * 46}" font-size="${phone ? 38 : 40}" fill="#f6efdf">${q}</text>`).join('')}${opts}</g>`
    + `<g transform="translate(${phone ? 700 : 1466} ${phone ? 128 : 112})" fill="none" stroke-width="10"><circle r="46" stroke="#1d3272"/><circle class="d" r="46" stroke="#ffc766" transform="rotate(-90)"/></g>`)
}

/* The tools, carved as cartouches */
function tools(phone) {
  const list = ['TypeScript', 'React', 'React Native', 'three.js', 'GSAP', 'Python', 'SQLite', 'Blender']
  const w = phone ? 800 : 1600, h = phone ? 700 : 400, cols = phone ? 2 : 4, cw = (w - (phone ? 96 : 168) - (cols - 1) * 24) / cols, ch = phone ? 112 : 112, x0 = phone ? 48 : 84
  const css = `${IS}.w{animation:w 7s ease-in-out infinite}@keyframes w{0%,20%{transform:translateX(-700px)}70%,100%{transform:translateX(${w + 300}px)}}`
  const shapes = list.map((t, i) => { const x = x0 + (i % cols) * (cw + 24), y = (phone ? 80 : 64) + Math.floor(i / cols) * (ch + (phone ? 28 : 36))
    return [`<rect x="${x}" y="${y}" width="${cw}" height="${ch}" rx="${ch / 2}"/><path d="M${x + cw + 7} ${y + 14}V${y + ch - 14}"/>`, `<text x="${x + cw / 2}" y="${y + ch / 2 + 19}" text-anchor="middle">${t}</text>`] })
  return page(w, h, `What I work with: ${list.join(', ')}.`, css,
    `<defs><linearGradient id="s"><stop stop-color="#fff" stop-opacity="0"/><stop offset=".5" stop-color="#fff3cf"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient><mask id="k"><g fill="none" stroke="#fff" stroke-width="7">${shapes.map((s) => s[0]).join('')}</g><g fill="#fff" font-family="IS,Georgia,serif" font-size="${phone ? 56 : 58}">${shapes.map((s) => s[1]).join('')}</g></mask></defs>
<rect width="${w}" height="${h}" fill="#04060c"/><g mask="url(#k)"><rect width="${w}" height="${h}" fill="#d99a35"/><rect class="w" width="420" height="${h}" fill="url(#s)"/></g>`)
}

/* Contact */
function contact(phone) {
  const w = phone ? 800 : 1600, h = phone ? 620 : 420
  const css = `${IS}.n{animation:n 5s ease-in-out infinite}@keyframes n{50%{transform:translateX(14px)}}`
  const lines = phone ? ['Hire me from', 'early April 2027.'] : ['Hire me from early April 2027.']
  const size = phone ? 126 : 138
  return page(w, h, 'I am looking for a tech and business internship from early April 2027, ideally in Paris. Message me on LinkedIn.', css,
    `<rect width="${w}" height="${h}" fill="#e2a33c"/><g font-family="IS,Georgia,serif" fill="#120a02">${lines.map((l, i) => `<text x="${phone ? 48 : 84}" y="${(phone ? 150 : 172) + i * size * 0.94}" font-size="${size}" letter-spacing="-.02em">${l}</text>`).join('')}
${(phone ? ['Tech and business internship,', 'ideally in Paris.'] : ['Tech and business internship, ideally in Paris.']).map((l, i) => `<text x="${phone ? 50 : 88}" y="${(phone ? 350 : 244) + i * 54}" font-size="50">${l}</text>`).join('')}</g>
<g class="n"><rect x="${phone ? 48 : 84}" y="${h - 132}" width="${phone ? 560 : 540}" height="92" rx="46" fill="#120a02"/><text x="${phone ? 328 : 354}" y="${h - 70}" text-anchor="middle" font-family="IS,Georgia,serif" font-size="48" fill="#ffd98a">Message me on LinkedIn</text></g>`)
}

for (const [name, make] of Object.entries({ ramses, clients, tage, tools, contact })) {
  writeFileSync(`${out}/${name}.svg`, make(false))
  writeFileSync(`${out}/${name}-phone.svg`, make(true))
}
