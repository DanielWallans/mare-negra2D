// Recorta as folhas geradas e grava as texturas finais em public/arte/hd (2 px por pixel do mundo).
const { PNG } = require(process.env.PNGJS || "pngjs");
const fs = require("fs"), path = require("path");
const RAIZ = path.join(__dirname, "folhas"); // folhas originais geradas
const SAIDA = path.join(__dirname, "..", "public", "arte", "hd");
fs.mkdirSync(SAIDA, { recursive: true });
const HD = 2;
const ler = (n) => PNG.sync.read(fs.readFileSync(path.join(RAIZ, n)));

// recorte + redução por média (pré-multiplicada pelo alfa)
function reduzir(src, [sx, sy, sw, sh], ow, oh) {
  const out = new PNG({ width: ow, height: oh });
  for (let y = 0; y < oh; y++) for (let x = 0; x < ow; x++) {
    const ax = sx + (x * sw) / ow, bx = sx + ((x + 1) * sw) / ow, ay = sy + (y * sh) / oh, by = sy + ((y + 1) * sh) / oh;
    let r = 0, g = 0, b = 0, a = 0, n = 0;
    for (let yy = Math.floor(ay); yy < Math.ceil(by); yy++) for (let xx = Math.floor(ax); xx < Math.ceil(bx); xx++) {
      const i = (yy * src.width + xx) * 4, al = src.data[i + 3];
      r += src.data[i] * al; g += src.data[i + 1] * al; b += src.data[i + 2] * al; a += al; n++;
    }
    const o = (y * ow + x) * 4;
    out.data[o] = a ? r / a : 0; out.data[o + 1] = a ? g / a : 0; out.data[o + 2] = a ? b / a : 0;
    out.data[o + 3] = a / n > 110 ? 255 : 0; // alfa duro: borda de pixel art
  }
  return out;
}
const gravar = (png, nome) => fs.writeFileSync(path.join(SAIDA, nome + ".png"), PNG.sync.write(png));
function colar(dst, src, dx, dy, f = (c) => c) {
  for (let y = 0; y < src.height; y++) for (let x = 0; x < src.width; x++) {
    const i = (y * src.width + x) * 4, o = ((dy + y) * dst.width + dx + x) * 4;
    const c = f([src.data[i], src.data[i + 1], src.data[i + 2], src.data[i + 3]], x, y);
    for (let k = 0; k < 4; k++) dst.data[o + k] = c[k];
  }
}

// objetos: [chave, folha, caixa, largura no mundo, altura no mundo (opcional)]
const OBJ = JSON.parse(fs.readFileSync(path.join(__dirname, "objetos.json"), "utf8"));
const lista = {};
for (const [chave, folha, caixa, lw, lh] of OBJ) {
  const h = lh ?? Math.max(1, Math.round((lw * caixa[3]) / caixa[2]));
  gravar(reduzir(ler(folha), caixa, lw * HD, h * HD), chave);
  lista[chave] = [lw, h];
}

// personagens: folha 3x3 (frente, costas, lado) x (parado, passo, passo) -> 9 quadros de 16x24 do mundo
const caixasDe = (png) => JSON.parse(require("child_process").execFileSync(process.execPath, [path.join(__dirname, "caixas.cjs"), png], { env: process.env }).toString());
for (const chave of ["capitao", "taverneiro", "anne", "barbacinza", "garcom", "bebado", "pescador", "vigia"]) {
  const arq = path.join(RAIZ, chave + "-sheet.png"), src = ler(chave + "-sheet.png");
  let cx = caixasDe(arq).sort((a, b) => a[1] - b[1]);
  const linhas = [cx.slice(0, 3), cx.slice(3, 6), cx.slice(6, 9)].map((l) => l.sort((a, b) => a[0] - b[0]));
  const QW = 16 * HD, QH = 24 * HD, alt = Math.max(...cx.map((c) => c[3])), esc = (QH - 2) / alt;
  const folha = new PNG({ width: QW * 9, height: QH });
  linhas.flat().forEach((c, i) => {
    const w = Math.min(QW, Math.round(c[2] * esc)), h = Math.round(c[3] * esc);
    colar(folha, reduzir(src, c.slice(0, 4), w, h), i * QW + Math.floor((QW - w) / 2), QH - h);
  });
  gravar(folha, chave);
  lista[chave] = [16 * 9, 24, 16, 24];
}

// tentáculos: 3 quadros de 16x58 do mundo
{
  const src = ler("kraken-sheet.png"), QW = 16 * HD, QH = 58 * HD;
  const cx = [[278,139,74,270],[355,139,75,270],[433,168,73,241]];
  const folha = new PNG({ width: QW * 3, height: QH }), esc = QH / 270;
  cx.forEach((c, i) => { const w = Math.min(QW, Math.round(c[2] * esc)), h = Math.round(c[3] * esc); colar(folha, reduzir(src, c, w, h), i * QW + Math.floor((QW - w) / 2), QH - h); });
  gravar(folha, "tentaculo");
  lista.tentaculo = [48, 58, 16, 58];
}

