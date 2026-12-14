// "Why I built DiVascura as a web app": 9-slide carousel, 1080x1350, for Instagram and LinkedIn.
// Run from the repo root: npm i --no-save qrcode playwright && node marketing/scripts/carousel-webapp.js
// Figures and their sources: docs/WHY-WEB-APP.md and docs/SOURCES.md.
const { chromium } = require('playwright');
const QR = require('qrcode');
const fs = require('fs'), path = require('path');
const { C, css, wordmark, converge, phone } = require('./helpers');
const LIVE = 'https://divascura.vercel.app';
const OUT = path.resolve(__dirname, '../carousel-webapp');
const N = 9;

const head = (i, dark) => `<div class="abs" style="left:80px;top:72px">${wordmark(30, dark ? C.ivory : C.ink)}</div><div class="abs" style="right:80px;top:80px;font-size:20px;font-weight:800;letter-spacing:.14em;color:${dark ? C.gold : C.copper}">${String(i).padStart(2, '0')} / ${String(N).padStart(2, '0')}</div>`;
const foot = (i, dark) => `<div class="abs" style="left:80px;bottom:66px;font-size:17px;font-weight:700;letter-spacing:.08em;color:${dark ? '#C9CCBF' : C.stone}">CONCEPT MVP · SIMULATED DATA · NOT A MEDICAL DEVICE</div>` +
  (i < N ? `<div class="abs" style="right:80px;bottom:62px;font-size:22px;font-weight:800;letter-spacing:.12em;color:${dark ? C.gold : C.copper}">SWIPE →</div>` : '');
const src = (t, dark) => `<div style="font-size:18px;line-height:1.45;margin-top:34px;color:${dark ? '#C9CCBF' : C.stone}">${t}</div>`;
const row = (n, t, d, dark) => `<div style="display:grid;grid-template-columns:96px 1fr;align-items:start;border-top:2px solid ${dark ? '#3c5249' : '#cfcbbd'};padding-top:24px"><div class="serif" style="font-size:54px;color:${dark ? C.gold : C.copper}">${n}</div><div><div style="font-size:34px;font-weight:800">${t}</div><div style="font-size:26px;margin-top:8px;line-height:1.38;color:${dark ? '#C9CCBF' : C.stone}">${d}</div></div></div>`;
const tag = (t, col) => `<span class="chip" style="font-size:16px;padding:8px 16px;color:${col}">${t}</span>`;

const slides = [];
const add = (body, cls = '') => { const i = slides.length + 1; slides.push({ i, html: `<!doctype html><html><head><meta charset="utf-8"><style>${css}</style></head><body class="${cls}" style="width:1080px;height:1350px">${head(i, cls === 'dark')}${body}${foot(i, cls === 'dark')}</body></html>` }); };

