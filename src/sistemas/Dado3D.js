import { FONTE } from "../estilo.js";

// Dados de verdade em 3D (D6, D8 e D20): giram no ar, desaceleram e param com o resultado virado para você.
const PHI = (1 + Math.sqrt(5)) / 2;

function solido(tipo) {
  if (tipo === 6) {
    const v = [];
    for (const x of [-1, 1]) for (const y of [-1, 1]) for (const z of [-1, 1]) v.push([x, y, z]);
    const f = [[0, 1, 3, 2], [4, 6, 7, 5], [0, 4, 5, 1], [2, 3, 7, 6], [0, 2, 6, 4], [1, 5, 7, 3]];
    return { v, f };
  }
  if (tipo === 8) {
    const v = [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]];
    const f = [];
    for (const x of [0, 1]) for (const y of [2, 3]) for (const z of [4, 5]) f.push([x, y, z]);
    return { v, f };
  }
  // icosaedro: 12 vértices, 20 faces (triângulos com arestas de tamanho 2)
  const v = [];
  for (const a of [-1, 1]) for (const b of [-PHI, PHI]) { v.push([0, a, b]); v.push([a, b, 0]); v.push([b, 0, a]); }
  const d = (i, j) => Math.hypot(v[i][0] - v[j][0], v[i][1] - v[j][1], v[i][2] - v[j][2]);
  const f = [];
  for (let i = 0; i < 12; i++) for (let j = i + 1; j < 12; j++) for (let k = j + 1; k < 12; k++)
    if (Math.abs(d(i, j) - 2) < .01 && Math.abs(d(j, k) - 2) < .01 && Math.abs(d(i, k) - 2) < .01) f.push([i, j, k]);
  return { v, f };
}

const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const cruz = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const ponto = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const norm = (a) => { const l = Math.hypot(...a); return [a[0] / l, a[1] / l, a[2] / l]; };
const mulMV = (m, p) => [m[0] * p[0] + m[1] * p[1] + m[2] * p[2], m[3] * p[0] + m[4] * p[1] + m[5] * p[2], m[6] * p[0] + m[7] * p[1] + m[8] * p[2]];
const mulMM = (a, b) => {
  const r = new Array(9);
  for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) r[i * 3 + j] = a[i * 3] * b[j] + a[i * 3 + 1] * b[3 + j] + a[i * 3 + 2] * b[6 + j];
  return r;
};
// rotação de "ang" em volta de um eixo (fórmula de Rodrigues)
function rotEixo(e, ang) {
  const [x, y, z] = norm(e), c = Math.cos(ang), s = Math.sin(ang), t = 1 - c;
  return [t * x * x + c, t * x * y - s * z, t * x * z + s * y, t * x * y + s * z, t * y * y + c, t * y * z - s * x, t * x * z - s * y, t * y * z + s * x, t * z * z + c];
}
// rotação que leva o vetor a até o vetor b
function alinhar(a, b) {
  a = norm(a); b = norm(b);
  const c = ponto(a, b);
  if (c > .9999) return [1, 0, 0, 0, 1, 0, 0, 0, 1];
  if (c < -.9999) return rotEixo(Math.abs(a[0]) < .9 ? cruz(a, [1, 0, 0]) : cruz(a, [0, 1, 0]), Math.PI);
  return rotEixo(cruz(a, b), Math.acos(c));
}

const CORES = {
  osso: { face: [239, 230, 210], borda: 0x1c120c, numero: "#5a1818" },
  kraken: { face: [138, 74, 150], borda: 0x2a1630, numero: "#fff0a0" },
  ouro: { face: [240, 192, 74], borda: 0x5a3a08, numero: "#2e1b10" },
};