// deixa a borda do tile casar com o vizinho: perto da borda mistura com o tile deslocado pela metade
function semEmenda(p) {
  const n = p.width, h = n / 2, q = new PNG({ width: n, height: n });
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    const d = Math.min(x, n - 1 - x, y, n - 1 - y), w = Math.max(0, 1 - d / (n / 4));
    const i = (y * n + x) * 4, j = (((y + h) % n) * n + (x + h) % n) * 4;
    for (let k = 0; k < 4; k++) q.data[i + k] = p.data[i + k] * (1 - w) + p.data[j + k] * w;
  }
  return q;
}

// quadros de animação soltos: [chave, folha, caixas, largura e altura do quadro no mundo]
const QUADROS = [
  ["fogo", "fogo-sheet.png", [[2,25,23,39],[33,22,23,42],[63,31,24,33],[93,24,24,40]], 12, 20],
  ["chama", "fogo-sheet.png", [[8,78,11,26],[39,82,10,22],[70,85,10,19],[100,79,10,25]], 4, 9],
];
for (const [chave, arq, cx, lw, lh] of QUADROS) {
  const src = ler(arq), QW = lw * HD, QH = lh * HD, alt = Math.max(...cx.map((c) => c[3])), esc = Math.min(QH / alt, QW / Math.max(...cx.map((c) => c[2])));
  const folha = new PNG({ width: QW * cx.length, height: QH });
  cx.forEach((c, i) => { const w = Math.max(1, Math.round(c[2] * esc)), h = Math.max(1, Math.round(c[3] * esc)); colar(folha, reduzir(src, c, w, h), i * QW + Math.floor((QW - w) / 2), QH - h); });
  gravar(folha, chave);
  lista[chave] = [lw * cx.length, lh, lw, lh];
}

// tiles: cada célula da folha tem 128 px -> 16 px do mundo (32 px HD)
const T = 16 * HD, folha = ler("tiles-sheet.png");
const cel = (c, l) => reduzir(folha, [c * 128 + 4, l * 128 + 4, 120, 120], T, T); // sem a linha da grade da folha
const TILES = JSON.parse(fs.readFileSync(path.join(__dirname, "tiles.json"), "utf8"));
const tira = new PNG({ width: TILES.length * T, height: T });
TILES.forEach((t, i) => {
  if (!t) return;
  if (t.folha) return colar(tira, reduzir(ler(t.folha), t.caixa, T, T), i * T, 0); // tile de outra folha
  const [c, l, efeito] = t;
  const fx = {
    escuro: ([r, g, b, a]) => [r * .6, g * .6, b * .7, a],
    breu: () => [9, 11, 16, 255],
    espelho: (c0) => c0,
    espuma: ([r, g, b, a], x, y) => (y < 3 || (y < 5 && (x * 7 + y) % 5 === 0) ? [150, 175, 190, 255] : [r, g, b, a]),
  }[efeito];
  let p = cel(c, l);
  if (efeito === "semPlaca" || efeito === "semLanterna") {
    // cobre a lanterna da direita com o lado esquerdo espelhado (mesmo poste de madeira)
    const q = new PNG({ width: 128, height: 128 });
    for (let y = 0; y < 128; y++) for (let x = 0; x < 128; x++) {
      const sx = efeito === "semPlaca" ? (x >= 64 && y < 100 ? 127 - x : x) : (x >= 90 && y >= 24 && y < 88 ? 127 - x : x);
      const i = ((l * 128 + y) * folha.width + c * 128 + sx) * 4, o = (y * 128 + x) * 4;
      for (let k = 0; k < 4; k++) q.data[o + k] = folha.data[i + k];
    }
    p = reduzir(q, [0, 0, 128, 128], T, T);
  }
  if (efeito === "espelho") { const q = new PNG({ width: T, height: T }); colar(q, p, 0, 0, (_c, x, y) => { const i = (y * T + (T - 1 - x)) * 4; return [...p.data.slice(i, i + 4)]; }); p = q; }
  if (efeito === "deslocar") { const q = new PNG({ width: T, height: T }); colar(q, p, 0, 0, (_c, x, y) => { const i = (((y + 1) % T) * T + (x + 3) % T) * 4; return [...p.data.slice(i, i + 4)]; }); p = q; }
  if ([8, 9, 10, 11, 13].includes(i)) p = semEmenda(p);
  colar(tira, p, i * T, 0, fx);
});
gravar(tira, "tiles");
fs.writeFileSync(path.join(SAIDA, "lista.json"), JSON.stringify(lista));
console.log("ok", Object.keys(lista).length, "objetos");
