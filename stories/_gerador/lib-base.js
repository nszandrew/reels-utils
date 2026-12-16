// Base (= lib-base23.js do projeto) — personagens, texto, pílulas, card seguir, caixa de comentário
const O = '#231d33', SW = 6;
const C = {
  skin: '#F2B48A', skinD: '#D9966C', hair: '#2b2233', shirt: '#3F6FC6', shirtD: '#31589F',
  pants: '#7A7F8C', patch: '#C23B45', brown: '#8B5A33', brownD: '#6E4527',
  yellow: '#FFD23F', pink: '#FF7AA8', green: '#7CE38B', red: '#E5484D', blue: '#3D8BFD',
  night: '#1E2A4A', ice: '#A9DCFF', white: '#FFFFFF',
};
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const lerp = (a, b, u) => a + (b - a) * u;
const easeOutBack = x => { const c1 = 1.9, c3 = c1 + 1; return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2); };
const easeInOut = x => x < .5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2;
const easeOut = x => 1 - Math.pow(1 - x, 3);
function pop(t, t0, d = 0.3) { if (t < t0) return 0; return easeOutBack(clamp((t - t0) / d)); }
function rnd(i) { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); }
let uid = 0; const id = p => `${p}${uid++}`; const resetId = () => { uid = 0; };
const g = (tr, inner, extra = '') => `<g transform="${tr}" ${extra}>${inner}</g>`;
const st = (f, w = SW) => `fill="${f}" stroke="${O}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;
function hexMix(a, b, u) {
  const p = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
  const A = p(a), B = p(b); return '#' + A.map((v, i) => Math.round(lerp(v, B[i], u)).toString(16).padStart(2, '0')).join('');
}
function popG(t, t0, x, y, inner, { d = 0.3, rot = 0 } = {}) {
  const s = t0 == null ? 1 : pop(t, t0, d); if (s <= 0.001) return '';
  return g(`translate(${x} ${y}) rotate(${rot}) scale(${s})`, inner);
}

// ---------- texto ----------
function text(str, x, y, size, fill, { anchor = 'middle', sw = null, shadow = true, rot = 0, stroke = O } = {}) {
  const w = sw == null ? size * 0.16 : sw;
  const base = `x="${x}" y="${y}" font-family="Montserrat" font-weight="900" font-size="${size}" text-anchor="${anchor}" transform="rotate(${rot} ${x} ${y})"`;
  const esc = String(str).replace(/&/g, '&amp;').replace(/</g, '&lt;');
  let s = '';
  if (shadow) s += `<text ${base} dy="${size * 0.07}" fill="${O}" stroke="${O}" stroke-width="${w}" stroke-linejoin="round" opacity="0.55">${esc}</text>`;
  if (w > 0) s += `<text ${base} fill="${stroke}" stroke="${stroke}" stroke-width="${w}" stroke-linejoin="round">${esc}</text>`;
  s += `<text ${base} fill="${fill}">${esc}</text>`;
  return s;
}
const WID = require('./widths.json');
const textW = (s, size) => { let w = 0; for (const ch of s) w += (WID[ch] ?? 0.72) * size; return w; };
function textParts(parts, x, y, size, opts = {}) {
  const total = parts.reduce((a, [s]) => a + textW(s, size), 0);
  let cx = x - total / 2, out = '';
  for (const [s, col] of parts) { out += text(s, cx, y, size, col, { ...opts, anchor: 'start' }); cx += textW(s, size); }
  return out;
}

// ---------- personagens ----------
function eye(cx, cy, lid, lookX, lookY, big, skin, low = 0) {
  const rx = 44, ry = big ? 46 : 36, cid = id('e');
  return `<clipPath id="${cid}"><ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}"/></clipPath>
  <ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="#fff"/>
  <g clip-path="url(#${cid})">
    <circle cx="${cx + lookX * 16}" cy="${cy + lookY * 10}" r="${big ? 13 : 17}" fill="${O}"/>
    <circle cx="${cx + lookX * 16 + 6}" cy="${cy + lookY * 10 - 6}" r="5" fill="#fff"/>
    <rect x="${cx - rx - 2}" y="${cy - ry - 2}" width="${rx * 2 + 4}" height="${(ry * 2 + 4) * lid}" fill="${skin}"/>
    <line x1="${cx - rx}" x2="${cx + rx}" y1="${cy - ry + (ry * 2) * lid}" y2="${cy - ry + (ry * 2) * lid}" stroke="${O}" stroke-width="7"/>
    ${low > 0 ? `<path d="M ${cx - rx - 4} ${cy + ry + 2} L ${cx - rx - 4} ${cy + ry - ry * 2 * low} Q ${cx} ${cy + ry - ry * 2 * low - 14} ${cx + rx + 4} ${cy + ry - ry * 2 * low} L ${cx + rx + 4} ${cy + ry + 2} Z" fill="${skin}"/><path d="M ${cx - rx - 4} ${cy + ry - ry * 2 * low} Q ${cx} ${cy + ry - ry * 2 * low - 14} ${cx + rx + 4} ${cy + ry - ry * 2 * low}" fill="none" stroke="${O}" stroke-width="6"/>` : ''}
  </g>
  <ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="none" stroke="${O}" stroke-width="${SW}"/>`;
}
const BROWS = {
  neutral: [[-105, -722, -28, -726], [28, -726, 105, -722]],
  tired: [[-105, -716, -28, -726], [28, -726, 105, -716]],
  suspicious: [[-105, -732, -28, -712], [28, -738, 105, -728]],
  surprised: [[-105, -752, -28, -760], [28, -760, 105, -752]],
  nervous: [[-105, -716, -28, -740], [28, -740, 105, -716]],
  smile: [[-105, -730, -28, -736], [28, -736, 105, -730]],
  angry: [[-105, -742, -28, -718], [28, -718, 105, -742]],
  sad: [[-105, -712, -28, -738], [28, -738, 105, -712]],
  fake: [[-105, -734, -28, -734], [28, -734, 105, -734]],
  duchenne: [[-105, -722, -28, -730], [28, -730, 105, -722]],
  smirk: [[-105, -722, -28, -726], [28, -740, 105, -746]],
};
const LID = { neutral: .3, tired: .45, suspicious: .52, surprised: 0, nervous: .18, smile: .38, angry: .4, sad: .4, fake: .12, duchenne: .3, smirk: .45 };
function mouth(expr, lip = '#7a2433') {
  switch (expr) {
    case 'smile': case 'duchenne': return `<path d="M -58 -578 Q 0 -505 58 -578 Q 0 -560 -58 -578 Z" ${st(lip)}/><path d="M -46 -574 Q 0 -562 46 -574 L 40 -562 Q 0 -552 -40 -562 Z" fill="#fff"/>`;
    case 'fake': return `<path d="M -66 -582 Q 0 -540 66 -582 Q 0 -566 -66 -582 Z" ${st(lip)}/><path d="M -52 -577 Q 0 -563 52 -577 L 46 -568 Q 0 -556 -46 -568 Z" fill="#fff"/>`;
    case 'smirk': return `<path d="M -40 -562 Q 0 -566 34 -574 Q 52 -584 60 -600" fill="none" stroke="${O}" stroke-width="8" stroke-linecap="round"/><path d="M 58 -604 Q 66 -598 62 -590" fill="none" stroke="${O}" stroke-width="5" stroke-linecap="round"/>`;
    case 'surprised': return `<ellipse cx="0" cy="-560" rx="20" ry="27" ${st(lip)}/>`;
    case 'angry': return `<path d="M -44 -548 Q 0 -590 44 -548 Z" ${st(lip)}/>`;
    case 'nervous': return `<path d="M -42 -560 L -26 -570 L -10 -558 L 8 -570 L 24 -558 L 42 -568" fill="none" stroke="${O}" stroke-width="8" stroke-linejoin="round" stroke-linecap="round"/>`;
    case 'suspicious': return `<path d="M -40 -563 Q 0 -566 44 -578" fill="none" stroke="${O}" stroke-width="8" stroke-linecap="round"/>`;
    case 'tired': case 'sad': return `<path d="M -38 -556 Q 0 -572 38 -556" fill="none" stroke="${O}" stroke-width="8" stroke-linecap="round"/>`;
    default: return `<path d="M -38 -562 Q 0 -568 38 -562" fill="none" stroke="${O}" stroke-width="8" stroke-linecap="round"/>`;
  }
}
const CROW = `<path d="M -116 -680 l -26 -12 M -118 -664 l -30 2 M -114 -648 l -26 14 M 116 -680 l 26 -12 M 118 -664 l 30 2 M 114 -648 l 26 14" stroke="${O}" stroke-width="6" stroke-linecap="round"/>`;
const HAND_TARGET = {
  down: [[-188, -212], [188, -212]],
  hidden: [[-170, -40], [170, -40]],
  clasp: [[-22, -330], [22, -330]],
  hair: [[-188, -212], [118, -808]],
  behind: [[-150, -300], [150, -300]],
  give: [[-188, -212], [250, -380]],
  stop: [[-188, -212], [230, -560]],
  cross: [[-120, -350], [120, -350]],
  point: [[-188, -212], [300, -470]],
  up: [[-188, -212], [200, -760]],
  face: [[-90, -600], [90, -600]],
  phone: [[-188, -212], [120, -520]],
  neck: [[-188, -212], [80, -500]],
};
function arm(sx, sy, hx, hy, side, handVisible, handColor, shirt) {
  const mx = (sx + hx) / 2 + side * 46, my = (sy + hy) / 2 + 10;
  const d = `M ${sx} ${sy} Q ${mx} ${my} ${hx} ${hy}`;
  let s = `<path d="${d}" fill="none" stroke="${O}" stroke-width="80" stroke-linecap="round"/><path d="${d}" fill="none" stroke="${shirt}" stroke-width="66" stroke-linecap="round"/>`;
  if (handVisible) s += `<circle cx="${hx}" cy="${hy}" r="36" ${st(handColor)}/>`;
  return s;
}
const ANA = { shirt: '#E8A33D', shirtD: '#C4852A', pants: '#3D4A6B', hair: '#6B2F1E' };
const VIL = { shirt: '#5B3A8C', shirtD: '#47296F', pants: '#2b2b3a', hair: '#151018' };
function hero(t, o = {}) {
  const ana = o.kind === 'ana', vil = o.kind === 'vil';
  const P = o.pal || (ana ? ANA : vil ? VIL : { shirt: C.shirt, shirtD: C.shirtD, pants: C.pants, hair: C.hair });
  const skin = o.skin || C.skin, skinD = o.skinD || C.skinD;
  const { x = 540, y = 1650, s = 1.1, expr = 'neutral', look = [0, 0], pose = 'down', tilt = 0, sweat = false, flip = 1 } = o;
  const handColor = o.handColor || skin;
  const breath = 1 + 0.012 * Math.sin(t * Math.PI);
  const blink = ((t + (o.blinkOff || 0)) % 3.3) < 0.12;
  const lid = blink ? 1 : LID[expr];
  const big = expr === 'surprised';
  let hands = HAND_TARGET[pose] || HAND_TARGET.down;
  if (pose === 'gesture') hands = [[-232 + 26 * Math.sin(t * 9), -430 + 34 * Math.cos(t * 7)], [232 + 26 * Math.sin(t * 8 + 1), -440 + 34 * Math.cos(t * 9 + 2)]];
  if (pose === 'run') { const r = Math.sin(t * 14); hands = [[-200 + 60 * r, -330 - 40 * r], [200 - 60 * r, -330 + 40 * r]]; }
  if (pose === 'walk') { const r = Math.sin(t * 8); hands = [[-190 + 30 * r, -230 - 20 * r], [190 - 30 * r, -230 + 20 * r]]; }
  if (pose === 'hair') hands = [hands[0], [118 + 12 * Math.sin(t * 10), -808]];
  if (pose === 'neck') hands = [hands[0], [80 + 10 * Math.sin(t * 8), -500]];
  if (pose === 'jump') hands = [[-230, -760 + 20 * Math.sin(t * 12)], [230, -760 + 20 * Math.cos(t * 12)]];
  if (o.hands) hands = o.hands;
  const run = pose === 'run' ? Math.sin(t * 14) : pose === 'walk' ? 0.6 * Math.sin(t * 8) : 0;
  const legs = o.kneel ? `<rect x="-98" y="-205" width="84" height="190" rx="14" ${st(P.pants)}/><ellipse cx="-58" cy="-14" rx="62" ry="26" ${st('#e9e9f0')}/><rect x="14" y="-205" width="190" height="84" rx="14" ${st(P.pants)}/><rect x="150" y="-205" width="84" height="190" rx="14" ${st(P.pants)}/><ellipse cx="200" cy="-14" rx="62" ry="26" ${st('#e9e9f0')}/>`
    : `<g transform="rotate(${18 * run} -56 -205)"><rect x="-98" y="-205" width="84" height="190" rx="14" ${st(P.pants)}/><ellipse cx="-58" cy="-14" rx="62" ry="26" ${st('#e9e9f0')}/></g>
    <g transform="rotate(${-18 * run} 56 -205)"><rect x="14" y="-205" width="84" height="190" rx="14" ${st(P.pants)}/><ellipse cx="58" cy="-14" rx="62" ry="26" ${st('#e9e9f0')}/></g>`;
  const torso = ana ? `<rect x="-160" y="-488" width="320" height="320" rx="70" ${st(P.shirt)}/>
    <path d="M 112 -470 Q 160 -440 158 -380 L 158 -230 Q 152 -180 112 -172 Z" fill="${P.shirtD}" opacity=".7"/>
    <path d="M -70 -486 L 0 -420 L 70 -486" fill="${skinD}" stroke="${O}" stroke-width="${SW}" stroke-linejoin="round"/>
    <line x1="0" y1="-420" x2="0" y2="-180" stroke="${P.shirtD}" stroke-width="6"/><circle cx="0" cy="-370" r="7" fill="${O}"/><circle cx="0" cy="-310" r="7" fill="${O}"/><circle cx="0" cy="-250" r="7" fill="${O}"/>`
    : `<rect x="-168" y="-488" width="336" height="320" rx="70" ${st(P.shirt)}/>
    <path d="M 120 -470 Q 168 -440 166 -380 L 166 -230 Q 160 -180 120 -172 Z" fill="${P.shirtD}" opacity=".7"/>
    <path d="M -80 -486 L 0 -380 L 80 -486" fill="#fbf7ee" stroke="${O}" stroke-width="${SW}" stroke-linejoin="round"/>
    <path d="M -16 -440 L 16 -440 L 22 -300 L 0 -270 L -22 -300 Z" ${st(o.tie || C.red)}/>`;
  const neck = `<rect x="-44" y="-512" width="88" height="44" ${st(skinD)}/>`;
  const shortHair = o.bob;
  const backHair = ana ? (shortHair ? `<path d="M -196 -690 C -230 -930 230 -930 196 -690 L 200 -540 Q 120 -520 80 -560 L -80 -560 Q -120 -520 -200 -540 Z" ${st(P.hair)}/>` : `<path d="M -196 -690 C -230 -930 230 -930 196 -690 L 214 -430 Q 120 -400 60 -440 L -60 -440 Q -120 -400 -214 -430 Z" ${st(P.hair)}/>`) : '';
  const blushC = o.cheek || '#ff8f8f', earC = o.earring || C.yellow;
  const hairTop = ana ? `<ellipse cx="-100" cy="-590" rx="30" ry="18" fill="${blushC}" opacity=".45"/><ellipse cx="100" cy="-590" rx="30" ry="18" fill="${blushC}" opacity=".45"/>
    <circle cx="-160" cy="-596" r="11" ${st(earC, 4)}/><circle cx="160" cy="-596" r="11" ${st(earC, 4)}/>
    ${shortHair ? `<path d="M -176 -640 C -196 -880 196 -880 176 -640 L 170 -700 Q 60 -700 -10 -770 Q -80 -700 -170 -700 Z" ${st(P.hair)}/>` : `<path d="M -172 -640 C -190 -870 190 -870 174 -640 C 150 -720 60 -760 -30 -748 C -80 -700 -140 -680 -172 -640 Z" ${st(P.hair)}/>`}
    <path d="M -40 -800 Q 40 -830 120 -790" fill="none" stroke="${o.hairHi || '#8a4a35'}" stroke-width="10" stroke-linecap="round"/>`
    : `<path d="M -174 -640 C -200 -890 200 -890 176 -640 C 150 -700 100 -740 40 -750 Q -60 -700 -174 -640 Z" ${st(P.hair)}/>
    <path d="M -60 -560 Q -30 -540 0 -548 Q 30 -540 60 -560 Q 30 -530 0 -536 Q -30 -530 -60 -560 Z" fill="${P.hair}"/>`;
  const low = expr === 'duchenne' && !blink ? 0.32 : 0;
  const head = `<g transform="rotate(${tilt} 0 -500)">${backHair}
    <circle cx="-160" cy="-640" r="36" ${st(skin)}/><circle cx="160" cy="-640" r="36" ${st(skin)}/>
    <ellipse cx="0" cy="-650" rx="166" ry="182" ${st(skin)}/>
    <path d="M 120 -760 Q 175 -650 120 -520 Q 150 -650 120 -760 Z" fill="${skinD}" opacity=".45"/>
    ${hairTop}
    ${ana ? `<path d="M -108 -690 l -22 -14 M -104 -700 l -16 -20 M 108 -690 l 22 -14 M 104 -700 l 16 -20" stroke="${O}" stroke-width="7" stroke-linecap="round"/>` : ''}
    ${eye(-62, -665, lid, look[0], look[1], big, skin, low)}${eye(62, -665, lid, look[0], look[1], big, skin, low)}
    ${expr === 'duchenne' ? CROW : ''}
    ${BROWS[expr].map(b => `<line x1="${b[0]}" y1="${b[1]}" x2="${b[2]}" y2="${b[3]}" stroke="${P.hair}" stroke-width="${ana ? 11 : 16}" stroke-linecap="round"/>`).join('')}
    <path d="M -6 -640 Q -22 -600 6 -598" fill="none" stroke="${O}" stroke-width="6" stroke-linecap="round"/>
    ${mouth(expr, o.lip)}
    ${expr === 'sad' && !o.noTear ? `<path d="M -70 -626 Q -80 -600 -70 -590 Q -60 -600 -70 -626 Z" ${st('#8fd3ff', 4)}/>` : ''}
    ${o.blush ? `<ellipse cx="-100" cy="-588" rx="52" ry="30" fill="#ff5a6e" opacity="${0.55 * o.blush}"/><ellipse cx="100" cy="-588" rx="52" ry="30" fill="#ff5a6e" opacity="${0.55 * o.blush}"/>` : ''}
    ${sweat ? `<path d="M 150 -760 Q 128 -722 150 -708 Q 172 -722 150 -760 Z" transform="translate(0 ${(t * 60) % 40})" ${st('#8fd3ff', 5)}/>` : ''}
    ${o.face || ''}
  </g>`;
  const handsVisible = pose !== 'hidden' && pose !== 'behind';
  const arms = arm(-150, -455, hands[0][0], hands[0][1], -1, handsVisible, handColor, P.shirt) + arm(150, -455, hands[1][0], hands[1][1], 1, handsVisible, handColor, P.shirt);
  const held = o.hold ? g(`translate(${hands[1][0]} ${hands[1][1] - 40}) scale(${flip} 1)`, o.hold) : '';
  const chest = o.chest ? g('translate(0 -330)', o.chest) : '';
  const bob = pose === 'run' ? -14 * Math.abs(Math.sin(t * 14)) : pose === 'walk' ? -8 * Math.abs(Math.sin(t * 8)) : pose === 'jump' ? -40 * Math.abs(Math.sin(t * 7)) : 0;
  const all = (o.back || '') + legs + torso + neck + head + chest + arms + held + (o.front || '');
  return g(`translate(${x} ${y + bob}) scale(${s * flip} ${s * breath})`, o.ghost != null ? `<g opacity="${o.ghost}">${all}</g>` : all);
}

function heart(x, y, s, t) {
  const b = 1 + 0.18 * Math.pow(Math.abs(Math.sin(t * 9)), 6);
  return g(`translate(${x} ${y}) scale(${s * b})`, `<path d="M 0 60 C -120 -10 -90 -110 0 -50 C 90 -110 120 -10 0 60 Z" ${st(C.red, 8)}/><path d="M -60 -50 Q -40 -70 -20 -55" fill="none" stroke="#fff" stroke-width="10" stroke-linecap="round" opacity=".7"/>`);
}
function dust(t, x0, x1, y0, y1, n = 24, seed = 1) {
  let s = ''; for (let i = 0; i < n; i++) {
    const px = x0 + (x1 - x0) * rnd(i + seed) + 20 * Math.sin(t * 0.7 + i), py = y0 + ((y1 - y0) * rnd(i + seed * 7) - t * 18 * (0.5 + rnd(i))) % (y1 - y0);
    s += `<circle cx="${px.toFixed(1)}" cy="${(py < y0 ? py + (y1 - y0) : py).toFixed(1)}" r="${2 + 3 * rnd(i + 3)}" fill="#fff6d8" opacity="${0.25 + 0.35 * rnd(i + 5)}"/>`;
  } return s;
}
function stampX(t, t0, x, y, s = 1) {
  if (t < t0) return ''; const u = clamp((t - t0) / 0.15), sc = lerp(2, 1, easeOut(u)) * s;
  return g(`translate(${x} ${y}) scale(${sc}) rotate(-6)`, `<path d="M -170 -150 L 170 150 M 170 -150 L -170 150" stroke="${O}" stroke-width="70" stroke-linecap="round"/><path d="M -170 -150 L 170 150 M 170 -150 L -170 150" stroke="${C.red}" stroke-width="46" stroke-linecap="round"/>`, `opacity="${u}"`);
}

module.exports = { O, SW, C, ANA, VIL, clamp, lerp, easeOutBack, easeInOut, easeOut, pop, rnd, id, resetId, g, st, hexMix, popG, text, textW, textParts, hero, heart, dust, stampX };
