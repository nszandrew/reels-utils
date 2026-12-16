// Stories de venda do ebook — estilo flat do canal (fundo da capa, olho roxo)
const fs = require('fs');
const { Resvg } = require('@resvg/resvg-js');
const L = require('./lib-base');
const { text, hero, g } = L;
const CREAM = '#F4EDE3', PINK = '#FF5A7A', LILAC = '#c9a0ff', BG = '#16121E', PURP = '#5e2b8c', YEL = '#FFD23F';
const W = 1080, H = 1920;
const opts = { font: { fontFiles: ['fonts/M900.ttf', 'fonts/M700.ttf', 'fonts/M500.ttf'], loadSystemFonts: false, defaultFontFamily: 'Montserrat' } };

const bg = (seed = 0) => `<rect width="${W}" height="${H}" fill="${BG}"/>
  <circle cx="${200 + seed * 90}" cy="380" r="520" fill="${PURP}" opacity=".14"/>
  <circle cx="${900 - seed * 60}" cy="1500" r="560" fill="#FF7AA8" opacity=".08"/>
  ${Array.from({ length: 26 }, (_, i) => { const r = L.rnd(i + seed * 50); const r2 = L.rnd(i * 3 + 7 + seed); return `<circle cx="${r * W}" cy="${r2 * H}" r="${2 + 4 * L.rnd(i + 99)}" fill="${LILAC}" opacity="${0.15 + 0.3 * L.rnd(i + 5)}"/>`; }).join('')}
  <text x="540" y="210" text-anchor="middle" letter-spacing="8" font-family="Montserrat" font-weight="700" font-size="30" fill="${LILAC}">PSICOLOGIA OCULTA</text>`;
// linhas de texto com cores por trecho: [[ [trecho,cor], ...], ...]
function tparts(parts, x, y, size) {
  const total = parts.reduce((a, [s]) => a + L.textW(s, size), 0);
  let cx = x - total / 2, out = '';
  for (const [s, col] of parts) { out += text(s.replace(/ /g, '\u00A0'), cx, y, size, col, { anchor: 'start' }); cx += L.textW(s, size); }
  return out;
}
const lines = (arr, y, size, gap = 1.22) => arr.map((parts, i) => tparts(parts, 540, y + i * size * gap, size)).join('');
const plain = (s, x, y, size, fill, w = 500, anchor = 'middle') => `<text x="${x}" y="${y}" text-anchor="${anchor}" font-family="Montserrat" font-weight="${w}" font-size="${size}" fill="${fill}">${s}</text>`;
const pill = (x, y, w, h, fill, inner) => `<rect x="${x - w / 2}" y="${y - h / 2}" width="${w}" height="${h}" rx="${h / 2}" fill="${fill}" stroke="${L.O}" stroke-width="7"/>${inner}`;

