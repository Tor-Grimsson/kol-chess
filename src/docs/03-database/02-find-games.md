---
title: Find games
icon: search
---

One question per card. Try it, then change the one value the note points at.

## Games against one opponent

Swap the username. Names are case-sensitive: copy one as it appears in Browse.

```block query
SELECT played_at, opponent, opponent_rating, color, result, url
FROM games
WHERE opponent = 'DARTH-ZANE'
ORDER BY played_at DESC
```

## My wins as black

Swap 'black' ↔ 'white', or 'win' ↔ 'loss' / 'draw'.

```block query
SELECT played_at, opponent, opponent_rating, color, result, url
FROM games
WHERE color = 'black' AND result = 'win'
ORDER BY played_at DESC
LIMIT 50
```

## Games in one opening

eco is the chess.com opening URL, so match on a word inside it. ILIKE is LIKE ignoring case; % means "anything here". Swap the word.

```block query
SELECT played_at, opponent, opponent_rating, color, result, url
FROM games
WHERE eco ILIKE '%Scandinavian%'
ORDER BY played_at DESC
LIMIT 50
```

## Games in one month

month is text in YYYY-MM form. Swap the month. For a whole year, use month LIKE '2023-%'.

```block query
SELECT played_at, opponent, opponent_rating, color, result, url
FROM games
WHERE month = '2023-06'
ORDER BY played_at
```

## Games between two dates

played_at is a timestamp; plain date strings work with BETWEEN. Swap either end.

```block query
SELECT played_at, opponent, opponent_rating, color, result, url
FROM games
WHERE played_at BETWEEN '2024-01-01' AND '2024-03-31'
ORDER BY played_at
```

## Rated blitz against strong opponents

rated is true/false so it stands alone. Swap the rating floor or the time class ('bullet', 'rapid', 'daily').

```block query
SELECT played_at, opponent, opponent_rating, color, result, url
FROM games
WHERE rated AND time_class = 'blitz' AND opponent_rating >= 1800
ORDER BY opponent_rating DESC
LIMIT 50
```

## Upsets: wins over higher-rated opponents

Columns can be compared to each other, not just to values. The ORDER BY sorts by the size of the rating gap.

```block query
SELECT played_at, opponent, opponent_rating, color, result, url
FROM games
WHERE result = 'win' AND opponent_rating > player_rating
ORDER BY opponent_rating - player_rating DESC
LIMIT 50
```

## Stack the filters

Every condition above chains with AND. Drop a line to widen the net, add one to narrow it.

```block query
SELECT played_at, opponent, opponent_rating, color, result, url
FROM games
WHERE rated
  AND color = 'black'
  AND eco ILIKE '%Sicilian%'
  AND result = 'win'
  AND opponent_rating >= 1500
ORDER BY played_at DESC
```
