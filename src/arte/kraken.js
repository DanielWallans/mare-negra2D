import { P } from "./paleta.js";
import { pincel, novaTextura } from "./pincel.js";

const K0 = "#2a1630", K1 = "#45224e", K2 = "#633270", K3 = "#8a4a96", VENTOSA = "#d59ab8", OLHO = "#f2d14a";

// Tentáculo saindo da água: 3 quadros balançando (16x44).
function tentaculo(b, f) {
  const curva = [0, 2, -2][f];
  for (let y = 0; y < 40; y++) {
    const t = y / 40;
    const larg = Math.round(1 + t * 4);
    const x = 8 + Math.round(Math.sin(t * 3 + f) * 2 + curva * (1 - t));
    b.r(x - larg - 1, y, larg * 2 + 3, 1, P.contorno);
    b.r(x - larg, y, larg * 2 + 1, 1, y % 7 < 4 ? K2 : K1);
    b.p(x - larg, y, K3);
    if (y > 8 && y % 5 === 0) b.p(x + larg - 1, y, VENTOSA);
  }
  // anel de água na base
  b.elipse(8, 41, 8, 2, P.agua3); b.elipse(8, 41, 6, 1, P.espuma);
}

// Kraken inteiro para a tela de luta (128x96).
function krakenGrande(b) {
  // tentáculos de trás
  const tent = (bx, by, dir, fase) => {
    for (let i = 0; i < 46; i++) {
      const t = i / 46;
      const x = bx + dir * i * .9 + Math.sin(t * 5 + fase) * 4;
      const y = by - Math.sin(t * Math.PI) * 34 + i * .3;
      const r = Math.max(2, Math.round(8 - t * 6));
      b.elipse(Math.round(x), Math.round(y), r + 1, r + 1, P.contorno);
      b.elipse(Math.round(x), Math.round(y), r, r, i % 6 < 3 ? K2 : K1);
      if (i % 5 === 0 && r > 1) b.p(Math.round(x), Math.round(y) + r - 1, VENTOSA);
    }
  };
  tent(40, 70, -1, 0); tent(88, 70, 1, 1.5); tent(46, 78, -1, 3); tent(82, 78, 1, 2);
  // cabeça (manto)
  b.elipse(64, 42, 30, 36, P.contorno);
  b.elipse(64, 42, 29, 35, K1);
  b.elipse(60, 36, 24, 28, K2);
  b.elipse(56, 26, 10, 12, K3);
  for (const [x, y] of [[48, 50], [76, 44], [70, 20], [52, 62], [80, 60]]) { b.elipse(x, y, 3, 2, K0); b.p(x - 1, y - 1, K3); }
  // olhos
  for (const x of [50, 78]) {
    b.elipse(x, 58, 8, 6, P.contorno);
    b.elipse(x, 58, 7, 5, OLHO);
    b.r(x - 1, 54, 3, 9, P.preto);
    b.p(x - 3, 56, P.branco);
  }
  b.r(42, 50, 14, 2, K0); b.r(72, 50, 14, 2, K0); // sobrancelhas bravas
  // tentáculos da frente
  for (const [x, f] of [[46, 0], [58, 1], [70, 2], [82, 3]]) {
    for (let i = 0; i < 22; i++) {
      const xx = x + Math.round(Math.sin(i / 4 + f) * 2), y = 72 + i;
      const r = Math.max(2, 6 - Math.floor(i / 5));
      b.r(xx - r - 1, y, r * 2 + 3, 1, P.contorno);
      b.r(xx - r, y, r * 2 + 1, 1, K1);
      b.p(xx - r, y, K2);
      if (i % 4 === 2) b.p(xx + r - 1, y, VENTOSA);
    }
  }
}

export function criarKraken(cena) {
  const t = novaTextura(cena, "tentaculo", 16 * 3, 44);
  for (let f = 0; f < 3; f++) tentaculo(pincel(t.ctx, f * 16, 0), f);
  t.tex.refresh();
  for (let f = 0; f < 3; f++) t.tex.add(f, 0, f * 16, 0, 16, 44);
  if (!cena.anims.exists("tentaculo")) cena.anims.create({ key: "tentaculo", frames: [0, 1, 0, 2].map((f) => ({ key: "tentaculo", frame: f })), frameRate: 4, repeat: -1 });

  const g = novaTextura(cena, "kraken", 128, 96);
  krakenGrande(pincel(g.ctx));
  g.tex.refresh();
}
