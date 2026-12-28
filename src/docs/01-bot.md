---
title: How the bot works
label: The bot
icon: info
lede: A policy network trained on 27,200 games
---

## It predicts the move I would play

A neural network is shown a position and asked which move I play here, not which move is best. It was trained on every move I made in 27,200 chess.com games, and it is told my rating at the time, so the same network answers differently at 1200 and at 1900.

An opening book still handles the first few moves, because exact memorised lines beat a network in positions I have literally been in hundreds of times. Everything after that is the model. It used to be a generic engine at a fixed strength, and was nobody.

```block badges
974,566 training positions
2.36M parameters
```

## Every move I ever made becomes one training example

One sample per move *I* played: the position I faced, the move I chose, and my rating. Nothing consults an engine: the label is what I actually played, mistakes included, because the mistakes are the personality.

The old opening book read only the first 30 plies and threw away any position it had not seen twice, which kept 5.9% of what it observed. None of that applies to a network: a position reached once still teaches something, and move 40 teaches as much as move 4.

```block specs
Source: 106 monthly PGN files from chess.com, cached locally
Samples: 974,566, whole games, no ply cap, no minimum
By phase: middlegame 424,581, opening 321,997, endgame 227,988
Rating span: 1100–1900, every band populated (median 1584)
Built by: train/prepare.py, Python, ~140 lines
```

```block code
train/encoding.py
encode_board
```

The board becomes 18 planes of 8×8: one per piece type per colour, plus side to move, castling rights and en passant. It is written from the mover's point of view and mirrored when black moves, so the network only ever learns one perspective instead of two from half the data.

```block code
train/prepare.py
samples_from
```

## A residual tower, and the rating as an input plane

Chess is repetitive in space: a knight fork looks the same on b5 as on g5. A convolution learns that pattern once instead of sixty-four times, which is why this is a residual tower and not a stack of dense layers. It is the same shape Maia and Leela use.

The one addition is the rating. It is broadcast to a full plane and fed in at the stem, so every layer sees it. That is what lets one model cover the whole range rather than training eight of them, and it is what the strength setting on the play page actually controls.

```block code
train/model.py
Personality
```

```block specs
Shape: 6 residual blocks × 64 filters, Maia's tower, unshrunk
Parameters: {parameters}
Output: 1858 moves: every queen ray, knight jump and underpromotion
Why so small: it trains on a CPU here and downloads into a phone
```

## Predict my move, and split so the score is honest

Cross-entropy against the move I played. The part that takes discipline is not the loop but the split: dividing moves at random puts the same game's opening on both sides of the fence, and the model scores well by recognising positions it was trained on. Whole games are held out instead.

```block code
train/finetune.py
split_by_game
```

The metric is move-match: of my held-out moves, how many does the model pick. It is used because loss going down only proves the optimiser works. The number to beat is guessing my single most common move every time.

```block code
train/finetune.py
move_match
```

## The scoreboard, from the last real run

```block scoreboard
Move match: {move-match} of my held-out moves picked exactly
Top-3: {top-3}, my move is in the model's top three
Baseline: {baseline}, always guessing my most common move
Lift over baseline: {lift}
Held out: whole games, never seen in training
Rating actually used: {rating-used}
Trained for: {trained-for}
```

The rating row is there because nothing in the training forces the network to use that plane: it is free to ignore it and be one strength wearing eight labels. So it is measured on real positions rather than asserted, and the number ships whatever it says.

Published Maia models reach roughly 50% move-match against a whole rating population. This one is aimed at a single player on a fraction of the data and trained on a CPU, so it is measured against the honest baseline above rather than against that headline.

## It reproduces my repertoire, unprompted

The strongest thing on this page, and the cheapest to check. The network was never shown the opening book. It only ever saw board planes and the move I played. If it independently arrives at my repertoire, it has learned *me* rather than learned chess.

```block repertoire
First move: {first-move}
After 1.e4 e5: {after-e4-e5}
My book says: e4 13,391× vs d4 99×, then f4 3,748×, the King's Gambit
```

## Exported to ONNX, and nothing leaves the machine

The trained weights go out as ONNX and run through onnxruntime-web. No server, no API: the same property the rest of this app has. The model only downloads when a game actually needs a move out of book.

```block specs
Runtime: onnxruntime-web, wasm backend
Model: {model-file}
Legal moves: masked before the softmax, a policy head does not know the rules
Export check: train/export.py fails if ONNX and PyTorch disagree
```

The riskiest seam in the whole thing is that the board is encoded twice: by Python for training and by JavaScript at play time. A mismatch throws no error; the model simply receives a position from a world it never saw. So the move list is exported rather than re-derived, and a test checks the JavaScript encoder against planes generated by the Python one, plane by plane. It has already caught one: en passant, where the two chess libraries disagree on 8% of positions.

## The honest limits

**The masters have no model.** Fischer and the rest are still opening books and an engine: there is no archive of their moves at nine different ratings to train on, and 800 games is not 27,200.

**It has no idea whether it is winning.** There is a policy head and no value head: it predicts the move I would play, not the move that wins. In a lost position it plays what I play in lost positions, which is the point, but it cannot tell you that.

**It was trained on a CPU.** Six blocks of 64 filters on an Intel iMac with no usable GPU. A larger tower on real hardware would score better; this is what fits.

**The years are lopsided.** 2017 contributes 8,984 games and 2022 contributes 382, so it knows early me far better than recent me.

## Ongoing, and openly unfinished

The book is still there for the opening and the think-time still comes from my real clocks. What changed is everything after move three, which used to be a stranger.

```block status
Book: {positions} positions, {games} games
Model: {model}
```

### Everything here is checkable

[Four Python files in train/](https://github.com/Tor-Grimsson/kol-chess), one inference module in src/play/. The code on this page is imported from those files, not copied.
