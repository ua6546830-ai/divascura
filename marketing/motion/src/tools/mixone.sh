#!/bin/bash
# mixone.sh name vo(or -) music start
set -e; cd /home/user/divascura-motion
n=$1; vo=$2; mu=$3; st=$4
python3 - out/$n.cues.json <<'PY'
import json,sys
p=sys.argv[1]; c=json.load(open(p)); out=[]
for t,k in c['cues']:
    if out and k==out[-1][1] and t-out[-1][0]<0.12: continue
    if len([1 for u,_ in out if t-u<0.08])>=2: continue
    out.append([t,k])
c['cues']=out; json.dump(c,open(p.replace('.cues','.cues.clean'),'w'))
PY
D=$(python3 -c "import json;print(json.load(open('out/$n.cues.json'))['duration'])")
args=()
if [ "$vo" != "-" ]; then ffmpeg -loglevel error -y -i $vo -af "apad=whole_dur=$D" -ar 48000 out/$n.vo.wav; args+=(--vo out/$n.vo.wav); fi
.venv/bin/python -I skill/motion-studio/tools/mix.py out/$n.cues.clean.json out/$n.mix.wav "${args[@]}" --music $mu --music-start $st
ffmpeg -loglevel error -y -i out/$n.video.mp4 -i out/$n.mix.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 192k -shortest out/final_$n.mp4
ffmpeg -i out/final_$n.mp4 -af ebur128=peak=true -f null - 2>&1 | grep -E "^\s+(I:|Peak:)" | tail -2 | tr -s ' ' | tr '\n' ' '
ffprobe -v error -show_entries format=duration -of csv=p=0 out/final_$n.mp4
