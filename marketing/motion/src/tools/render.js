// Frame-exact render of a kinetic HTML: seeks window.__timelines.main and pipes frames to ffmpeg.
// Usage: node render.js page.html out.mp4 [--start 0.3] [--fps 30] [--snap 1,5,9 sheet.jpg] [--cues cues.json]
const { chromium } = require('playwright');
const { spawn } = require('child_process');
const path = require('path'), fs = require('fs');
const args = process.argv.slice(2), opt = k => { const i = args.indexOf(k); return i < 0 ? null : args[i + 1]; };
const page = path.resolve(args[0]), out = args[1];
const START = +(opt('--start') || 0), FPS = +(opt('--fps') || 30);
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 400, height: 400 } });
  await p.goto('file://' + page);
  await p.waitForFunction(() => !!(window.__timelines && window.__timelines.main));
  const { w, h, dur, cues } = await p.evaluate(() => ({ w: +document.getElementById('root').style.width.replace('px', ''), h: +document.getElementById('root').style.height.replace('px', ''), dur: window.__duration, cues: window.__cues }));
  await p.setViewportSize({ width: w, height: h });
  await p.evaluate(() => { document.getElementById('ui').style.display = 'none'; const s = document.getElementById('stage'); s.style.transform = 'none'; });
  await p.evaluate(() => document.fonts.ready.then(() => 1));
  if (opt('--cues')) fs.writeFileSync(opt('--cues'), JSON.stringify({ duration: +(dur - START).toFixed(3), cues: cues.map(([t, k]) => [+(t - START).toFixed(3), k]).filter(c => c[0] >= -0.05) }));
  const seek = t => p.evaluate(x => { window.__timelines.main.seek(x, false); return 1; }, t);
  const snap = opt('--snap');
  if (snap) {
    const ts = snap.split(',').map(Number), dir = out + '.d'; fs.mkdirSync(dir, { recursive: true });
    for (const [i, t] of ts.entries()) { await seek(t); await p.waitForTimeout(30); await p.screenshot({ path: `${dir}/${String(i).padStart(3, '0')}.png` }); }
    console.log('snapped', ts.length, 'dur', dur.toFixed(2)); await b.close(); return;
  }
  const n = Math.round((dur - START) * FPS);
  const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', String(FPS), '-c:v', 'png', '-i', '-', '-c:v', 'libx264', '-preset', 'medium', '-crf', '18', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', out], { stdio: ['pipe', 'inherit', 'inherit'] });
  for (let i = 0; i < n; i++) {
    await seek(START + i / FPS);
    const buf = await p.screenshot({ type: 'png' });
    if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once('drain', r));
  }
  ff.stdin.end(); await new Promise(r => ff.on('close', r));
  console.log(out, n, 'frames', ((dur - START)).toFixed(2), 's');
  await b.close();
})();
