import { P } from "./paleta.js";
import { pincel, novaTextura } from "./pincel.js";

// Cada personagem é uma folha de 9 quadros de 16x24:
// [baixo parado, baixo passo 1, baixo passo 2, cima x3, lado x3] (lado = olhando para a direita)
export const QW = 16, QH = 24;

export const ELENCO = {
  capitao: { pele: P.pele2, cabelo: P.madeira1, roupa: P.azul1, roupa2: P.azul0, calca: P.madeira2, botas: P.preto, chapeu: "tricornio", cinto: P.ouro1 },
  taverneiro: { pele: P.pele1, cabelo: null, careca: true, barba: P.cinza2, roupa: P.madeira3, roupa2: P.madeira1, calca: P.cinza0, botas: P.madeira0, avental: P.branco, brinco: true },
  anne: { pele: P.pele3, cabelo: P.vermelho1, cabeloLongo: true, roupa: P.verde1, roupa2: P.verde0, calca: P.madeira1, botas: P.madeira0, chapeu: "bandana", bandana: P.vermelho2, cinto: P.madeira0 },
  barbacinza: { pele: P.pele0, cabelo: P.cinza1, barba: P.cinza2, barbaLonga: true, roupa: P.vermelho1, roupa2: P.vermelho0, calca: P.cinza0, botas: P.preto, largo: true, cinto: P.madeira0 },
};

function quadro(b, p, dir, passo) {
  const c = P.contorno;
  const perna = (x, y0, alt) => { b.r(x, y0, 3, alt, p.calca); b.lv(x, y0, alt, c); b.lv(x + 2, y0, alt, c); b.r(x, y0 + alt, 3, 2, p.botas); };
  const largo = p.largo ? 1 : 0;
  const sobe = passo === 0 ? 0 : 1; // o corpo sobe um pixel no meio do passo
  const oy = -sobe + 1;

  if (dir === "lado") {
    // pernas: uma na frente da outra
    const a = passo === 1 ? -1 : passo === 2 ? 1 : 0;
    perna(6 + a, 17, 3 + (passo === 1 ? 0 : 1) - 1 + 1);
    perna(7 - a, 17, 4);
    // corpo
    b.r(5 - largo, 10 + oy, 7 + largo, 8, c);
    b.r(6 - largo, 11 + oy, 5 + largo, 6, p.roupa);
    b.lv(6 - largo, 11 + oy, 6, p.roupa2);
    if (p.avental) b.r(9, 12 + oy, 2, 5, p.avental);
    if (p.cinto) b.lh(6 - largo, 15 + oy, 5 + largo, p.cinto);
    // braço balançando
    const ba = passo === 1 ? 1 : passo === 2 ? -1 : 0;
    b.r(7 + ba, 11 + oy, 3, 5, c); b.r(8 + ba, 12 + oy, 1, 3, p.roupa2); b.p(8 + ba, 15 + oy, p.pele);
    // cabeça
    b.r(5, 2 + oy, 8, 9, c);
    b.r(6, 3 + oy, 6, 7, p.pele);
    b.p(10, 6 + oy, c);                 // olho
    b.p(12, 7 + oy, p.pele);            // nariz
    b.p(9, 8 + oy, P.pele0);            // boca
    if (p.cabelo && !p.careca) { b.r(6, 3 + oy, 6, 2, p.cabelo); b.r(6, 3 + oy, 2, 5, p.cabelo); }
    if (p.cabeloLongo) b.r(5, 5 + oy, 2, 7, p.cabelo);
    if (p.barba) { b.r(8, 8 + oy, 4, 2 + (p.barbaLonga ? 2 : 0), p.barba); }
    if (p.brinco) b.p(7, 7 + oy, P.ouro2);
    chapeu(b, p, "lado", oy);
    return;
  }

  // pernas (baixo e cima)
  const l = passo === 1 ? 1 : 0, rr = passo === 2 ? 1 : 0;
  perna(5, 17 - l, 4);
  perna(8, 17 - rr, 4);
  // corpo
  b.r(4 - largo, 10 + oy, 8 + largo * 2, 8, c);
  b.r(5 - largo, 11 + oy, 6 + largo * 2, 6, p.roupa);
  b.lh(5 - largo, 16 + oy, 6 + largo * 2, p.roupa2);
  if (dir === "baixo") {
    if (p.avental) b.r(6, 12 + oy, 4, 5, p.avental);
    else b.lv(8, 11 + oy, 5, p.roupa2);
    if (p.cinto) { b.lh(5 - largo, 15 + oy, 6 + largo * 2, p.cinto); b.p(8, 15 + oy, P.ouro2); }
  }
  // braços balançando
  const ae = passo === 1 ? -1 : passo === 2 ? 1 : 0;
  b.r(3 - largo, 11 + oy + ae, 2, 5, c); b.p(3 - largo, 15 + oy + ae, p.pele);
  b.r(11 + largo, 11 + oy - ae, 2, 5, c); b.p(12 + largo, 15 + oy - ae, p.pele);
  b.lv(4 - largo, 12 + oy + ae, 3, p.roupa2); b.lv(11 + largo, 12 + oy - ae, 3, p.roupa2);
  // cabeça
  b.r(4, 2 + oy, 8, 9, c);
  b.r(5, 3 + oy, 6, 7, p.pele);
  if (dir === "baixo") {
    b.p(6, 6 + oy, c); b.p(9, 6 + oy, c);          // olhos
    b.p(5, 7 + oy, P.vermelho2); b.p(10, 7 + oy, P.vermelho2); // bochechas
    b.lh(7, 8 + oy, 2, P.pele0);                   // boca
    if (p.cabelo && !p.careca) { b.r(5, 3 + oy, 6, 2, p.cabelo); b.p(5, 5 + oy, p.cabelo); b.p(10, 5 + oy, p.cabelo); }
    if (p.cabeloLongo) { b.r(4, 5 + oy, 1, 7, p.cabelo); b.r(11, 5 + oy, 1, 7, p.cabelo); }
    if (p.careca) b.p(6, 3 + oy, P.pele3);
    if (p.barba) { b.r(5, 8 + oy, 6, 2, p.barba); b.lh(7, 8 + oy, 2, P.pele0); if (p.barbaLonga) b.r(6, 10 + oy, 4, 2, p.barba); }
    if (p.brinco) b.p(11, 7 + oy, P.ouro2);
  } else {
    // de costas: só cabelo/careca
    if (p.cabelo && !p.careca) b.r(5, 3 + oy, 6, 7, p.cabelo);
    if (p.cabeloLongo) b.r(5, 9 + oy, 6, 3, p.cabelo);
    if (p.careca) { b.p(6, 4 + oy, P.pele3); b.lh(5, 8 + oy, 6, p.barba || p.pele); }
  }
  chapeu(b, p, dir, oy);
}

