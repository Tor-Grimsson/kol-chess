
const score = (win, draw) => win + draw / 2

const pct = (part, total) => (total > 0 ? (part / total) * 100 : 0)

const tally = () => ({ games: 0, win: 0, loss: 0, draw: 0 })

const addResult = (bucket, result) => {
  bucket.games += 1
  if (result === 'win' || result === 'loss' || result === 'draw') bucket[result] += 1
}

const FAMILY_END = new Set(['Defense', 'Defence', 'Game', 'Opening', 'Gambit', 'Attack', 'System', 'Variation'])

export const openingFamily = (ecoUrl) => {
  if (!ecoUrl) return null
  const slug = String(ecoUrl).split('/openings/')[1]
  if (!slug) return null
  const tokens = slug.split('-')
  const words = []
  for (const token of tokens) {
    if (/\d/.test(token)) break
    words.push(token)
    if (FAMILY_END.has(token)) break
  }
  const next = tokens[words.length]
  if (next === 'Accepted' || next === 'Declined') words.push(next)
  return words.length ? words.join(' ') : null
}

export const computeTotals = (games) => {
  const t = tally()
  let rated = 0
  for (const g of games) {
    addResult(t, g.playerResult)
    if (g.rated) rated += 1
  }
  return {
    ...t,
    rated,
    winPct: pct(t.win, t.win + t.loss + t.draw),
    scorePct: pct(score(t.win, t.draw), t.win + t.loss + t.draw)
  }
}

export const computeColourSplit = (games) => {
  const split = { white: tally(), black: tally() }
  for (const g of games) {
    const bucket = split[g.playerColor]
    if (bucket) addResult(bucket, g.playerResult)
  }
  for (const colour of ['white', 'black']) {
    split[colour].winPct = pct(split[colour].win, split[colour].games)
  }
  return split
}

export const computeRatingSeries = (games, timeClass) => {
  const rated = games
    .filter((g) => g.rated && g.timeClass === timeClass && g.player?.rating)
    .sort((a, b) => (a.endTime ?? 0) - (b.endTime ?? 0))
  const byMonth = new Map()
  let peak = null
  for (const g of rated) {
    byMonth.set(g.month, g.player.rating)
    if (!peak || g.player.rating > peak.rating) {
      peak = { rating: g.player.rating, month: g.month }
    }
  }
  return {
    series: [...byMonth.entries()].map(([x, y]) => ({ x, y })),
    peak,
    games: rated.length
  }
}

export const computeRatingRecords = (games) => {
  let bestWin = null
  let highestFaced = null
  let opponentRatingSum = 0
  let ratedCount = 0
  for (const g of games) {
    if (!g.rated || !g.opponent?.rating) continue
    ratedCount += 1
    opponentRatingSum += g.opponent.rating
    if (!highestFaced || g.opponent.rating > highestFaced.opponent.rating) highestFaced = g
    if (g.playerResult === 'win' && (!bestWin || g.opponent.rating > bestWin.opponent.rating)) {
      bestWin = g
    }
  }
  return {
    bestWin,
    highestFaced,
    avgOpponentRating: ratedCount ? Math.round(opponentRatingSum / ratedCount) : null
  }
}

export const computeOpponents = (games, { top = 8, minGames = 5 } = {}) => {
  const map = new Map()
  for (const g of games) {
    const name = g.opponent?.username
    if (!name) continue
    if (!map.has(name)) map.set(name, tally())
    addResult(map.get(name), g.playerResult)
  }
  const all = [...map.entries()].map(([username, t]) => ({
    username,
    ...t,
    scorePct: pct(score(t.win, t.draw), t.games)
  }))
  const frequent = [...all].sort((a, b) => b.games - a.games).slice(0, top)
  const qualified = all.filter((o) => o.games >= minGames)
  const byScore = [...qualified].sort((a, b) => b.scorePct - a.scorePct || b.games - a.games)
  return {
    unique: map.size,
    frequent,
    bestMatchup: byScore[0] ?? null,
    worstMatchup: byScore[byScore.length - 1] ?? null
  }
}