// olho da capa (marca)
function bigEye(cx, cy, s = 1) {
  return g(`translate(${cx} ${cy}) scale(${s})`, `
    ${[[-92, -260, -74, -110], [0, -270, 0, -125], [92, -260, 74, -110]].map(([a, b, c, d]) => `<line x1="${a}" y1="${b}" x2="${c}" y2="${d}" stroke="#8a6bc0" stroke-width="4"/>`).join('')}
    ${[[-122, -80, -108, -56], [-54, -114, -47, -86], [52, -114, 45, -86], [122, -80, 108, -56]].map(([a, b, c, d]) => `<line x1="${a}" y1="${b}" x2="${c}" y2="${d}" stroke="${CREAM}" stroke-width="12" stroke-linecap="round"/>`).join('')}
    <path d="M -150 0 Q 0 -112 150 0 Q 0 108 -150 0 Z" fill="${CREAM}"/>
    <path d="M -132 -12 Q 0 -100 132 -12" fill="none" stroke="#0e0b14" stroke-width="12" stroke-linecap="round"/>
    <circle cx="1" cy="0" r="68" fill="${PURP}" stroke="${PINK}" stroke-width="7"/><circle cx="1" cy="-2" r="31" fill="${BG}"/><circle cx="17" cy="-20" r="10" fill="#fff"/>`);
}
// capa do ebook (recriação vetorial fiel, 619x881)
const CW = 619, CH = 881;
function cover() {
  const f = (sz, col, w = 800) => `font-family="Montserrat" font-weight="${w >= 800 ? 900 : w}" font-size="${sz}" fill="${col}"`;
  const rays = [[218, 92, 236, 250], [310, 92, 310, 230], [405, 92, 387, 250]].map(([a, b, c, d]) => `<line x1="${a}" y1="${b}" x2="${c}" y2="${d}" stroke="#8a6bc0" stroke-width="2.5"/>`).join('');
  const dashes = [[188, 232, 202, 256], [256, 198, 263, 226], [362, 198, 355, 226], [432, 232, 418, 256]].map(([a, b, c, d]) => `<line x1="${a}" y1="${b}" x2="${c}" y2="${d}" stroke="${CREAM}" stroke-width="9" stroke-linecap="round"/>`).join('');
  return `<rect width="${CW}" height="${CH}" fill="${BG}"/><rect width="10" height="${CH}" fill="#3a2a55"/>
    <circle cx="310" cy="300" r="190" fill="${PURP}" opacity=".18"/>
    <text x="310" y="57" text-anchor="middle" letter-spacing="4" ${f(12, LILAC, 700)}>PSICOLOGIA OCULTA</text>
    ${rays}<circle cx="310" cy="231" r="4" fill="${LILAC}"/>${dashes}
    <path d="M 160 312 Q 310 200 460 312 Q 310 420 160 312 Z" fill="${CREAM}"/>
    <path d="M 178 300 Q 310 212 442 300" fill="none" stroke="#0e0b14" stroke-width="10" stroke-linecap="round"/>
    <circle cx="311" cy="312" r="68" fill="${PURP}" stroke="${PINK}" stroke-width="6"/><circle cx="311" cy="310" r="31" fill="${BG}"/><circle cx="327" cy="292" r="10" fill="#fff"/>
    <text x="55" y="668" ${f(44, CREAM)}>Manipulação</text><text x="55" y="712" ${f(44, PINK)}>Silenciosa</text>
    <text x="55" y="752" ${f(15.5, '#e0d8e8', 500)}>O guia para reconhecer os sinais, sair do ciclo e nunca mais ser</text>
    <text x="55" y="778" ${f(15.5, '#e0d8e8', 500)}>manipulado sem perceber.</text>
    <text x="55" y="838" ${f(11, '#9b93a8', 500)}>@psicologia.oculta.toon</text><text x="567" y="838" text-anchor="end" ${f(11, '#9b93a8', 500)}>Edição 1 · 2026</text>`;
}
function book(cx, cy, s, rot = 0) {
  return g(`translate(${cx} ${cy}) rotate(${rot}) scale(${s})`, `<circle r="560" fill="#8E5BA8" opacity=".22"/><circle r="420" fill="#FF7AA8" opacity=".10"/>
    <rect x="${-CW / 2 + 18}" y="${-CH / 2 + 24}" width="${CW}" height="${CH}" rx="14" fill="#000" opacity=".5"/>
    ${g(`translate(${-CW / 2} ${-CH / 2})`, `<clipPath id="cc"><rect width="${CW}" height="${CH}" rx="14"/></clipPath><g clip-path="url(#cc)">${cover()}</g><rect width="${CW}" height="${CH}" rx="14" fill="none" stroke="${L.O}" stroke-width="6"/>`)}`);
}
const arrowUp = (x, y, s = 1, col = YEL) => g(`translate(${x} ${y}) scale(${s})`, `<path d="M 0 -110 L 90 0 L 38 0 L 38 110 L -38 110 L -38 0 L -90 0 Z" fill="${col}" stroke="${L.O}" stroke-width="9" stroke-linejoin="round"/>`);
const svg = inner => `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">${inner}</svg>`;
const footer = `<text x="540" y="1700" text-anchor="middle" font-family="Montserrat" font-weight="700" font-size="34" fill="#9b93a8">@psicologia.oculta.toon</text>`;
module.exports = { svg, bg, lines, plain, pill, bigEye, book, arrowUp, footer, hero, text, g, L, C: { CREAM, PINK, LILAC, BG, PURP, YEL } };

if (require.main === module) {
  const set = require('./' + process.argv[2]);
  const out = process.argv[3]; fs.mkdirSync(out, { recursive: true });
  set.forEach((s, i) => { L.resetId(); fs.writeFileSync(`${out}/${i + 1}.png`, new Resvg(svg(s), opts).render().asPng()); });
  console.log('ok', set.length);
}
