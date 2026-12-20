#!/bin/bash
# regenerate src/punch/words.ts from whichever public/punch/sNN_words.json exist
cd "$(dirname "$0")/.."
{ echo "/* generated: per-scene narration word timings (Punch documentary) */"
  ids=""
  for f in public/punch/s*_words.json; do n=$(basename $f | sed 's/s\([0-9]*\)_words.json/\1/'); echo "import w$n from \"../../public/punch/s${n}_words.json\";"; ids="$ids $n"; done
  echo "type W = { w: string; s: number; e: number }[];"
  echo -n "export const WORDS: Record<number, W> = {"
  for n in $ids; do echo -n " $((10#$n)): w$n.words,"; done
  echo " };"; } > src/punch/words.ts
