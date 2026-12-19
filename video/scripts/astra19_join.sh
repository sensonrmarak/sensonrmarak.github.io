#!/bin/bash
# Join the 4 s logo intro + the 24 light-mode scenes (19 s each, logo already composited in-scene) into the full documentary.
set -e
cd "$(dirname "$0")/.."
D=out/astra19
echo "file 'intro.mp4'" > $D/list.txt; for n in $(seq -w 1 24); do echo "file 's$n.mp4'" >> $D/list.txt; done
ffmpeg -y -loglevel error -f concat -safe 0 -i $D/list.txt -c copy -movflags +faststart $D/astra19_documentary_1080p60.mp4
ffprobe -v error -show_entries format=duration -of csv=p=0 $D/astra19_documentary_1080p60.mp4