(async () => {
  const qr = await QR.toString(LIVE, { type: 'svg', margin: 0, color: { dark: C.ink, light: '#0000' } });

  // 1 Hook
  add(`<div class="abs" style="left:80px;top:250px;width:920px">
      <div class="k" style="font-size:22px">Build notes · DiVascura</div>
      <div class="serif" style="font-size:122px;margin-top:26px">Why I built DiVascura as a web app</div>
      <div class="st" style="font-size:34px;margin-top:34px;line-height:1.4">A connected care record for diabetes and high blood pressure, shared by a patient, her family and her doctor.</div></div>
    <div class="abs" style="left:0;bottom:190px">${converge(1080, 260, C.ivory, 7)}</div>`, 'dark');

  // 2 Who it has to reach
  add(`<div class="abs" style="left:80px;top:220px;width:920px">
      <div class="k" style="font-size:22px">Who it has to reach</div>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:50px;margin-top:46px">
        <div><div class="serif" style="font-size:140px;color:${C.dgold}">34.5M</div><div style="font-size:30px;font-weight:700;margin-top:10px;line-height:1.3">adults in Pakistan live with diabetes¹</div></div>
        <div><div class="serif" style="font-size:140px;color:${C.green}">~12%</div><div style="font-size:30px;font-weight:700;margin-top:10px;line-height:1.3">of people with high blood pressure have it controlled²</div></div></div>
      <div class="serif" style="font-size:58px;margin-top:90px;line-height:1.14">Her care team is a patient, a daughter and a doctor, each on a different phone.</div>
      ${src('1 IDF Diabetes Atlas, 11th ed. (2025), adults 20–79.<br>2 WHO hypertension country profile, Pakistan (2025), adults 30–79.')}</div>`);

  // 3 One record, three people
  add(`<div class="abs" style="left:80px;top:200px;width:920px">
      <div class="k" style="font-size:22px">What the MVP does today</div>
      <div class="serif" style="font-size:84px;margin-top:22px">One record, shared by three people.</div></div>
    <div class="abs" style="left:70px;right:70px;top:560px;display:flex;justify-content:space-between">
      ${[['m-patient', 'Patient', 'logs BP and sugar'], ['m-caregiver', 'Caregiver', 'alerted, with consent'], ['m-doctor', 'Doctor', 'sees the combined trend']].map(([p, r, d]) => `<div style="text-align:center;width:290px">${phone(p, 270)}<div class="k" style="font-size:20px;margin-top:24px">${r}</div><div style="font-size:24px;font-weight:700;margin-top:6px">${d}</div></div>`).join('')}</div>`, 'sage');

  // 4 AI agent inside safety rules
  add(`<div class="abs" style="left:80px;top:200px;width:480px">
      <div class="k" style="font-size:22px">The AI agent</div>
      <div class="serif" style="font-size:78px;margin-top:22px">Answers from her own readings.</div>
      <div class="st" style="font-size:28px;margin-top:28px;line-height:1.4">English, اردو or Roman Urdu.</div>
      <div style="font-size:28px;margin-top:26px;line-height:1.4;font-weight:700">Urgent readings go to fixed rules first: a reading of 180/110 or higher shows urgent guidance and 1122 before any AI runs.</div>
      <div style="font-size:24px;font-weight:800;margin-top:26px;color:${C.gold}">Dose changes go to her doctor.</div></div>
    <div class="abs" style="right:60px;top:210px;transform:rotate(3deg)">${phone('m-assistant', 410)}</div>`, 'dark');

  // 5 Why a link beats an app store
  add(`<div class="abs" style="left:80px;top:220px;width:920px">
      <div class="k" style="font-size:22px">Why a link beats an app store</div>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:50px;margin-top:46px">
        <div><div class="serif" style="font-size:140px;color:${C.green}">~91%</div><div style="font-size:30px;font-weight:700;margin-top:10px;line-height:1.3">of mobile web traffic in Pakistan is Android¹</div></div>
        <div><div class="serif" style="font-size:140px;color:${C.dgold}">65.1%</div><div style="font-size:30px;font-weight:700;margin-top:10px;line-height:1.3">broadband penetration, 164.2M subscriptions²</div></div></div>
      <div class="serif" style="font-size:58px;margin-top:90px;line-height:1.14">A daughter or a doctor opens the shared record from a WhatsApp link, with nothing to install.</div>
      ${src('1 StatCounter, mobile OS share, Pakistan, Aug 2026 (browsing activity, not devices).<br>2 PTA annual report FY2025-26, as reported by Dawn and TechJuice (subscriptions, not people).')}</div>`);

  // 6 What the web gives DiVascura
  add(`<div class="abs" style="left:80px;top:200px;width:920px">
      <div class="k" style="font-size:22px">What the web gives DiVascura</div>
      <div class="serif" style="font-size:80px;margin-top:22px">One codebase, every screen.</div>
      <div style="margin-top:50px;display:grid;gap:34px">
        ${row('01', 'Any device', 'Phone, tablet or clinic computer open the same app in a browser.')}
        ${row('02', 'One release', 'Patient, caregiver and doctor portals ship together, with no store review between a fix and a patient.')}
        ${row('03', 'Install from Chrome', '<b>Planned:</b> make it a PWA, so Android users add it to the home screen, log offline and get reminders.')}</div></div>`, 'sage');

  // 7 Honest limits
  add(`<div class="abs" style="left:80px;top:200px;width:920px">
      <div class="k" style="font-size:22px">The honest limits</div>
      <div class="serif" style="font-size:80px;margin-top:22px">Where the web falls short, and the plan.</div>
      <div style="margin-top:46px;display:grid;gap:30px">
        ${row('iOS', 'iPhone reminders', 'Web push works only after “Add to Home Screen” (iOS 16.4+), and iPhone shows no install prompt. We add a short guide.')}
        ${row('BLE', 'Bluetooth devices', 'Web Bluetooth works in Chrome on Android. Safari and iPhone browsers do not support it.')}</div>
      <div style="margin-top:40px;font-size:27px;font-weight:700;line-height:1.45">Device sync plan: manual entry → CSV import → Web Bluetooth on Android, where the maker allows it → a native companion only if the pilot proves the need.</div>
      ${src('Sources: WebKit blog; MDN and caniuse (Web Bluetooth). Full list in docs/WHY-WEB-APP.md.')}</div>`);

  // 8 Built vs planned
  add(`<div class="abs" style="left:80px;top:200px;width:920px">
      <div class="k" style="font-size:22px">Built vs planned</div>
      <div class="serif" style="font-size:80px;margin-top:22px">What exists, and what comes next.</div>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:40px;margin-top:56px">
        <div style="border-top:3px solid ${C.gold};padding-top:22px">${tag('Built · working MVP', C.gold)}
          <ul style="list-style:none;margin-top:26px;display:grid;gap:18px;font-size:27px;line-height:1.35">${['One record for diabetes and BP', 'Fixed rules classify each reading', 'Consent-based caregiver alerts', 'Doctor worklist and combined trend', 'AI agent in English, Urdu, Roman Urdu', '36 automated tests'].map(x => `<li>✓ ${x}</li>`).join('')}</ul></div>
        <div style="border-top:3px solid #6d8077;padding-top:22px">${tag('Planned · not built yet', '#C9CCBF')}
          <ul style="list-style:none;margin-top:26px;display:grid;gap:18px;font-size:27px;line-height:1.35;color:#C9CCBF">${['Install as a PWA, with offline logging', 'Reminders by web push', 'Device sync from home BP and glucose meters', 'A smarter agent with longer trend memory', 'A supervised pilot to measure all of it'].map(x => `<li>○ ${x}</li>`).join('')}</ul></div></div></div>`, 'dark');

  // 9 CTA
  add(`<div class="abs" style="left:80px;top:210px;width:920px">
      <div class="k" style="font-size:22px">Try it</div>
      <div class="serif" style="font-size:110px;margin-top:24px">Open the live MVP.</div>
      <div class="st" style="font-size:32px;margin-top:26px;line-height:1.4">Run the 60-second demo on your phone. Save this post for when you build for patients in Pakistan.</div>
      <div style="display:flex;gap:44px;align-items:center;margin-top:70px">
        <div style="width:250px;height:250px">${qr.replace('<svg', '<svg width="250" height="250"')}</div>
        <div><div style="font-size:32px;font-weight:800">Scan to open</div><div class="st" style="font-size:26px;margin-top:10px">divascura.vercel.app</div></div></div>
      <div style="margin-top:80px;border-top:2px solid #cfcbbd;padding-top:28px">
        <div style="font-size:30px;font-weight:800">Uzair Ahmad</div>
        <div class="st" style="font-size:24px;margin-top:6px">Pharm.D candidate · FUUAST, Karachi</div></div></div>`);

  fs.mkdirSync(OUT, { recursive: true });
  const b = await chromium.launch();
  const ctx = await b.newContext({ viewport: { width: 1080, height: 1350 }, deviceScaleFactor: 1 });
  const p = await ctx.newPage();
  for (const s of slides) {
    fs.writeFileSync(`${OUT}/.tmp.html`, s.html);
    await p.goto(`file://${OUT}/.tmp.html`); await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(250);
    await p.screenshot({ path: `${OUT}/webapp-${String(s.i).padStart(2, '0')}_1080x1350.png` });
  }
  fs.unlinkSync(`${OUT}/.tmp.html`);
  await b.close(); console.log(slides.length, 'slides');
})();