export function criarDado(cena, x, y, { tipo = 20, raio = 60, cor = "osso", depth = 9600 } = {}) {
  const { v, f } = solido(tipo);
  const escala = tipo === 20 ? 1 / Math.hypot(1, PHI) : tipo === 6 ? 1 / Math.sqrt(3) : 1;
  const vert = v.map((p) => p.map((c) => c * escala));
  // normal e centro de cada face, apontando para fora
  const faces = f.map((idx) => {
    const c = [0, 0, 0];
    idx.forEach((i) => { c[0] += vert[i][0]; c[1] += vert[i][1]; c[2] += vert[i][2]; });
    c[0] /= idx.length; c[1] /= idx.length; c[2] /= idx.length;
    let n = norm(cruz(sub(vert[idx[1]], vert[idx[0]]), sub(vert[idx[2]], vert[idx[0]])));
    if (ponto(n, c) < 0) { n = n.map((k) => -k); idx = [...idx].reverse(); }
    return { idx, c, n };
  });
  const paleta = CORES[cor];
  const g = cena.add.graphics().setDepth(depth);
  const sombra = cena.add.ellipse(x, y + raio * 1.05, raio * 1.6, raio * .35, 0x000000, .35).setDepth(depth - 1);
  const numeros = faces.map((_, i) => cena.add.text(0, 0, String(i + 1), {
    fontFamily: FONTE, fontSize: Math.round(raio * (tipo === 20 ? .34 : .5)) + "px", color: paleta.numero, fontStyle: "bold",
  }).setOrigin(.5).setDepth(depth + 1));
  const luz = norm([-.4, -.6, 1]);
  let M = rotEixo([1, 1, 0], .6);
  let pos = { x, y };

  function desenhar() {
    g.clear();
    const proj = vert.map((p) => { const q = mulMV(M, p); return [pos.x + q[0] * raio, pos.y + q[1] * raio, q[2]]; });
    const vis = faces.map((fc, i) => ({ i, fc, n: mulMV(M, fc.n), c: mulMV(M, fc.c) })).sort((a, b) => a.c[2] - b.c[2]);
    numeros.forEach((t) => t.setVisible(false));
    for (const { i, fc, n, c } of vis) {
      if (n[2] <= 0) continue;
      const brilho = .45 + .55 * Math.max(0, ponto(n, luz));
      const [r, gg, b] = paleta.face.map((k) => Math.min(255, Math.round(k * brilho)));
      const pts = fc.idx.map((k) => ({ x: proj[k][0], y: proj[k][1] }));
      g.fillStyle((r << 16) | (gg << 8) | b, 1).fillPoints(pts, true);
      g.lineStyle(Math.max(2, raio / 22), paleta.borda, 1).strokePoints(pts, true);
      if (n[2] > .35) {
        const t = numeros[i];
        t.setVisible(true).setPosition(pos.x + c[0] * raio, pos.y + c[1] * raio).setScale(.55 + .45 * n[2]).setAlpha(Math.min(1, (n[2] - .35) * 3));
      }
    }
  }
  desenhar();

  const dado = {
    g, sombra, numeros,
    set visivel(v) { g.setVisible(v); sombra.setVisible(v); if (!v) numeros.forEach((t) => t.setVisible(false)); else desenhar(); },
    destruir() { g.destroy(); sombra.destroy(); numeros.forEach((t) => t.destroy()); },
    // gira e para no resultado (1..tipo). Devolve uma Promise.
    rolar(resultado, duracao = 1300) {
      const alvo = faces[resultado - 1];
      numeros.forEach((n) => n.setColor(paleta.numero).setScale(1)); // apaga o destaque da rolagem anterior
      // para com a face do resultado quase de frente, levemente inclinada (parece 3D mesmo parado)
      const inclina = mulMM(rotEixo([1, 0, 0], -.32), rotEixo([0, 1, 0], .26));
      const final = mulMM(inclina, mulMM(rotEixo([0, 0, 1], (Math.random() - .5) * .4), alinhar(alvo.n, [0, 0, 1])));
      const eixo = norm([Math.random() - .5, Math.random() - .5, Math.random() * .4]);
      const voltas = Math.PI * 2 * (3 + Math.random() * 2);
      const pulo = raio * .9;
      return new Promise((ok) => {
        cena.tweens.addCounter({
          from: 0, to: 1, duration: duracao, ease: "Cubic.out",
          onUpdate: (tw) => {
            const t = tw.getValue();
            M = mulMM(rotEixo(eixo, voltas * (1 - t)), final);
            // pulinhos: sobe e quica cada vez menos
            const quique = Math.abs(Math.sin(t * Math.PI * 3)) * (1 - t) * pulo;
            pos.y = y - quique;
            sombra.setScale(1 - quique / (pulo * 2.2));
            desenhar();
          },
          onComplete: () => {
            M = final; pos.y = y; desenhar();
            numeros[resultado - 1].setColor("#bf4040");
            // o número sorteado fica vermelho e maior até a próxima rolagem (dá tempo de ler)
            cena.tweens.add({ targets: numeros[resultado - 1], scale: 1.35, duration: 180, yoyo: true, hold: 120 });
            ok(resultado);
          },
        });
      });
    },
  };
  return dado;
}