function chapeu(b, p, dir, oy) {
  const c = P.contorno;
  if (p.chapeu === "tricornio") {
    if (dir === "lado") {
      b.r(3, 1 + oy, 11, 3, c); b.r(4, 1 + oy, 9, 2, P.preto); b.lh(4, 3 + oy, 9, P.ouro1);
      b.r(6, 0 + oy, 5, 1, P.preto);
    } else {
      b.r(2, 1 + oy, 12, 3, c); b.r(3, 1 + oy, 10, 2, P.preto); b.lh(3, 3 + oy, 10, P.ouro1);
      b.r(5, 0 + oy, 6, 1, P.preto);
      if (dir === "baixo") b.p(8, 2 + oy, P.branco); // caveirinha
    }
  } else if (p.chapeu === "bandana") {
    if (dir === "lado") { b.r(5, 2 + oy, 8, 2, p.bandana); b.r(4, 4 + oy, 2, 2, p.bandana); }
    else { b.r(4, 2 + oy, 8, 2, p.bandana); b.p(6, 2 + oy, P.branco); if (dir === "cima") b.r(7, 4 + oy, 2, 3, p.bandana); }
  }
}

export function criarPersonagem(cena, chave, p) {
  const { tex, ctx } = novaTextura(cena, chave, QW * 9, QH);
  ["baixo", "cima", "lado"].forEach((dir, d) => {
    for (let passo = 0; passo < 3; passo++) quadro(pincel(ctx, (d * 3 + passo) * QW, 0), p, dir, passo);
  });
  tex.refresh();
  // fatias numeradas 0..8 para as animações
  for (let i = 0; i < 9; i++) tex.add(i, 0, i * QW, 0, QW, QH);
  const anim = (nome, frames, fps) => {
    const k = `${chave}-${nome}`;
    if (!cena.anims.exists(k)) cena.anims.create({ key: k, frames: frames.map((f) => ({ key: chave, frame: f })), frameRate: fps, repeat: -1 });
  };
  anim("parado-baixo", [0], 1); anim("parado-cima", [3], 1); anim("parado-lado", [6], 1);
  anim("andar-baixo", [1, 0, 2, 0], 8); anim("andar-cima", [4, 3, 5, 3], 8); anim("andar-lado", [7, 6, 8, 6], 8);
}

