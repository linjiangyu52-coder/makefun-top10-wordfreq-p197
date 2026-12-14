// Fastest Top-10 Word Frequency Sprint in Node.
//
// Reads the single test file in /input/<id>.in (lowercase words a-z separated
// by whitespace) and writes the 10 most frequent words to /output/<id>.out,
// one per line as "<word> <count>", sorted by count descending and then by
// word lexicographically ascending. Fewer than 10 distinct words: all of them.
//
// Speed notes (measured on the public practice input, 1.37 MB / 209,644 words
// / 20,001 distinct): a Map keyed by sliced strings took ~46 ms per run, a
// byte-hash open-addressing table ~24 ms, and this packed-key table ~19 ms.
//
// How it works: each word of up to 11 letters is packed into one exact
// integer key in base 27 (digits 1..26, so no leading-zero ambiguity and
// 27^11 < 2^53, hence the key is lossless in a double and the word can be
// decoded back from it). Keys live in a Float64Array open-addressing hash
// table with linear probing; counts sit beside them in an Int32Array. The
// scan is a single pass over the raw Buffer: no string is allocated per word,
// and a repeat word costs one key comparison instead of a byte-by-byte check.
// Words longer than 11 letters (rare) fall back to a plain string Map. The
// table doubles and rehashes if the load factor passes 0.7, so inputs with a
// much higher distinct-word ratio than the practice file stay fast.

import { readdirSync, readFileSync, writeFileSync, mkdirSync } from 'node:fs';

const name = readdirSync('/input')[0];
const buf = readFileSync('/input/' + name);
const n = buf.length;

// Size the table from the input length: the practice file has about one
// distinct word per 68 bytes, so one slot per 32 bytes keeps the load near
// 0.5 there while staying cache-friendly; growth below covers denser inputs.
let cap = 1024;
while (cap < n / 32 && cap < (1 << 22)) cap *= 2;
let mask = cap - 1;
let keys = new Float64Array(cap); // 0 = empty slot; real keys are >= 1
let cnts = new Int32Array(cap);
const longWords = new Map(); // words of 12+ letters, keyed by the string
let distinct = 0;

function grow() {
  const oldKeys = keys;
  const oldCnts = cnts;
  cap *= 2;
  mask = cap - 1;
  keys = new Float64Array(cap);
  cnts = new Int32Array(cap);
  for (let i = 0; i < oldKeys.length; i++) {
    const k = oldKeys[i];
    if (k === 0) continue;
    let idx = Math.imul(k | 0, 0x9e3779b1) & mask;
    while (keys[idx] !== 0) idx = (idx + 1) & mask;
    keys[idx] = k;
    cnts[idx] = oldCnts[i];
  }
}

// Single scan: accumulate the packed key while inside a word, commit it to
// the table at each whitespace byte (and once more for a trailing word via
// the sentinel iteration at i === n).
let start = -1;
let key = 0;
for (let i = 0; i <= n; i++) {
  const c = i < n ? buf[i] : 32;
  if (c > 32) {
    if (start < 0) {
      start = i;
      key = 0;
    }
    key = key * 27 + (c - 96); // 'a' -> 1 ... 'z' -> 26
  } else if (start >= 0) {
    if (i - start > 11) {
      const word = buf.toString('latin1', start, i);
      longWords.set(word, (longWords.get(word) || 0) + 1);
    } else {
      let idx = Math.imul(key | 0, 0x9e3779b1) & mask;
      for (;;) {
        const existing = keys[idx];
        if (existing === 0) {
          keys[idx] = key;
          cnts[idx] = 1;
          distinct++;
          if (distinct * 10 > cap * 7 && cap < (1 << 23)) grow();
          break;
        }
        if (existing === key) {
          cnts[idx]++;
          break;
        }
        idx = (idx + 1) & mask;
      }
    }
    start = -1;
  }
}

// Decode a packed key back into its word (digits come out least-significant
// first, i.e. last letter first, so build the string backwards).
function decode(k) {
  let word = '';
  while (k > 0) {
    const digit = k % 27;
    word = String.fromCharCode(96 + digit) + word;
    k = (k - digit) / 27;
  }
  return word;
}

// Keep the best 10 seen so far, sorted by count descending then word
// ascending. A candidate only needs its word decoded when it can actually
// enter the list: strictly above the current 10th count, or tied with it
// (where the lexicographic tie-break decides).
const topWords = [];
const topCounts = [];
function consider(word, count) {
  const size = topWords.length;
  if (size === 10) {
    const worstCount = topCounts[9];
    if (count < worstCount) return;
    if (count === worstCount && word >= topWords[9]) return;
  }
  let pos = size < 10 ? size : 9;
  while (pos > 0) {
    const prevCount = topCounts[pos - 1];
    if (prevCount > count) break;
    if (prevCount === count && topWords[pos - 1] < word) break;
    pos--;
  }
  topWords.splice(pos, 0, word);
  topCounts.splice(pos, 0, count);
  if (topWords.length > 10) {
    topWords.length = 10;
    topCounts.length = 10;
  }
}

for (let i = 0; i < cap; i++) {
  const count = cnts[i];
  if (count === 0) continue;
  if (topCounts.length === 10 && count < topCounts[9]) continue;
  consider(decode(keys[i]), count);
}
for (const [word, count] of longWords) consider(word, count);

let out = '';
for (let i = 0; i < topWords.length; i++) {
  out += topWords[i] + ' ' + topCounts[i] + '\n';
}

const outPath = '/output/' + name.replace(/\.in$/, '') + '.out';
try {
  writeFileSync(outPath, out);
} catch {
  mkdirSync('/output', { recursive: true });
  writeFileSync(outPath, out);
}
