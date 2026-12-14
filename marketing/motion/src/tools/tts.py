# Kokoro TTS per line, concatenated with gaps. Usage: tts.py lines.json out_prefix voice
import json, sys, numpy as np, soundfile as sf
from kokoro import KPipeline
lines = json.load(open(sys.argv[1])); pre = sys.argv[2]; voice = sys.argv[3] if len(sys.argv) > 3 else 'am_michael'
pipe = KPipeline(lang_code='a')
sr = 24000; gap = np.zeros(int(sr * 0.22), dtype='float32'); out = [np.zeros(int(sr * 0.15), dtype='float32')]; spans = []
for i, L in enumerate(lines):
    chunks = [a for _, _, a in pipe(L, voice=voice, speed=float(__import__("os").environ.get("SPD","1.1")))]
    a = np.concatenate([np.asarray(c, dtype='float32') for c in chunks])
    nz = np.where(np.abs(a) > 0.01)[0]; a = a[max(0, nz[0] - 600): nz[-1] + 1200]
    s = sum(len(x) for x in out) / sr; out += [a, gap]; spans.append([round(s, 3), round(s + len(a) / sr, 3)])
sf.write(pre + '.wav', np.concatenate(out), sr)
json.dump(spans, open(pre + '.spans.json', 'w')); print(spans)
