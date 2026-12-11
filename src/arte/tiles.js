import { P, semente } from "./paleta.js";
import { pincel, novaTextura } from "./pincel.js";

export const T = 16; // tamanho do tile

// Índices do tileset (a ordem importa: é a posição no desenho)
export const TILE = {
  VAZIO: 0,
  CHAO_A: 1, CHAO_B: 2, CHAO_C: 3,
  PAREDE: 4, PAREDE_JANELA: 5, PAREDE_PRATELEIRA: 6, TOPO: 7,
  PEDRA: 8, AGUA_A: 9, AGUA_B: 10, AGUA_BORDA: 11,
  PIER: 12, AREIA: 13, FACHADA: 14, FACHADA_JANELA: 15,
  PORTA: 16, SOLEIRA: 17, BALCAO_TOPO: 18, BALCAO_FRENTE: 19,
  PIER_PONTA: 20, TELHADO: 21,
  // parede da taverna em duas metades (cima e baixo), 4 variações cada
  PAREDE_CIMA: [22, 23, 24, 25], PAREDE_BAIXO: [26, 27, 28, 29],
};
const TOTAL = 30;

// Tiles que bloqueiam a passagem
export const SOLIDOS = [
  TILE.PAREDE, TILE.PAREDE_JANELA, TILE.PAREDE_PRATELEIRA, TILE.TOPO,
  TILE.AGUA_A, TILE.AGUA_B, TILE.AGUA_BORDA, TILE.FACHADA, TILE.FACHADA_JANELA,
  TILE.BALCAO_TOPO, TILE.BALCAO_FRENTE, TILE.TELHADO,
  ...TILE.PAREDE_CIMA, ...TILE.PAREDE_BAIXO,
];

function chao(b, rng, base) {
  const cores = [[P.madeira2, P.madeira3], [P.madeira3, P.madeira2], [P.madeira2, P.madeira2]][base];
  for (let i = 0; i < 4; i++) {
    const y = i * 4;
    const c = cores[i % 2];
    b.r(0, y, 16, 4, c);
    b.lh(0, y, 16, P.madeira4);           // borda clara de cima
    b.lh(0, y + 3, 16, P.madeira1);       // sombra de baixo
    const junta = Math.floor(rng() * 14) + 1;
    b.lv(junta, y, 4, P.madeira1);        // emenda entre tábuas
    for (let k = 0; k < 3; k++) b.p(Math.floor(rng() * 16), y + 1 + Math.floor(rng() * 2), rng() < .5 ? P.madeira1 : P.madeira4);
  }
  if (base === 1) { b.r(6, 9, 2, 1, P.madeira1); b.p(7, 10, P.madeira0); } // nó da madeira
}

function parede(b, rng) {
  for (let x = 0; x < 16; x += 4) {
    b.r(x, 0, 4, 16, x % 8 ? P.parede2 : P.parede3);
    b.lv(x, 0, 16, P.parede1);
  }
  for (let k = 0; k < 6; k++) b.p(Math.floor(rng() * 16), Math.floor(rng() * 12) + 2, P.parede1);
  b.r(0, 0, 16, 3, P.madeira1); b.lh(0, 0, 16, P.madeira3); // viga
  b.r(0, 13, 16, 3, P.madeira0); b.lh(0, 13, 16, P.madeira2); // rodapé
}

function pedra(b, rng) {
  // calçamento: pedrinhas arredondadas, pouco contraste
  b.r(0, 0, 16, 16, P.pedra1);
  const linhas = [[0, 0], [2, 5], [0, 10]];
  for (const [ox, y] of linhas) {
    for (let x = ox - 4; x < 16; x += 6) {
      const c = rng() < .35 ? P.pedra2 : rng() < .5 ? P.pedra1 : "#7d7787";
      b.r(x + 1, y + 1, 4, 3, c);
      b.lh(x + 1, y + 1, 4, rng() < .6 ? P.pedra2 : "#958fa0");
      b.p(x + 1, y + 4, P.pedra0);
    }
  }
}

function agua(b, rng, quadro) {
  b.r(0, 0, 16, 16, P.agua1);
  for (let k = 0; k < 9; k++) b.p(Math.floor(rng() * 16), Math.floor(rng() * 16), P.agua0);
  const ondas = [[2, 3], [9, 6], [4, 11], [12, 13], [0, 8]];
  for (const [x, y] of ondas) {
    const dx = quadro ? 2 : 0;
    b.lh((x + dx) % 14, y, 3, P.agua2);
    b.p((x + dx + 1) % 14, y - 1, P.agua3);
  }
}

function pier(b, rng, ponta) {
  b.r(0, 0, 16, 16, P.madeira0);
  for (let x = 0; x < 16; x += 4) {
    b.r(x, 0, 3, 16, x % 8 ? P.madeira3 : P.madeira4);
    b.lv(x, 0, 16, P.madeira5);
    const junta = Math.floor(rng() * 12) + 2;
    b.lh(x, junta, 3, P.madeira1);
    b.p(x + 1, 2, P.pedra3); b.p(x + 1, 13, P.pedra3); // pregos
  }
  if (ponta) { b.r(0, 0, 16, 2, P.madeira1); b.lh(0, 0, 16, P.madeira4); }
}

