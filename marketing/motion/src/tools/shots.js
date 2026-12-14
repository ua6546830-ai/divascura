// Crisp 2x stills of each demo step: desktop viewport (16:9) and mobile step-card element shots.
const { chromium } = require('playwright');
const OUT = process.argv[2];
(async () => {
  const b = await chromium.launch();
  for (const mode of ['d', 'm']) {
    const ctx = await b.newContext(mode === 'd'
      ? { viewport: { width: 1440, height: 810 }, deviceScaleFactor: 2 }
      : { viewport: { width: 390, height: 844 }, deviceScaleFactor: 3, hasTouch: true, isMobile: true });
    const p = await ctx.newPage();
    await p.goto('http://localhost:3100/demo', { waitUntil: 'networkidle' });
    await p.evaluate(() => localStorage.clear()); await p.reload({ waitUntil: 'networkidle' });
    await p.mouse.move(0, 0);
    for (let i = 0; i < 7; i++) {
      await p.waitForTimeout(700);
      await p.evaluate(() => scrollTo(0, 0));
      if (mode === 'd') await p.screenshot({ path: `${OUT}/d-step${i}.png` });
      else { await p.addStyleTag({ content: '.fixed,.sticky{visibility:hidden!important}' }); const c = p.locator('.card.min-h-\\[520px\\], .card').filter({ hasText: `Step ${i + 1} of 7` }).first(); await c.screenshot({ path: `${OUT}/m-step${i}.png` }); }
      const btn = p.locator('button.btn-primary', { hasText: /Start the demo|Next/ });
      if (!(await btn.count())) break;
      await btn.click(); await p.mouse.move(2, 2); await p.waitForTimeout(i === 1 ? 2500 : 900);
    }
    await p.goto('http://localhost:3100/doctor/nasreen', { waitUntil: 'networkidle' });
    await p.waitForTimeout(800); await p.mouse.move(0, 0);
    await p.screenshot({ path: `${OUT}/${mode}-doctor.png`, fullPage: mode === 'm' });
    await ctx.close();
  }
  await b.close();
})();
