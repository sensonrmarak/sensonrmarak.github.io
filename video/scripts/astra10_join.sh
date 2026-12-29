#!/bin/bash
# Join the 24 rendered scenes into the 10-minute documentary and overlay the channel logo.
#   scripts/astra10_join.sh [logo.png]
# The logo-free master is kept, so a new logo only needs this script re-run (no scene re-render).
set -e
cd "$(dirname "$0")/.."
LOGO=${1:-public/astra10/brand/senson_logo_light.png}
D=out/astra10
: > $D/list.txt; for n in $(seq -w 1 24); do echo "file 's$n.mp4'" >> $D/list.txt; done
ffmpeg -y -loglevel error -f concat -safe 0 -i $D/list.txt -c copy $D/master_nologo.mp4
# logo: bottom-right inside the safe area, fades in after the cold-open title, out before the final fade to black
ffmpeg -y -loglevel error -i $D/master_nologo.mp4 -loop 1 -i "$LOGO" -filter_complex \
 "[1:v]format=rgba,scale=-1:140:flags=lanczos,colorchannelmixer=aa=0.92,fade=t=in:st=3:d=1:alpha=1,fade=t=out:st=597:d=1.5:alpha=1[lg];[0:v][lg]overlay=W-w-80:H-h-56:shortest=1[v]" \
 -map "[v]" -map 0:a -c:v libx264 -preset medium -crf 17 -pix_fmt yuv420p -r 60 -c:a copy -movflags +faststart $D/astra10_documentary_1080p60.mp4
ffprobe -v error -show_entries format=duration -of csv=p=0 $D/astra10_documentary_1080p60.mp4
