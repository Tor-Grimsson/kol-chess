/* The phone compare: a build held against its reference picture. The numbers are those of
 * kol-ds-ui's page Chess phone measures, in points on a 428 by 926 screen. Run through the Playwright MCP
 * (`browser_run_code_unsafe`, `filename: tools/phone-compare.js`) against a dev server already running at
 * http://localhost:5219; a node script that hands it a browser context gives another address as an argument.
 * A part is found by its `data-` hook; a part that is missing counts as a fault. Returns JSON { total, report }. */
async (shared) => {
  const BASE = ((typeof process !== 'undefined' && process.argv.find((a) => /^https?:/.test(a))) || 'http://localhost:5219').replace(/\/*$/, '/')
  const W = 428, H = 926, TOL = 4
  const part = (sel, box) => ({ sel, ...box })
  const SCREENS = [
    { name: 'game', at: 'play', open: ['css:[data-time-field]', 'css:[data-control="3+0"]', 'text:Start game'], parts: [
      part('[data-phone-title]', { top: 47, height: 44 }), part('[data-move-strip]', { top: 92, height: 28 }),
      part('[data-set-top]', { top: 120, height: 149 }), part('[data-set-top] [data-player-picture]', { left: 12, width: 48, height: 48 }),
      part('[data-set-top] [data-clock]', { width: 112, height: 50 }), part('[data-set-board]', { left: 0, top: 269, width: 428, height: 428 }),
      part('[data-set-bottom]', { top: 697, height: 151 }), part('[data-phone-foot]', { top: 848, height: 78, count: 5 }),
      part('[data-phone-rail]', { count: 0 }),
    ] },
    { name: 'board', at: 'analysis', parts: [
      part('[data-phone-title]', { top: 47, height: 44 }), part('[data-move-strip]', { top: 91, height: 30 }),
      part('[data-set-top]', { top: 121, height: 141 }), part('[data-set-board]', { left: 0, top: 262, width: 428, height: 427 }),
      part('[data-set-bottom]', { top: 689, height: 140 }), part('[data-phone-foot]', { top: 829, height: 97, count: 6 }),
      part('[data-phone-rail]', { count: 0 }),
    ] },
    { name: 'explore', at: 'analysis', open: ['label:Explore'], parts: [
      part('[data-phone-title]', { top: 47, height: 44 }), part('[data-set-board]', { left: 0, top: 120, width: 428, height: 428 }),
      part('[data-explore-move]', { top: 549, height: 48 }), part('[data-phone-foot]', { top: 842, height: 84, count: 4 }),
    ] },
    { name: 'play', at: 'play', parts: [
      part('[data-time-field]', { left: 16, top: 184, width: 396, height: 57 }), part('[data-start-game]', { left: 16, top: 250, width: 396, height: 57 }),
      part('[data-way]', { left: 16, top: 324, width: 396, height: 56, pitch: 64 }),
    ] },
    { name: 'choose-time', at: 'play', open: ['css:[data-time-field]'], parts: [
      part('[data-time-tile]', { left: 17, top: 163, width: 126, height: 50 }), part('[data-time-class]', { pitch: 106 }),
    ] },
    { name: 'home', at: '', parts: [
      part('[data-game-card] [data-board-thumb]', { width: 160, height: 160 }), part('[data-rating-tile]', { width: 112, height: 100 }),
      part('[data-home-play]', { height: 57 }),
    ] },
    { name: 'more', at: '', open: ['label:More'], parts: [part('[data-phone-list-row]', { height: 56 }), part('.kol-menu-panel', { count: 0 })] },
    { name: 'options', at: 'play', open: ['text:Start game', 'label:Options'], parts: [part('.kol-menu-panel .kol-menu-row', { height: 42 })] },
  ]
  const page = await shared.context().newPage()
  await page.setViewportSize({ width: W, height: H })
  const errors = []
  page.on('pageerror', (e) => errors.push(String(e).slice(0, 160)))
  const press = async (step) => {
    const [kind, what] = [step.slice(0, step.indexOf(':')), step.slice(step.indexOf(':') + 1)]
    const target = kind === 'css' ? page.locator(what).first() : kind === 'label' ? page.locator(`[aria-label="${what}"]`).first() : page.getByText(what, { exact: true }).first()
    await target.click({ timeout: 3000 }).catch(() => errors.push(`no press: ${step}`))
    await page.waitForTimeout(600)
  }
  const report = {}
  let total = 0
  for (const s of SCREENS) {
    await page.goto(BASE + s.at, { waitUntil: 'load' })
    await page.waitForTimeout(1000)
    await page.addStyleTag({ content: ':root{--kol-safe-top:47px;--kol-safe-bottom:34px}' })
    await page.evaluate(() => window.dispatchEvent(new Event('resize')))
    await page.waitForTimeout(500)
    for (const step of s.open ?? []) await press(step)
    const faults = await page.evaluate(({ parts, TOL }) => {
      const out = []
      for (const p of parts) {
        const all = [...document.querySelectorAll(p.sel)].filter((e) => e.getClientRects().length)
        if (p.count === 0) { if (all.length) out.push(`${p.sel}: ${all.length} on screen, 0 wanted`); continue }
        if (!all.length) { out.push(`${p.sel}: missing`); continue }
        const b = all[0].getBoundingClientRect()
        for (const k of ['left', 'top', 'width', 'height']) if (p[k] != null && Math.abs(b[k] - p[k]) > TOL) out.push(`${p.sel}: ${k} ${Math.round(b[k])}, reference ${p[k]}`)
        if (p.count != null) { const n = all[0].querySelectorAll('button').length; if (n !== p.count) out.push(`${p.sel}: ${n} presses, reference ${p.count}`) }
        if (p.pitch != null && all.length > 1) { const tops = [...new Set(all.map((e) => Math.round(e.getBoundingClientRect().top)))].sort((a, c) => a - c); const d = tops[1] - tops[0]; if (Math.abs(d - p.pitch) > TOL) out.push(`${p.sel}: pitch ${d}, reference ${p.pitch}`) }
      }
      return out
    }, { parts: s.parts, TOL })
    report[s.name] = faults.length ? faults : 'ok'
    total += faults.length
  }
  await page.close()
  return JSON.stringify({ total, errors, report })
}
