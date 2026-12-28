---
title: Lessons
icon: book-open
---

## Tables, rows, columns

A database holds tables. A table is rows (one per thing: here, one per game) and columns (one per fact about it: opponent, result, rating). Every column has a type: text, number, date. That is the whole mental model.

```block query
SELECT * FROM games LIMIT 10
```

## SELECT: choosing columns

SELECT names the columns you want, FROM names the table. LIMIT caps how many rows come back. The star means "every column", but naming them is usually better.

```block query
SELECT played_at, opponent, result FROM games LIMIT 20
```

## WHERE: filtering rows

WHERE keeps only rows that pass a condition. Conditions combine with AND / OR. Text values go in single quotes.

```block query
SELECT played_at, opponent, opponent_rating
FROM games
WHERE time_class = 'blitz' AND result = 'win'
LIMIT 20
```

## ORDER BY: sorting

ORDER BY sorts the result by a column: ASC (default) or DESC. Sort by opponent rating descending and the first rows are your biggest scalps.

```block query
SELECT played_at, opponent, opponent_rating
FROM games
WHERE result = 'win'
ORDER BY opponent_rating DESC
LIMIT 10
```

## Aggregates: one answer from many rows

count, avg, min, max collapse many rows into a single number. Without a GROUP BY the whole table becomes one row of totals.

```block query
SELECT count(*) AS games,
       round(avg(opponent_rating)) AS avg_opponent,
       max(player_rating) AS peak_rating
FROM games
WHERE rated
```

## GROUP BY: counting in buckets

GROUP BY collapses rows that share a value into one row per value: per opponent, per month, per opening. Aggregates then run inside each bucket.

```block query
SELECT opponent, count(*) AS games
FROM games
GROUP BY opponent
ORDER BY games DESC
LIMIT 10
```

## FILTER: conditional counting

A FILTER clause makes an aggregate count only rows that match a condition. Counting wins inside the same query that counts games gives you win-rate in one pass.

```block query
SELECT time_class,
       count(*) AS games,
       count(*) FILTER (WHERE result = 'win') AS wins,
       round(100.0 * count(*) FILTER (WHERE result = 'win') / count(*), 1) AS win_pct
FROM games
GROUP BY time_class
ORDER BY games DESC
```

## Window functions: comparing rows to neighbours

A window function reads other rows without collapsing them: lag() looks at the previous row. WITH names a sub-result so you can build in steps: first peak rating per month, then each month compared to the one before.

```block query
WITH monthly AS (
  SELECT month, max(player_rating) AS peak
  FROM games
  WHERE time_class = 'blitz' AND rated
  GROUP BY month
)
SELECT month, peak,
       peak - lag(peak) OVER (ORDER BY month) AS change
FROM monthly
ORDER BY month
```