export const computeOpenings = (games, { top = 6, minGames = 50 } = {}) => {
  const byColour = { white: new Map(), black: new Map() }
  for (const g of games) {
    const family = openingFamily(g.eco)
    if (!family) continue
    const map = byColour[g.playerColor]
    if (!map) continue
    if (!map.has(family)) map.set(family, tally())
    addResult(map.get(family), g.playerResult)
  }
  const summarize = (map) => {
    const all = [...map.entries()].map(([family, t]) => ({
      family,
      ...t,
      scorePct: pct(score(t.win, t.draw), t.games)
    }))
    const played = [...all].sort((a, b) => b.games - a.games).slice(0, top)
    const qualified = all.filter((o) => o.games >= minGames)
    const best = [...qualified].sort((a, b) => b.scorePct - a.scorePct)[0] ?? null
    return { played, best }
  }
  return { white: summarize(byColour.white), black: summarize(byColour.black) }
}

export const computeTimeClasses = (games) => {
  const map = new Map()
  for (const g of games) {
    const key = g.timeClass ?? 'unknown'
    if (!map.has(key)) map.set(key, tally())
    addResult(map.get(key), g.playerResult)
  }
  return [...map.entries()]
    .map(([timeClass, t]) => ({ timeClass, ...t, winPct: pct(t.win, t.games) }))
    .sort((a, b) => b.games - a.games)
}

export const computeActivity = (games) => {
  const byMonth = new Map()
  for (const g of games) {
    if (!g.month) continue
    byMonth.set(g.month, (byMonth.get(g.month) ?? 0) + 1)
  }
  const years = [...new Set([...byMonth.keys()].map((m) => m.slice(0, 4)))].sort()
  const grid = years.map((year) =>
    Array.from({ length: 12 }, (_, i) => byMonth.get(`${year}-${String(i + 1).padStart(2, '0')}`) ?? 0)
  )
  return { years, grid, busiestMonth: [...byMonth.entries()].sort((a, b) => b[1] - a[1])[0] ?? null }
}

export const computeStreaks = (games) => {
  const ordered = [...games].sort((a, b) => (a.endTime ?? 0) - (b.endTime ?? 0))
  const best = { win: null, loss: null }
  let current = null
  for (const g of ordered) {
    const r = g.playerResult
    if (r !== 'win' && r !== 'loss') {
      current = null
      continue
    }
    if (current?.result === r) {
      current.length += 1
      current.end = g.month
    } else {
      current = { result: r, length: 1, start: g.month, end: g.month }
    }
    if (!best[r] || current.length > best[r].length) best[r] = { ...current }
  }
  return best
}

export const computeTerminations = (games) => {
  const byMethod = new Map()
  const winsByMethod = new Map()
  const lossesByMethod = new Map()
  for (const g of games) {
    const category = g.terminationCategory ?? 'unknown-other'
    const dash = category.indexOf('-')
    const outcome = category.slice(0, dash)
    const method = category.slice(dash + 1)
    byMethod.set(method, (byMethod.get(method) ?? 0) + 1)
    if (outcome === 'win') winsByMethod.set(method, (winsByMethod.get(method) ?? 0) + 1)
    if (outcome === 'loss') lossesByMethod.set(method, (lossesByMethod.get(method) ?? 0) + 1)
  }
  const sorted = (map) => [...map.entries()].sort((a, b) => b[1] - a[1]).map(([method, count]) => ({ method, count }))
  return { byMethod: sorted(byMethod), wins: sorted(winsByMethod), losses: sorted(lossesByMethod) }
}

export const NAMED_OPENINGS = [
  { key: 'kings-gambit', label: "King's Gambit", pattern: /^Kings-Gambit/i, side: 'white' },
  { key: 'dutch', label: 'Dutch Defense', pattern: /^Dutch/i, side: 'black' },
  { key: 'french', label: 'French Defense', pattern: /^French/i, side: 'black' }
]

const ecoSlug = (ecoUrl) => (ecoUrl ? String(ecoUrl).split('/openings/')[1] ?? '' : '')

const variationLabel = (slug, family) => {
  const words = slug.split('-')
  const familyWords = family.split(' ').length
  const rest = words.slice(familyWords).join(' ').trim()
  return rest || 'Main line'
}

