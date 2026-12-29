#!/bin/bash
# regenerate src/ns/words.ts from whichever public/ns/sNN_words.json exist
cd "$(dirname "$0")/.."
{ echo "/* generated: per-scene narration word timings (Navier-Stokes documentary) */"
  ids=""
  for f in public/ns/s*_words.json; do n=$(basename $f | sed 's/s\([0-9]*\)_words.json/\1/'); echo "import w$n from \"../../public/ns/s${n}_words.json\";"; ids="$ids $n"; done
  echo "type W = { w: string; s: number; e: number }[];"
  echo -n "export const WORDS: Record<number, W> = {"
  for n in $ids; do echo -n " $((10#$n)): w$n.words,"; done
  echo " };"; } > src/ns/words.ts
