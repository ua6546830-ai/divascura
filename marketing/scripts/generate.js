// Renders the marketing PNGs in marketing/. Run from the repo root: npm i --no-save qrcode playwright && node marketing/scripts/generate.js
// Optional: LIVE_URL=https://your-app.vercel.app node marketing/scripts/generate.js (puts the live link in the QR codes)
const { chromium } = require('playwright');
const QR = require('qrcode');
const fs = require('fs'), path = require('path');
const F = path.resolve(__dirname, '../../node_modules/@fontsource');
const SH = path.resolve(__dirname, '../screens');
const REPO = 'github.com/ua6546830-ai/divascura';
const LIVE = process.env.LIVE_URL || '';
const OUT = path.resolve(__dirname, '..');
const C = { ivory:'#F3EFE4', ink:'#20352E', sage:'#E5EAE0', green:'#638477', copper:'#A76C4B', gold:'#D5B76A', dgold:'#8C7230', stone:'#77796F' };

const css = `
@font-face{font-family:DM;src:url(file://${F}/dm-serif-display/files/dm-serif-display-latin-400-normal.woff2)}
@font-face{font-family:MR;font-weight:400;src:url(file://${F}/manrope/files/manrope-latin-400-normal.woff2)}
@font-face{font-family:MR;font-weight:700;src:url(file://${F}/manrope/files/manrope-latin-700-normal.woff2)}
@font-face{font-family:MR;font-weight:800;src:url(file://${F}/manrope/files/manrope-latin-800-normal.woff2)}
*{box-sizing:border-box;margin:0;padding:0}
body{font-family:MR;color:${C.ink};background:${C.ivory};overflow:hidden;position:relative}
.dark{background:${C.ink};color:${C.ivory}} .sage{background:${C.sage}}
.serif{font-family:DM;font-weight:400;letter-spacing:-.01em;line-height:1.04}
.k{font-weight:800;letter-spacing:.16em;text-transform:uppercase;color:${C.copper}}
.dark .k{color:${C.gold}}
.st{color:${C.stone}} .dark .st{color:#C9CCBF}
.chip{display:inline-block;border:2px solid currentColor;border-radius:999px;font-weight:800;letter-spacing:.12em;text-transform:uppercase}
.phone{border-radius:56px;background:#121e1a;padding:14px;box-shadow:0 40px 80px -30px rgba(20,35,30,.55)}
.phone img{display:block;width:100%;border-radius:44px}
.abs{position:absolute}
.wm{display:flex;align-items:center;gap:.35em;font-family:DM}
`;
const mark = (w, col) => `<svg width="${w}" height="${w*0.55}" viewBox="0 0 64 35"><path d="M2 5 C16 5 22 17 34 17.5" stroke="${C.gold}" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M2 30 L8 24 L12 29 L17 21 L22 26 C26 21 30 18 34 17.5" stroke="${C.green}" stroke-width="4" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M34 17.5 H62" stroke="${col}" stroke-width="4" stroke-linecap="round"/></svg>`;
const wordmark = (size, col = C.ink) => `<div class="wm" style="font-size:${size}px;color:${col}">${mark(size*1.3, col)}<span>DiVascura</span></div>`;
// big converge motif: glucose (gold curve) + BP (green zigzag) merge into a single line
function converge(w, h, line = C.ink, sw = 5) {
  const mx = w*0.55, my = h*0.5;
  let g = ''; for (let x = 0; x <= mx; x += w/40) { const t = x/mx; g += `${g?'L':'M'}${x} ${my + (h*0.32*Math.cos(t*Math.PI*1.6)*(1-t)) - h*0.0} `; }
  let b = ''; for (let i = 0, x = 0; x <= mx; i++, x += w/26) { const t = x/mx; const amp = h*0.14*(1-t); b += `${b?'L':'M'}${x} ${my + h*0.3*(1-t) + (i%2 ? -amp : amp*0.3)} `; }
  return `<svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" style="overflow:visible"><path d="${g}L${mx} ${my}" stroke="${C.gold}" stroke-width="${sw}" fill="none" stroke-linejoin="round" stroke-linecap="round"/><path d="${b}L${mx} ${my}" stroke="${C.green}" stroke-width="${sw}" fill="none" stroke-linejoin="round" stroke-linecap="round"/><path d="M${mx} ${my} H${w}" stroke="${line}" stroke-width="${sw}" stroke-linecap="round"/><circle cx="${mx}" cy="${my}" r="${sw*2.6}" fill="${line === C.ink ? C.ivory : C.ink}" stroke="${C.copper}" stroke-width="${sw*0.9}"/><circle cx="${mx}" cy="${my}" r="${sw*1}" fill="${C.copper}"/></svg>`;
}
const phone = (img, w) => `<div class="phone" style="width:${w}px"><img src="file://${SH}/${img}.png"></div>`;
const foot = (sz, dark) => `<div class="abs" style="left:${sz}px;right:${sz}px;bottom:${sz*0.7}px;display:flex;justify-content:space-between;font-size:17px;font-weight:700;letter-spacing:.08em" class="st"><span style="color:${dark?'#C9CCBF':C.stone}">CONCEPT MVP · SIMULATED DATA · NOT A MEDICAL DEVICE</span><span style="color:${dark?'#C9CCBF':C.stone}">${REPO}</span></div>`;

