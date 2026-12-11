import { P } from "./paleta.js";
import { pincel, novaTextura } from "./pincel.js";

const C = P.contorno;

// Cada objeto: [largura, altura, desenho(b)]. Todos em pixel, vistos de cima em 3/4.
const OBJETOS = {
  mesa: [32, 26, (b) => {
    b.elipse(16, 22, 13, 3, P.sombra);
    b.r(14, 12, 4, 11, C); b.r(15, 12, 2, 10, P.madeira1);           // pé
    b.elipse(16, 9, 15, 8, C);
    b.elipse(16, 9, 14, 7, P.madeira3);
    b.elipse(16, 8, 13, 6, P.madeira4);
    b.lh(5, 10, 22, P.madeira3); b.lh(7, 6, 18, P.madeira5);
    b.r(2, 9, 28, 3, null);
    b.lh(3, 13, 26, P.madeira1);
  }],
  cadeira: [12, 16, (b) => {
    b.elipse(6, 14, 5, 2, P.sombra);
    b.r(1, 0, 10, 7, C); b.r(2, 1, 8, 5, P.madeira2); b.lh(2, 1, 8, P.madeira4);
    b.r(1, 7, 10, 4, C); b.r(2, 7, 8, 3, P.madeira3);
    b.r(1, 11, 2, 4, C); b.r(9, 11, 2, 4, C);
  }],
  barril: [16, 20, (b) => {
    b.elipse(8, 18, 7, 2, P.sombra);
    b.r(1, 4, 14, 14, C); b.r(2, 4, 12, 13, P.madeira3);
    b.lv(3, 5, 12, P.madeira2); b.lv(12, 5, 12, P.madeira2); b.lv(7, 5, 12, P.madeira4);
    b.lh(1, 7, 14, P.cinza1); b.lh(1, 14, 14, P.cinza1);
    b.elipse(8, 4, 7, 3, C); b.elipse(8, 4, 6, 2, P.madeira4); b.elipse(8, 4, 4, 1, P.madeira2);
  }],
  barrilCaveira: [16, 20, (b) => {
    OBJETOS.barril[2](b);
    b.r(6, 9, 4, 3, P.branco); b.p(6, 10, C); b.p(9, 10, C); b.lh(7, 12, 2, P.branco);
  }],
  caixa: [16, 16, (b) => {
    b.elipse(8, 15, 7, 1, P.sombra);
    b.r(0, 2, 16, 13, C); b.r(1, 3, 14, 11, P.madeira3);
    b.r(1, 3, 14, 3, P.madeira4);
    b.lh(1, 9, 14, P.madeira1); b.lv(7, 6, 8, P.madeira1);
    b.p(2, 7, P.cinza2); b.p(13, 7, P.cinza2); b.p(2, 12, P.cinza2); b.p(13, 12, P.cinza2);
  }],
  lareira: [32, 32, (b) => {
    b.r(0, 2, 32, 30, C);
    b.r(1, 3, 30, 28, P.pedra1);
    for (let y = 3; y < 30; y += 4) for (let x = (y % 8 ? 1 : 3); x < 30; x += 6) { b.r(x, y, 5, 3, P.pedra2); b.lh(x, y, 5, P.pedra3); }
    b.r(0, 0, 32, 4, C); b.r(1, 1, 30, 2, P.madeira3); b.lh(1, 1, 30, P.madeira5);
    b.r(7, 12, 18, 17, C); b.r(8, 13, 16, 16, P.preto);
    b.r(9, 25, 14, 3, P.madeira1); b.lh(9, 25, 14, P.madeira2);
  }],
  fogo: [16, 16, (b) => {}], // animado em código
  tapete: [48, 30, (b) => {
    b.r(0, 0, 48, 30, P.vermelho0);
    b.r(2, 2, 44, 26, P.vermelho1);
    b.r(5, 5, 38, 20, P.vermelho0);
    b.r(7, 7, 34, 16, P.vermelho1);
    for (let x = 9; x < 40; x += 6) { b.p(x, 14, P.ouro1); b.p(x + 3, 15, P.ouro1); }
    for (let x = 0; x < 48; x += 2) { b.p(x, 0, P.ouro0); b.p(x + 1, 29, P.ouro0); }
  }],
  quadro: [24, 20, (b) => {
    b.r(0, 0, 24, 18, C); b.r(1, 1, 22, 16, P.madeira2);
    b.r(3, 3, 8, 10, P.branco); b.r(4, 5, 6, 1, P.cinza1); b.r(4, 7, 5, 1, P.cinza1); b.r(5, 9, 4, 3, P.vermelho1);
    b.r(13, 2, 8, 9, P.areia2); b.r(14, 4, 6, 1, P.cinza1); b.r(14, 6, 4, 1, P.cinza1);
    b.p(7, 3, P.vermelho2); b.p(17, 2, P.vermelho2);
    b.r(12, 13, 9, 3, P.branco);
  }],
  vela: [6, 10, (b) => {
    b.r(1, 4, 4, 6, P.branco); b.lv(1, 4, 6, P.cinza2); b.lh(0, 9, 6, P.ouro0);
  }],
  caneca: [6, 6, (b) => {
    b.r(0, 1, 4, 5, C); b.r(1, 1, 2, 4, P.ouro1); b.lh(1, 1, 2, P.branco); b.r(4, 2, 2, 3, C);
  }],
  garrafa: [4, 9, (b) => {
    b.r(1, 0, 2, 3, P.verde0); b.r(0, 3, 4, 6, P.verde1); b.lv(1, 4, 4, P.verde2);
  }],
  lanterna: [10, 30, (b) => {
    b.elipse(5, 29, 4, 1, P.sombra);
    b.r(4, 8, 2, 22, C); b.lv(5, 8, 21, P.madeira2);
    b.r(0, 0, 10, 10, C); b.r(1, 2, 8, 7, P.luz); b.r(2, 3, 6, 5, P.ouro3);
    b.lh(0, 0, 10, P.cinza0); b.lv(5, 2, 7, C);
  }],
  poste: [8, 20, (b) => {
    b.elipse(4, 19, 4, 1, P.sombra);
    b.r(1, 0, 6, 19, C); b.r(2, 1, 4, 17, P.madeira2); b.lv(2, 1, 17, P.madeira3);
    b.r(1, 4, 6, 2, P.cinza1);
  }],
  corda: [16, 10, (b) => {
    b.elipse(8, 6, 7, 4, P.areia0); b.elipse(8, 5, 6, 3, P.areia2); b.elipse(8, 5, 3, 1, P.areia0);
  }],
  bote: [40, 22, (b) => {
    b.elipse(20, 13, 19, 8, C); b.elipse(20, 12, 18, 7, P.madeira2); b.elipse(20, 11, 15, 5, P.madeira1);
    b.lh(6, 11, 28, P.madeira3); b.r(18, 5, 4, 13, P.madeira3);
  }],
  placa: [20, 22, (b) => {
    b.r(9, 10, 2, 12, C);
    b.r(0, 0, 20, 11, C); b.r(1, 1, 18, 9, P.madeira3); b.lh(1, 1, 18, P.madeira5);
    b.r(4, 3, 4, 4, P.ouro2); b.r(11, 3, 5, 1, P.madeira1); b.r(11, 6, 4, 1, P.madeira1);
  }],
  rede: [24, 16, (b) => {
    for (let y = 0; y < 16; y += 3) b.lh(0, y, 24, P.areia0);
    for (let x = 0; x < 24; x += 3) b.lv(x, 0, 16, P.areia0);
    b.p(5, 5, P.vermelho2); b.p(15, 9, P.vermelho2);
  }],
  estante: [32, 20, (b) => {
    b.r(0, 0, 32, 20, C); b.r(1, 1, 30, 18, P.madeira1);
    b.lh(1, 9, 30, P.madeira3); b.lh(1, 18, 30, P.madeira3);
    const cores = [P.verde1, P.vermelho1, P.ouro1, P.azul2, P.verde2, P.vermelho2];
    for (let i = 0; i < 9; i++) { b.r(2 + i * 3, 3, 2, 6, cores[i % 6]); b.p(2 + i * 3, 2, P.madeira5); }
    for (let i = 0; i < 6; i++) b.r(3 + i * 5, 12, 4, 6, P.madeira4);
  }],
  chamine: [14, 26, (b) => {
    b.r(0, 0, 14, 26, C); b.r(1, 1, 12, 24, P.pedra1);
    for (let y = 2; y < 24; y += 4) for (let x = (y % 8 ? 1 : 4); x < 12; x += 6) { b.r(x, y, 5, 3, P.pedra2); b.lh(x, y, 5, P.pedra3); }
    b.r(0, 0, 14, 3, P.pedra0); b.r(3, 0, 8, 2, P.preto);
  }],
  sino: [12, 16, (b) => {
    b.r(5, 0, 2, 3, C); b.r(2, 3, 8, 10, C); b.r(3, 3, 6, 9, P.ouro1); b.lv(4, 4, 7, P.ouro2); b.r(1, 12, 10, 2, P.ouro0); b.r(5, 14, 2, 2, P.ouro0);
  }],
};

