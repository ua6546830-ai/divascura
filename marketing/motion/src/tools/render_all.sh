#!/bin/bash
set -e
cd /home/user/divascura-motion/comp
export NODE_PATH=/opt/node-tools/node_modules
for x in reel reel45 film demo916 demo169; do
  node ../tools/render.js $x.html ../out/$x.video.mp4 --start 0.3 --cues ../out/$x.cues.json
done
echo ALLDONE
