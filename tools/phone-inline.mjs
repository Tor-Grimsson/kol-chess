/* phone-inline.mjs: counts hand-written styling in an app's phone screens. The rule (plan-2026-12-26-chess-phone-third-pass):
 * a phone screen wires data to KOL parts and holds no layout of its own. Three counts, all must be 0:
 *   forced   a utility forced with `!`
 *   reach    a selector that reaches into a part (`[&_…]`, `[&>…]`)
 *   drawn    a class that draws: colour, type, size, corner, border, shadow. Layout classes (flex, grid, gap, padding,
 *            overflow, min-w-0, w-full) are allowed on a wrapper.
 * Run: node tools/phone-inline.mjs. FILES holds a whole file, or `[file, marker]` for the block that
 * opens on the first line holding the marker. */
import { readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', 'src')
const FILES = [
  'play/NewGamePhone.jsx',
  'screens/FilterPhone.jsx',
  ['screens/Analysis.jsx', 'if (phone) {'],
  ['screens/Play.jsx', 'if (phone) {'],
  ['screens/Home.jsx', 'if (frame.phone) {'],
  ['screens/Games.jsx', 'if (frame.phone) {'],
  ['screens/Stats.jsx', 'if (phone) {'],
  ['stats/StatsPage.jsx', 'export const StatsPhone'],
  ['database/DatabaseHome.jsx', 'function DatabasePhone'],
]
const LAYOUT = /^(flex|inline-flex|grid|block|contents|hidden|relative|absolute|sticky|truncate|grow|flex-(1|col|row|wrap|none)|shrink(-0)?|(min-|max-)?[wh]-(0|full|dvh)|min-w-\d+|gap(-[xy])?-\d+(\.5)?|p[xytblr]?-\d+(\.5)?|p[xytblr]?-\(--kol-phone-margin\)|m[xytblr]?-(\d+|auto)|items-\w+|justify-\w+|self-\w+|overflow(-[xy])?-\w+|inset(-[xy])?-0|col-span-\d+|grid-cols-\d+|z-\d+)$/

const block = (text, marker) => {
  const at = text.indexOf(marker)
  if (at < 0) throw new Error(`marker not found: ${marker}`)
  const open = text.indexOf('{', at + marker.length - 1)
  let depth = 0
  for (let i = open; i < text.length; i++) { if (text[i] === '{') depth++; else if (text[i] === '}' && --depth === 0) return text.slice(at, i + 1) }
  return text.slice(at)
}

const report = {}
let total = 0
let scanned = 0
for (const f of FILES) {
  const [file, marker] = Array.isArray(f) ? f : [f]
  const whole = readFileSync(join(ROOT, file), 'utf8')
  const text = marker ? block(whole, marker) : whole
  const out = { forced: [], reach: [], drawn: [] }
  for (const m of text.matchAll(/className=(?:"([^"]*)"|\{`([^`]*)`\}|\{'([^']*)'\})/g)) {
    for (const cls of (m[1] ?? m[2] ?? m[3]).replace(/\$\{[^}]*\}/g, ' ').split(/\s+/).filter(Boolean)) {
      scanned++
      const bare = cls.replace(/^([\w-]+(\[[^\]]*\])?:)+/, '')
      if (/^!|!$/.test(bare)) out.forced.push(cls)
      else if (cls.includes('[&')) out.reach.push(cls)
      else if (!LAYOUT.test(bare)) out.drawn.push(cls)
    }
  }
  for (const m of text.matchAll(/style=\{\{([^}]*)\}\}/g)) out.drawn.push(`style ${m[1].trim().slice(0, 40)}`)
  const n = out.forced.length + out.reach.length + out.drawn.length
  total += n
  report[file] = n ? out : 'ok'
}
console.log(JSON.stringify({ total, scanned, report }, null, 1))
process.exit(total ? 1 : 0)
