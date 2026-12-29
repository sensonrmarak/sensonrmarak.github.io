#!/bin/bash
# Join the 26 BGMI scenes (19 s each, logo already composited in-scene) into the full documentary.
set -e
cd "$(dirname "$0")/.."
D=out/bgmi
: > $D/list.txt; for n in $(seq -w 1 26); do echo "file 's$n.mp4'" >> $D/list.txt; done
ffmpeg -y -loglevel error -f concat -safe 0 -i $D/list.txt -c copy -movflags +faststart $D/bgmi_documentary_1080p60.mp4
ffprobe -v error -show_entries format=duration -of csv=p=0 $D/bgmi_documentary_1080p60.mp4