// Retrato 48x48 para os diálogos, com os mesmos traços do personagem.
export function criarRetrato(cena, chave, p) {
  const { tex, ctx } = novaTextura(cena, chave, 48, 48);
  const b = pincel(ctx);
  const c = P.contorno;
  // ombros
  b.r(6, 36, 36, 12, c); b.r(7, 37, 34, 11, p.roupa); b.r(7, 44, 34, 4, p.roupa2);
  if (p.avental) b.r(14, 38, 20, 10, p.avental);
  // pescoço e cabeça
  b.r(19, 30, 10, 8, p.pele); b.lh(19, 37, 10, P.pele0);
  b.elipse(24, 20, 12, 14, c);
  b.elipse(24, 20, 11, 13, p.pele);
  b.r(15, 24, 4, 2, "#d88a6e"); b.r(30, 24, 4, 2, "#d88a6e");
  // olhos
  for (const x of [18, 28]) { b.r(x, 18, 3, 3, P.branco); b.r(x + 1, 19, 2, 2, P.preto); b.p(x + 1, 19, P.branco); }
  b.r(17, 15, 5, 1, p.barba || p.cabelo || P.madeira1); b.r(27, 15, 5, 1, p.barba || p.cabelo || P.madeira1); // sobrancelhas
  b.r(23, 21, 2, 5, P.pele0); b.p(25, 25, P.pele0); // nariz
  b.r(21, 29, 6, 1, P.pele0); // boca
  // cabelo
  if (p.cabelo && !p.careca) { b.r(13, 7, 22, 6, p.cabelo); b.r(12, 10, 4, 10, p.cabelo); b.r(33, 10, 3, 10, p.cabelo); }
  if (p.cabeloLongo) { b.r(10, 14, 5, 24, p.cabelo); b.r(33, 14, 5, 24, p.cabelo); }
  if (p.careca) { b.r(17, 9, 5, 2, P.pele3); b.r(12, 16, 3, 7, p.barba); b.r(34, 16, 3, 7, p.barba); }
  // barba
  if (p.barba) {
    b.elipse(24, 31, 10, p.barbaLonga ? 8 : 5, p.barba);
    b.r(20, 28, 8, 2, p.barba); b.r(21, 29, 6, 1, P.pele0);
    for (let x = 16; x < 33; x += 3) b.p(x, 33, P.cinza1);
  }
  if (p.brinco) { b.r(35, 24, 2, 3, P.ouro2); b.p(35, 24, P.ouro3); }
  // chapéus
  if (p.chapeu === "tricornio") {
    b.r(6, 6, 36, 5, c); b.r(7, 6, 34, 4, P.preto); b.lh(7, 10, 34, P.ouro1);
    b.r(14, 1, 20, 6, P.preto); b.r(22, 3, 4, 3, P.branco); b.p(23, 4, P.preto); b.p(24, 4, P.preto);
  } else if (p.chapeu === "bandana") {
    b.r(12, 6, 24, 6, p.bandana); b.r(36, 9, 5, 4, p.bandana); b.r(38, 12, 3, 5, p.bandana);
    for (const [x, y] of [[16, 8], [22, 7], [28, 9], [33, 7]]) b.p(x, y, P.branco);
  }
  if (p.cinto) b.r(7, 46, 34, 2, p.cinto);
  tex.refresh();
}
