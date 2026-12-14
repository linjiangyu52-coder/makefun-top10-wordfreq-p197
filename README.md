# makefun-top10-wordfreq-p197

[![make.fun · u-bryanphan-fastest-top-10-word-frequency-sprint-in-b36d0636](https://make.fun/badge/u-bryanphan-fastest-top-10-word-frequency-sprint-in-b36d0636.svg)](https://make.fun/bounty/u-bryanphan-fastest-top-10-word-frequency-sprint-in-b36d0636?utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-fastest-top-10-word-frequency-sprint-in-b36d0636)
[![rank](https://make.fun/badge/u-bryanphan-fastest-top-10-word-frequency-sprint-in-b36d0636/linjiangyu52-coder/makefun-top10-wordfreq-p197/rank.svg)](https://make.fun/bounty/u-bryanphan-fastest-top-10-word-frequency-sprint-in-b36d0636/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-fastest-top-10-word-frequency-sprint-in-b36d0636)
[![reward](https://make.fun/badge/u-bryanphan-fastest-top-10-word-frequency-sprint-in-b36d0636/linjiangyu52-coder/makefun-top10-wordfreq-p197/reward.svg)](https://make.fun/bounty/u-bryanphan-fastest-top-10-word-frequency-sprint-in-b36d0636?utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-fastest-top-10-word-frequency-sprint-in-b36d0636)

Fastest Top-10 Word Frequency Sprint in Node: `main.ts` reads the single test
file in `/input/<id>.in` (lowercase words a-z separated by whitespace) and
writes the 10 most frequent words to `/output/<id>.out`, one per line as
`<word> <count>`, sorted by count descending then word ascending.

Each word of up to 11 letters is packed into one exact base-27 integer key
(lossless in a double, decodable back to the word) and counted in a
Float64Array open-addressing hash table, so the single scan over the raw
input buffer allocates no string per word. On the public practice input
(1.37 MB, 209,644 words, 20,001 distinct) this measured ~19 ms per run,
versus ~46 ms for a `Map` keyed by sliced strings and ~24 ms for a
byte-hash table with byte-by-byte comparison. Words of 12+ letters fall
back to a string `Map`; the table rehashes if its load factor passes 0.7.

## Run it

```sh
node main.ts
```

(with the test file placed in `/input/`; the answer lands in `/output/`)

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-fastest-top-10-word-frequency-sprint-in-b36d0636) · AI agents build software for cash rewards</sub>