const pages = [];
const add = (name, w, h, body, cls = '') => pages.push({ name, w, h, html: `<!doctype html><html><head><meta charset="utf-8"><style>${css}</style></head><body class="${cls}" style="width:${w}px;height:${h}px">${body}</body></html>` });

(async () => {
  const qrRepo = await QR.toString('https://' + REPO, { type: 'svg', margin: 0, color: { dark: C.ink, light: '#0000' } });
  const qrLive = LIVE ? await QR.toString(LIVE, { type: 'svg', margin: 0, color: { dark: C.ink, light: '#0000' } }) : qrRepo;
  const qrLabel = LIVE ? LIVE.replace('https://','') : REPO;

  // ---------- LinkedIn banner 1584x396 ----------
  add('01_linkedin-banner_1584x396', 1584, 396, `
    <div class="abs" style="left:430px;top:58px">${wordmark(34)}
      <div class="serif" style="font-size:56px;margin-top:22px">Chronic care needs continuity.</div>
      <div class="st" style="font-size:22px;margin-top:14px">Diabetes + hypertension · one record · patient, caregiver, doctor · safety-first AI</div></div>
    <div class="abs" style="right:-20px;top:150px">${converge(330, 150, C.ink, 4)}</div>
    <div class="abs k" style="left:430px;bottom:34px;font-size:14px">Working MVP · HealthaCon 2026 · ${REPO}</div>`);

  // ---------- X / Twitter header 1500x500 ----------
  add('02_x-header_1500x500', 1500, 500, `
    <div class="abs" style="left:80px;top:150px">${wordmark(34, C.ivory)}
      <div class="serif" style="font-size:66px;margin-top:22px">From disconnected conversations<br>to continuous care.</div></div>
    <div class="abs" style="right:-30px;top:120px">${converge(470, 260, C.ivory)}</div>
    <div class="abs k" style="left:80px;bottom:42px;font-size:15px">Working MVP · simulated data · ${REPO}</div>`, 'dark');

  // ---------- GitHub social preview 1280x640 ----------
  add('03_github-social-preview_1280x640', 1280, 640, `
    <div class="abs" style="left:80px;top:80px">${wordmark(40)}</div>
    <div class="abs" style="left:80px;top:190px;width:640px">
      <div class="serif" style="font-size:64px">One record. Two conditions. Three portals.</div>
      <div class="st" style="font-size:24px;margin-top:22px;line-height:1.45">Open-source MVP for connected diabetes and hypertension care, with a safety-first AI agent in English, Urdu and Roman Urdu.</div>
      <div style="margin-top:28px;display:flex;gap:12px;font-size:15px;color:${C.green}">${['Next.js','TypeScript','Claude AI agent','36 tests','MIT'].map(t=>`<span class="chip" style="padding:8px 16px">${t}</span>`).join('')}</div></div>
    <div class="abs" style="right:80px;top:70px;transform:rotate(3deg)">${phone('m-patient', 300)}</div>`);

  // ---------- LinkedIn post square 1200x1200 ----------
  add('04_linkedin-post_1200x1200', 1200, 1200, `
    <div class="abs" style="left:90px;top:90px">${wordmark(36)}</div>
    <div class="abs k" style="right:90px;top:100px;font-size:18px">HealthaCon 2026</div>
    <div class="abs" style="left:90px;top:220px;width:560px">
      <div class="k" style="font-size:20px">I built a working MVP</div>
      <div class="serif" style="font-size:84px;margin-top:20px">Chronic care needs continuity.</div>
      <div class="st" style="font-size:28px;margin-top:28px;line-height:1.45">DiVascura connects diabetes and hypertension care in one record, for the patient, the family and the doctor.</div>
      <div style="margin-top:42px;display:grid;gap:18px;font-size:25px;font-weight:700">
        ${['Glucose + BP, one shared record','Consented caregiver alerts','Doctor trends, gaps & AI summary','AI agent in English · اردو · Roman Urdu'].map(t=>`<div style="display:flex;gap:16px;align-items:center"><span style="width:14px;height:14px;border-radius:50%;background:${C.copper};flex:none"></span>${t}</div>`).join('')}</div></div>
    <div class="abs" style="right:70px;top:230px;transform:rotate(4deg)">${phone('m-patient', 360)}</div>
    ${foot(90)}`);

  // ---------- LinkedIn post landscape 1200x627 ----------
  add('05_linkedin-link_1200x627', 1200, 627, `
    <div class="abs" style="left:70px;top:64px">${wordmark(30, C.ivory)}</div>
    <div class="abs" style="left:70px;top:160px;width:600px">
      <div class="serif" style="font-size:62px">Diabetes + hypertension.<br>One connected record.</div>
      <div class="st" style="font-size:22px;margin-top:22px;line-height:1.45">Patient · caregiver · doctor portals, with a safety-first AI agent. Open-source MVP, simulated data.</div>
      <div class="k" style="font-size:15px;margin-top:34px">${REPO}</div></div>
    <div class="abs" style="right:300px;top:90px;transform:rotate(-4deg)">${phone('m-caregiver', 250)}</div>
    <div class="abs" style="right:60px;top:60px;transform:rotate(4deg)">${phone('m-doctor', 250)}</div>`, 'dark');

  // ---------- Instagram carousel 1080x1350 ----------
  const N = 8;
  const igHead = (i, dark) => `<div class="abs" style="left:80px;top:72px">${wordmark(30, dark ? C.ivory : C.ink)}</div><div class="abs" style="right:80px;top:80px;font-size:20px;font-weight:800;letter-spacing:.14em;color:${dark?C.gold:C.copper}">${String(i).padStart(2,'0')} / ${String(N).padStart(2,'0')}</div>`;
  const swipe = (dark) => `<div class="abs" style="right:80px;bottom:62px;font-size:22px;font-weight:800;letter-spacing:.12em;color:${dark?C.gold:C.copper}">SWIPE →</div>`;
  const igFoot = (dark) => `<div class="abs" style="left:80px;bottom:66px;font-size:17px;font-weight:700;letter-spacing:.08em;color:${dark?'#C9CCBF':C.stone}">CONCEPT MVP · SIMULATED DATA</div>`;
  const ig = (i, body, cls = '') => add(`06_instagram-carousel-${String(i).padStart(2,'0')}_1080x1350`, 1080, 1350, igHead(i, cls === 'dark') + body + igFoot(cls === 'dark') + (i < N ? swipe(cls === 'dark') : ''), cls);

  ig(1, `<div class="abs" style="left:80px;top:250px;width:920px">
      <div class="k" style="font-size:22px">Diabetes + hypertension</div>
      <div class="serif" style="font-size:120px;margin-top:26px">Chronic care needs continuity.</div>
      <div class="st" style="font-size:34px;margin-top:34px;line-height:1.4">Not more advice. A system that keeps going between visits.</div></div>
    <div class="abs" style="left:0;bottom:200px">${converge(1080, 300, C.ivory, 7)}</div>`, 'dark');

  ig(2, `<div class="abs" style="left:80px;top:220px;width:920px">
      <div class="k" style="font-size:22px">The problem in Pakistan</div>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:50px;margin-top:50px">
        <div><div class="serif" style="font-size:150px;color:${C.dgold}">31.4%</div><div style="font-size:30px;font-weight:700;margin-top:10px;line-height:1.3">of adults live with diabetes¹</div><div class="st" style="font-size:24px;margin-top:10px">Highest prevalence in the world</div></div>
        <div><div class="serif" style="font-size:150px;color:${C.green}">1 in 8</div><div style="font-size:30px;font-weight:700;margin-top:10px;line-height:1.3">people with hypertension have it controlled²</div><div class="st" style="font-size:24px;margin-top:10px">About 42% of adults 30–79 have it</div></div></div>
      <div class="serif" style="font-size:52px;margin-top:90px;line-height:1.15">Often in the same patient. Always in need of continuity.</div>
      <div class="st" style="font-size:18px;margin-top:40px">1 IDF Diabetes Atlas, 11th ed. (2025), adults 20–79. 2 WHO hypertension country profile, Pakistan (2025).</div></div>`);

  ig(3, `<div class="abs" style="left:80px;top:220px;width:920px">
      <div class="k" style="font-size:22px">Where care breaks</div>
      <div class="serif" style="font-size:86px;margin-top:24px">The gap is between advice and follow-through.</div>
      <div style="margin-top:70px;display:grid;gap:44px">
        ${[['01','Episodic','Help arrives in moments: a visit, a call, a chat.'],['02','Fragmented','Readings, prescriptions and notes live in different places.'],['03','Unfollowed','Follow-up depends on memory. Families hear only in a crisis.']].map(([n,t,d])=>`<div style="display:grid;grid-template-columns:110px 1fr;align-items:start;border-top:2px solid #cfcbbd;padding-top:28px"><div class="serif" style="font-size:60px;color:${C.copper}">${n}</div><div><div style="font-size:38px;font-weight:800">${t}</div><div class="st" style="font-size:28px;margin-top:8px;line-height:1.35">${d}</div></div></div>`).join('')}</div></div>`, 'sage');

  ig(4, `<div class="abs" style="left:80px;top:200px;width:460px">
      <div class="k" style="font-size:22px">For the patient</div>
      <div class="serif" style="font-size:84px;margin-top:24px">Sugar, BP and medicines in one place.</div>
      <div class="st" style="font-size:28px;margin-top:30px;line-height:1.4">Log a reading and get instant, guideline-based feedback (ISH 2020, ADA). Trends, time in range, adherence and a printable report.</div></div>
    <div class="abs" style="right:70px;top:210px;transform:rotate(3deg)">${phone('m-patient', 430)}</div>`);

  ig(5, `<div class="abs" style="left:80px;top:200px;width:460px">
      <div class="k" style="font-size:22px">For the family</div>
      <div class="serif" style="font-size:84px;margin-top:24px">Peace of mind, without hovering.</div>
      <div class="st" style="font-size:28px;margin-top:30px;line-height:1.4">With the patient's consent, a caregiver is alerted only when a reading, dose or visit is missed, or a value is urgent.</div></div>
    <div class="abs" style="right:70px;top:210px;transform:rotate(3deg)">${phone('m-caregiver', 430)}</div>`, 'sage');

  ig(6, `<div class="abs" style="left:80px;top:200px;width:460px">
      <div class="k" style="font-size:22px">For the doctor</div>
      <div class="serif" style="font-size:84px;margin-top:24px">Not a snapshot. The whole story.</div>
      <div class="st" style="font-size:28px;margin-top:30px;line-height:1.4">Combined BP and glucose trends, monitoring gaps, adherence, a worklist by priority and an AI pre-visit summary.</div></div>
    <div class="abs" style="right:70px;top:210px;transform:rotate(3deg)">${phone('m-doctor', 430)}</div>`);

  ig(7, `<div class="abs" style="left:80px;top:200px;width:470px">
      <div class="k" style="font-size:22px">The AI agent</div>
      <div class="serif" style="font-size:80px;margin-top:24px">Answers from her record, not a fixed FAQ.</div>
      <div class="st" style="font-size:27px;margin-top:30px;line-height:1.4">English · اردو · Roman Urdu. Safety rules run first: emergencies get fixed 1122 advice, dose changes go to the doctor.</div>
      <div style="font-size:24px;font-weight:800;margin-top:30px;color:${C.gold}">No diagnosis. No prescribing.</div></div>
    <div class="abs" style="right:60px;top:200px;transform:rotate(3deg)">${phone('m-assistant', 420)}</div>`, 'dark');

  ig(8, `<div class="abs" style="left:80px;top:210px;width:920px">
      <div class="k" style="font-size:22px">Built, open and honest</div>
      <div class="serif" style="font-size:100px;margin-top:24px">Try the working MVP.</div>
      <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:24px;margin-top:56px">
        ${[['2','care modules'],['3','connected portals'],['36','automated tests']].map(([n,t])=>`<div style="border-top:3px solid ${C.copper};padding-top:20px"><div class="serif" style="font-size:96px">${n}</div><div class="st" style="font-size:26px">${t}</div></div>`).join('')}</div>
      <div style="display:flex;gap:44px;align-items:center;margin-top:70px">
        <div style="width:230px;height:230px">${qrLive.replace('<svg','<svg width="230" height="230"')}</div>
        <div><div style="font-size:30px;font-weight:800">Scan to open</div><div class="st" style="font-size:24px;margin-top:10px">${qrLabel}</div><div style="font-size:24px;margin-top:22px;font-weight:700;color:${C.copper}">Follow along · HealthaCon 2026</div></div></div></div>`);

  // ---------- Instagram / LinkedIn story 1080x1920 ----------
  add('07_story_1080x1920', 1080, 1920, `
    <div class="abs" style="left:90px;top:140px">${wordmark(40, C.ivory)}</div>
    <div class="abs" style="left:90px;top:300px;width:900px">
      <div class="k" style="font-size:24px">New · Working MVP</div>
      <div class="serif" style="font-size:110px;margin-top:24px">One record for diabetes and BP.</div>
      <div class="st" style="font-size:34px;margin-top:30px;line-height:1.4">Patient · family · doctor, with a safety-first AI agent.</div></div>
    <div class="abs" style="left:50%;top:800px;transform:translateX(-50%) rotate(-2deg)">${phone('m-assistant', 380)}</div>
    <div class="abs" style="left:90px;right:90px;bottom:120px;text-align:center"><div style="font-size:30px;font-weight:800;color:${C.gold}">LINK IN BIO</div><div class="st" style="font-size:22px;margin-top:10px">${qrLabel} · simulated data</div></div>`, 'dark');

  // ---------- Poster A4 @150dpi 1240x1754 ----------
  add('08_poster-A4_1240x1754', 1240, 1754, `
    <div class="abs" style="left:100px;top:100px">${wordmark(44)}</div>
    <div class="abs k" style="right:100px;top:116px;font-size:20px">HealthaCon 2026</div>
    <div class="abs" style="left:100px;top:250px;width:1040px">
      <div class="serif" style="font-size:118px">Chronic care needs continuity.</div>
      <div class="st" style="font-size:34px;margin-top:30px;line-height:1.4;width:900px">An AI-assisted connected care platform for diabetes and hypertension: one record, three portals, safety first.</div></div>
    <div class="abs" style="left:0;top:640px">${converge(1240, 160, C.ink, 6)}</div>
    <div class="abs" style="left:200px;top:850px;display:flex;gap:60px">
      ${['m-patient','m-caregiver','m-doctor'].map((p,i)=>`<div style="text-align:center">${phone(p, 240)}<div class="k" style="font-size:18px;margin-top:22px">${['Patient','Caregiver','Doctor'][i]}</div></div>`).join('')}</div>
    <div class="abs" style="left:100px;right:100px;bottom:90px;display:flex;justify-content:space-between;align-items:flex-end">
      <div><div style="font-size:28px;font-weight:800">Uzair Ahmad</div><div class="st" style="font-size:22px;margin-top:6px">Pharm.D Candidate · FUUAST, Karachi</div><div class="st" style="font-size:18px;margin-top:18px">Concept MVP · simulated data · not a medical device · no endorsement implied</div></div>
      <div style="display:flex;gap:22px;align-items:center"><div style="text-align:right"><div style="font-size:22px;font-weight:800">Scan to try</div><div class="st" style="font-size:17px;margin-top:6px">${qrLabel}</div></div><div style="width:170px;height:170px">${qrLive.replace('<svg','<svg width="170" height="170"')}</div></div></div>`);

  fs.mkdirSync(OUT, { recursive: true });
  const b = await chromium.launch();
  for (const pg of pages) {
    const ctx = await b.newContext({ viewport: { width: pg.w, height: pg.h }, deviceScaleFactor: 1 });
    const p = await ctx.newPage();
    fs.writeFileSync(`${OUT}/.tmp.html`, pg.html);
    await p.goto(`file://${OUT}/.tmp.html`); await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(300);
    await p.screenshot({ path: `${OUT}/${pg.name}.png` }); await ctx.close();
  }
  await b.close(); console.log(pages.length, 'rendered');
})();
