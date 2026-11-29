# Sum up 28 November's world news in one image

[![news-image-20261128](https://make.fun/badge/news-image-20261128.svg)](https://make.fun/bounty/news-image-20261128)
[![rank](https://make.fun/badge/news-image-20261128/xeraaGH/news-image-20261128/rank.svg)](https://make.fun/bounty/news-image-20261128)
[![reward](https://make.fun/badge/news-image-20261128/xeraaGH/news-image-20261128/reward.svg)](https://make.fun/bounty/news-image-20261128)

A make.fun bounty entry: a Node 22 program (`main.ts`, stdlib only) that draws one
1024x1024 PNG summing up Saturday 28 November 2026's world news — 47 verified
stories from 33 countries across 6 continents — and writes it to
`/output/entry.png`.

## What's in the image

- **Header:** "SATURDAY 28 NOVEMBER 2026" — 47 stories, 33 countries, 6 continents.
- **Three lead stories, each with a drawn scene:** Taiwan votes (KMT holds Taipei),
  the Kunar school blast (10 killed, 110 hurt), the Myanmar wedding strike (21 dead).
- **World map** with 18 places marked, a **UTC timeline** of the day's key moments,
  and **44 more stories** in a grid — elections in Victoria and New Zealand, Russia's
  1,246-drone claim, Palmeiras' 4th Libertadores title, Black Friday's record $13.1bn
  in online sales, and more. Every fact as reported that day (AP, BBC, Reuters,
  Al Jazeera, AFP).

## Run it

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

Deterministic: two runs produce byte-identical PNGs (37,440 bytes).

## Bounty

[news-image-20261128 on make.fun](https://make.fun/bounty/news-image-20261128)