export const computeNamedOpening = (games, spec, { topVariations = 6 } = {}) => {
  const mine = tally()
  const against = tally()
  const variations = new Map()
  const byBand = new Map()
  const byYear = new Map()

  for (const g of games) {
    const slug = ecoSlug(g.eco)
    if (!slug || !spec.pattern.test(slug)) continue

    const isMine = g.playerColor === spec.side
    addResult(isMine ? mine : against, g.playerResult)
    if (!isMine) continue

    const family = openingFamily(g.eco) ?? spec.label
    const label = variationLabel(slug, family)
    if (!variations.has(label)) variations.set(label, tally())
    addResult(variations.get(label), g.playerResult)

    const band = Math.round((g.player?.rating ?? 0) / 100) * 100
    if (band) {
      if (!byBand.has(band)) byBand.set(band, tally())
      addResult(byBand.get(band), g.playerResult)
    }

    const year = g.month?.slice(0, 4)
    if (year) {
      if (!byYear.has(year)) byYear.set(year, tally())
      addResult(byYear.get(year), g.playerResult)
    }
  }

  const withScore = (t) => ({ ...t, scorePct: pct(score(t.win, t.draw), t.games) })
  const listOf = (map, keyName) =>
    [...map.entries()]
      .map(([k, t]) => ({ [keyName]: k, ...withScore(t) }))
      .sort((a, b) => (keyName === 'label' ? b.games - a.games : String(a[keyName]).localeCompare(String(b[keyName]))))

  const varList = listOf(variations, 'label')

  return {
    key: spec.key,
    label: spec.label,
    side: spec.side,
    mine: withScore(mine),
    against: withScore(against),
    variations: varList.slice(0, topVariations),
    best: [...varList].filter((v) => v.games >= 25).sort((a, b) => b.scorePct - a.scorePct)[0] ?? null,
    worst: [...varList].filter((v) => v.games >= 25).sort((a, b) => a.scorePct - b.scorePct)[0] ?? null,
    byBand: listOf(byBand, 'band'),
    byYear: listOf(byYear, 'year')
  }
}

export const computeNamedOpenings = (games) =>
  NAMED_OPENINGS.map((spec) => computeNamedOpening(games, spec))

const withRating = (games, timeClass) => games
  .filter((g) => g.timeClass === timeClass && g.player?.rating)
  .sort((a, b) => (a.endTime ?? 0) - (b.endTime ?? 0))

/** The time classes played, most games first, each with the rating of its newest game. */
export const computeScopes = (games) => computeTimeClasses(games)
  .map(({ timeClass }) => ({ timeClass, rating: withRating(games, timeClass).at(-1)?.player.rating ?? null }))

const LONG = 13

/**
 * What the top of Statistics reads. `games` is the whole archive, `period` the games the filter leaves, `side` those of
 * the picked colour. The rating is the period's newest and `then` the one before the period, or its first; the line has
 * a point a month, or a point a day when the period is a year or less.
 */
export const computeOverview = (games, period, side, timeClass) => {
  const all = withRating(games, timeClass)
  const list = withRating(period, timeClass)
  const first = list[0]
  const before = first && all.filter((g) => (g.endTime ?? 0) < (first.endTime ?? 0)).at(-1)
  const long = new Set(list.map((g) => g.month)).size > LONG
  const points = new Map()
  for (const g of list) points.set(long ? g.month : new Date(g.endTime * 1000).toISOString().slice(0, 10), g.player.rating)
  const highest = (of) => withRating(of, timeClass).reduce((top, g) => (!top || g.player.rating > top.player.rating ? g : top), null)
  const faced = (result) => computeRatingRecords(result ? side.filter((g) => g.playerResult === result) : side).avgOpponentRating
  return {
    timeClass,
    rating: (list.at(-1) ?? all.at(-1))?.player.rating ?? null,
    then: (before ?? first)?.player.rating ?? null,
    line: [...points.entries()].map(([x, y]) => ({ x, y })),
    peak: highest(period),
    period: computeTotals(period),
    totals: computeTotals(side),
    sidePeak: highest(side),
    bestWin: computeRatingRecords(side).bestWin,
    winStreak: computeStreaks(side).win?.length ?? 0,
    faced: { all: faced(), win: faced('win'), draw: faced('draw'), loss: faced('loss') }
  }
}

export const computeStats = (games) => {
  const timeClasses = computeTimeClasses(games)
  const dominantClass = timeClasses[0]?.timeClass ?? 'blitz'
  return {
    totals: computeTotals(games),
    colours: computeColourSplit(games),
    rating: computeRatingSeries(games, dominantClass),
    dominantClass,
    records: computeRatingRecords(games),
    opponents: computeOpponents(games),
    openings: computeOpenings(games),
    namedOpenings: computeNamedOpenings(games),
    timeClasses,
    activity: computeActivity(games),
    streaks: computeStreaks(games),
    terminations: computeTerminations(games),
    span: games.length
      ? {
          from: [...games].reduce((min, g) => (g.month < min ? g.month : min), games[0].month),
          to: [...games].reduce((max, g) => (g.month > max ? g.month : max), games[0].month)
        }
      : null
  }
}