function fachada(b, rng, janela) {
  // tábuas horizontais em cima, pedra embaixo
  for (let y = 0; y < 10; y += 3) {
    b.r(0, y, 16, 3, y % 6 ? P.madeira2 : P.madeira3);
    b.lh(0, y + 2, 16, P.madeira1);
  }
  b.r(0, 10, 16, 6, P.pedra1);
  for (let x = 0; x < 16; x += 5) { b.r(x, 11, 4, 2, P.pedra2); b.r(x + 2, 14, 4, 2, P.pedra2); }
  b.lh(0, 10, 16, P.pedra0);
  if (janela) {
    b.r(3, 1, 10, 8, P.madeira0);
    b.r(4, 2, 8, 6, P.luz);
    b.lv(8, 2, 6, P.madeira1); b.lh(4, 5, 8, P.madeira1);
    b.r(3, 9, 10, 1, P.madeira4);
  }
}

const DESENHOS = {
  [TILE.CHAO_A]: (b, rng) => chao(b, rng, 0),
  [TILE.CHAO_B]: (b, rng) => chao(b, rng, 1),
  [TILE.CHAO_C]: (b, rng) => chao(b, rng, 2),
  [TILE.PAREDE]: (b, rng) => parede(b, rng),
  [TILE.PAREDE_JANELA]: (b, rng) => {
    parede(b, rng);
    b.r(3, 3, 10, 9, P.madeira1);
    b.r(4, 4, 8, 7, P.vidro);
    b.r(4, 4, 3, 2, P.branco);
    b.lv(8, 4, 7, P.madeira1); b.lh(4, 7, 8, P.madeira1);
    b.r(2, 12, 12, 1, P.madeira4);
  },
  [TILE.PAREDE_PRATELEIRA]: (b, rng) => {
    parede(b, rng);
    b.r(0, 7, 16, 2, P.madeira4); b.lh(0, 8, 16, P.madeira1);
    const garrafas = [P.verde2, P.vermelho1, P.ouro1, P.azul2, P.verde1];
    for (let i = 0; i < 5; i++) {
      const x = 1 + i * 3, h = 3 + Math.floor(rng() * 2);
      b.r(x, 7 - h, 2, h, garrafas[(i + Math.floor(rng() * 5)) % 5]);
      b.p(x, 7 - h - 1, P.madeira5);
      b.p(x, 7 - h + 1, P.branco);
    }
  },
  [TILE.TOPO]: (b) => {
    b.r(0, 0, 16, 16, P.parede0);
    b.lh(0, 15, 16, P.parede2);
    b.p(3, 5, P.parede1); b.p(11, 9, P.parede1);
  },
  [TILE.PEDRA]: (b, rng) => pedra(b, rng),
  [TILE.AGUA_A]: (b, rng) => agua(b, rng, 0),
  [TILE.AGUA_B]: (b, rng) => agua(b, rng, 1),
  [TILE.AGUA_BORDA]: (b, rng) => {
    agua(b, rng, 0);
    b.r(0, 0, 16, 3, P.agua0);
    for (let x = 0; x < 16; x += 3) b.p(x + (x % 2), 3, P.espuma);
  },
  [TILE.PIER]: (b, rng) => pier(b, rng, false),
  [TILE.PIER_PONTA]: (b, rng) => pier(b, rng, true),
  [TILE.AREIA]: (b, rng) => {
    b.r(0, 0, 16, 16, P.areia1);
    for (let k = 0; k < 14; k++) b.p(Math.floor(rng() * 16), Math.floor(rng() * 16), rng() < .5 ? P.areia0 : P.areia2);
  },
  [TILE.FACHADA]: (b, rng) => fachada(b, rng, false),
  [TILE.FACHADA_JANELA]: (b, rng) => fachada(b, rng, true),
  [TILE.PORTA]: (b) => {
    b.r(0, 0, 16, 16, P.madeira0);
    b.r(2, 1, 12, 15, P.madeira2);
    for (let x = 2; x < 14; x += 3) b.lv(x, 1, 15, P.madeira1);
    b.lh(2, 5, 12, P.madeira0); b.lh(2, 11, 12, P.madeira0);
    b.r(11, 8, 2, 2, P.ouro2);
  },
  [TILE.SOLEIRA]: (b) => {
    b.r(0, 0, 16, 16, P.madeira1);
    b.r(1, 0, 14, 16, P.madeira3);
    b.lh(1, 0, 14, P.madeira5);
    b.lh(1, 15, 14, P.madeira0);
  },
  [TILE.BALCAO_TOPO]: (b) => {
    b.r(0, 0, 16, 16, P.madeira4);
    b.lh(0, 0, 16, P.madeira5);
    b.lh(0, 15, 16, P.madeira2);
    b.lh(0, 5, 16, P.madeira3); b.lh(0, 10, 16, P.madeira3);
    b.p(4, 3, P.madeira5); b.p(12, 8, P.madeira5);
  },
  [TILE.BALCAO_FRENTE]: (b) => {
    b.r(0, 0, 16, 16, P.madeira1);
    b.r(1, 2, 6, 11, P.madeira2); b.r(9, 2, 6, 11, P.madeira2);
    b.lh(1, 2, 6, P.madeira3); b.lh(9, 2, 6, P.madeira3);
    b.lh(0, 0, 16, P.madeira3);
    b.r(0, 14, 16, 2, P.madeira0);
  },
  [TILE.TELHADO]: (b) => {
    for (let y = 0; y < 16; y += 4) {
      b.r(0, y, 16, 4, y % 8 ? P.vermelho0 : P.vermelho1);
      for (let x = (y % 8) / 2; x < 16; x += 4) b.lv(x, y, 4, P.vermelho0);
      b.lh(0, y + 3, 16, P.preto);
    }
  },
};

export function criarTileset(cena) {
  const { tex, ctx } = novaTextura(cena, "tiles", TOTAL * T, T);
  for (let i = 1; i < TOTAL; i++) {
    const desenhar = DESENHOS[i];
    if (desenhar) desenhar(pincel(ctx, i * T, 0), semente(1000 + i));
  }
  tex.refresh();
}
