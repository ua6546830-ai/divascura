// Shared brand helpers for the marketing renderers (fonts, palette, logo mark, converge motif, phone frame).
const path = require('path');
const F = path.resolve(__dirname, '../../node_modules/@fontsource');
const SH = path.resolve(__dirname, '../screens');
const REPO = 'github.com/ua6546830-ai/divascura';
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
module.exports = { F, SH, REPO, C, css, mark, wordmark, converge, phone, foot };