export function criarObjetos(cena) {
  for (const [nome, [w, h, desenhar]] of Object.entries(OBJETOS)) {
    const { tex, ctx } = novaTextura(cena, "obj-" + nome, w, h);
    desenhar(pincel(ctx));
    tex.refresh();
  }
  // fogo: 4 quadros de chama
  const { tex, ctx } = novaTextura(cena, "fogo", 16 * 4, 16);
  for (let f = 0; f < 4; f++) {
    const b = pincel(ctx, f * 16, 0);
    const h = [10, 12, 11, 13][f], o = [0, 1, -1, 1][f];
    b.elipse(8, 14, 6, 2, P.vermelho1);
    b.elipse(8 + o, 15 - h / 2, 4, h / 2, P.vermelho2);
    b.elipse(8 - o, 15 - h / 3, 3, h / 3, P.ouro1);
    b.elipse(8, 14, 2, 2, P.ouro3);
  }
  tex.refresh();
  for (let i = 0; i < 4; i++) tex.add(i, 0, i * 16, 0, 16, 16);
  if (!cena.anims.exists("fogo")) cena.anims.create({ key: "fogo", frames: [0, 1, 2, 3].map((f) => ({ key: "fogo", frame: f })), frameRate: 8, repeat: -1 });
  // chama de vela: 2 quadros
  const v = novaTextura(cena, "chama", 8, 6);
  const bv = pincel(v.ctx);
  bv.r(1, 1, 2, 4, P.ouro2); bv.p(1, 0, P.ouro3); bv.r(5, 2, 2, 3, P.ouro2); bv.p(6, 1, P.ouro3);
  v.tex.refresh(); v.tex.add(0, 0, 0, 0, 4, 6); v.tex.add(1, 0, 4, 0, 4, 6);
  if (!cena.anims.exists("chama")) cena.anims.create({ key: "chama", frames: [{ key: "chama", frame: 0 }, { key: "chama", frame: 1 }], frameRate: 5, repeat: -1 });
}
