#!/bin/bash
# encode rendered PNG frames -> 4K H.264 MP4 (24 fps, high quality, web-friendly)
# usage: encode.sh <framesDir> <out.mp4>
set -e
ffmpeg -y -hide_banner -loglevel error -framerate 24 -i "$1/f%04d.png" \
  -c:v libx264 -preset slow -crf 14 -profile:v high -level 5.1 -pix_fmt yuv420p \
  -color_primaries bt709 -color_trc bt709 -colorspace bt709 -movflags +faststart -r 24 "$2"
