---
title: Openings
icon: chess-knight
---

eco holds the chess.com opening URL, so the family, the variation and the move that named it all sit in one string. These pull a readable name out of it and then ask the questions worth asking. One caveat rides every row: this is what the game was classified as at the end of its opening phase, not what was chosen at move 1. Openings transpose into one another.

## The opening name, pulled out of the URL

regexp_extract takes the first bracketed group of the pattern. Here it grabs the letters-and-dashes right after /openings/, which is the family plus variation, and replace() turns the dashes into spaces. Everything below builds on this line.

```block query
SELECT replace(regexp_extract(eco, 'openings/([A-Za-z-]+)', 1), '-', ' ') AS opening,
       count(*) AS games
FROM games
WHERE eco IS NOT NULL
GROUP BY opening
ORDER BY games DESC
LIMIT 25
```

## Score by opening family

A win is 1, a draw is a half, a loss is 0. That is score%, the number that actually says whether an opening works. split_part cuts the URL at each dash and keeps the first two words, which is roughly the family. min 30 games so a lucky handful cannot top the table.

```block query
SELECT split_part(regexp_extract(eco, 'openings/([A-Za-z-]+)', 1), '-', 1) || ' ' ||
       split_part(regexp_extract(eco, 'openings/([A-Za-z-]+)', 1), '-', 2) AS family,
       count(*) AS games,
       round(100.0 * (count(*) FILTER (WHERE result = 'win') +
                      0.5 * count(*) FILTER (WHERE result = 'draw')) / count(*), 1) AS score_pct
FROM games
WHERE eco IS NOT NULL
GROUP BY family
HAVING count(*) >= 30
ORDER BY score_pct DESC
```

## Inside one opening: King's Gambit variations

ILIKE '%Kings-Gambit%' catches every King's Gambit line. Grouping by the full opening string breaks the family into its variations, so you can see which branch carries the score and which one leaks. Swap the pattern for any opening.

```block query
SELECT replace(regexp_extract(eco, 'openings/([A-Za-z-]+)', 1), '-', ' ') AS variation,
       count(*) AS games,
       round(100.0 * (count(*) FILTER (WHERE result = 'win') +
                      0.5 * count(*) FILTER (WHERE result = 'draw')) / count(*), 1) AS score_pct
FROM games
WHERE eco ILIKE '%Kings-Gambit%'
GROUP BY variation
HAVING count(*) >= 20
ORDER BY games DESC
```

## Does an opening survive stronger opposition?

Rounding the rating to the nearest hundred buckets the games into bands, so you can read one opening down the rating ladder. The Dutch is the example because it is the interesting case: watch what the score does as the band climbs.

```block query
SELECT round(player_rating / 100) * 100 AS band,
       count(*) AS games,
       round(100.0 * (count(*) FILTER (WHERE result = 'win') +
                      0.5 * count(*) FILTER (WHERE result = 'draw')) / count(*), 1) AS score_pct
FROM games
WHERE eco ILIKE '%Dutch%'
GROUP BY band
HAVING count(*) >= 20
ORDER BY band
```

## The openings that beat me

Flip the question: instead of what you score with an opening, ask which ones you lose in most often. Filter by colour to separate your own repertoire from what is being played at you.

```block query
SELECT replace(regexp_extract(eco, 'openings/([A-Za-z-]+)', 1), '-', ' ') AS opening,
       count(*) AS losses
FROM games
WHERE result = 'loss' AND color = 'black' AND eco IS NOT NULL
GROUP BY opening
ORDER BY losses DESC
LIMIT 20
```

## One opening, over the years

A repertoire is not static. Grouping an opening by year shows when you picked it up, when it peaked, and whether you still play it. Swap the pattern for any opening you want the history of.

```block query
SELECT substr(month, 1, 4) AS year,
       count(*) AS games,
       round(100.0 * (count(*) FILTER (WHERE result = 'win') +
                      0.5 * count(*) FILTER (WHERE result = 'draw')) / count(*), 1) AS score_pct
FROM games
WHERE eco ILIKE '%French%'
GROUP BY year
ORDER BY year
```
