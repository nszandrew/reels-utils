const { bg, lines, plain, pill, bigEye, book, arrowUp, footer, hero, text, g, C } = require('./stories');
const { CREAM, PINK, LILAC, YEL } = C;
module.exports = [
  // 1. gancho
  bg(0) + lines([[['Você já terminou', CREAM]], [['uma briga ', CREAM], ['pedindo', YEL]], [['desculpa', YEL], [' por algo', CREAM]], [['que ', CREAM], ['ELE', PINK], [' fez?', CREAM]]], 420, 92)
  + hero(0.6, { kind: 'ana', x: 540, y: 1960, s: 0.95, expr: 'sad', pose: 'clasp', look: [0, 0.4] })
  + pill(540, 900, 760, 120, '#2a2140', text('Responde: JÁ ou NUNCA', 540, 920, 50, CREAM, { sw: 0, shadow: false })),
  // 2. nome
  bg(1) + bigEye(540, 620, 1.25)
  + plain('Isso tem nome:', 540, 960, 56, '#e0d8e8', 700)
  + lines([[['INVERSÃO', PINK]], [['DE CULPA', PINK]]], 1100, 120, 1.1)
  + lines([[['Não é falta de', CREAM]], [['amor próprio.', CREAM]], [['É ', CREAM], ['técnica.', YEL]]], 1430, 64) + footer,
  // 3. os 3 passos
  bg(2) + lines([[['Como ele ', CREAM], ['vira o jogo', YEL]], [['em 3 passos', CREAM]]], 380, 74)
  + [['1', 'NEGA', '"Isso nunca aconteceu."'], ['2', 'ATACA', '"Você que é exagerada."'], ['3', 'VIRA VÍTIMA', '"Depois de tudo que eu', 'faço por você..."']].map(([n, t, q, q2], i) => {
      const y = 640 + i * 330;
      return `<circle cx="170" cy="${y}" r="62" fill="${PINK}" stroke="#231d33" stroke-width="8"/>` + text(n, 170, y + 26, 76, CREAM, { sw: 0, shadow: false })
        + text(t, 270, y + 8, 72, YEL, { anchor: 'start' }) + plain(q, 270, y + 80, 44, '#e0d8e8', 500, 'start') + (q2 ? plain(q2, 270, y + 134, 44, '#e0d8e8', 500, 'start') : '');
    }).join('')
  + lines([[['No fim, ', CREAM], ['VOCÊ', PINK], [' pede desculpa.', CREAM]]], 1640, 54),
  // 4. ebook
  bg(3) + lines([[['Isso e muito mais', CREAM]], [['tá no ebook', CREAM]]], 360, 76)
  + book(540, 980, 0.78, -4)
  + lines([[['Os sinais, o ciclo e', CREAM]], [['o que responder.', CREAM]]], 1460, 56)
  + pill(540, 1660, 560, 130, YEL, text('Só R$27', 540, 1683, 72, '#231d33', { sw: 0, shadow: false })),
  // 5. link na bio
  bg(4) + arrowUp(540, 430, 1.3)
  + lines([[['LINK NA BIO', YEL]]], 720, 118)
  + lines([[['Toca no ', CREAM], ['@psicologia.oculta.toon', PINK]], [['aqui em cima e depois no', CREAM]], [['link do ', CREAM], ['ebook', YEL], ['.', CREAM]]], 860, 48)
  + book(540, 1420, 0.5, 4),
];
