import { audio } from "./Som.js";
import { freq, metal, tambor, sino, ruido } from "./Instrumentos.js";

// Efeitos sonoros curtos (luta, sino, moedas). Todos feitos na hora, sem arquivos.
// Se o som ainda não foi ligado (antes do primeiro clique), não fazem nada.

function pronto() {
  const a = audio();
  return a && a.ctx.state === "running" ? a : null;
}

// ruído que "varre" de uma frequência a outra (whoosh, corte de espada, splash)
function varrer(a, t, de, ate, dur, forca, tipo = "bandpass", q = 1.2) {
  const { ctx, efeitos } = a;
  const s = ruido(ctx), f = ctx.createBiquadFilter(), g = ctx.createGain();
  f.type = tipo; f.Q.value = q;
  f.frequency.setValueAtTime(de, t); f.frequency.exponentialRampToValueAtTime(ate, t + dur);
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(forca, t + dur * 0.2); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  s.connect(f).connect(g).connect(efeitos);
  s.start(t, Math.random() * 0.5); s.stop(t + dur + 0.05);
}

function tom(a, t, f, dur, forca, tipo = "sine", ate = null) {
  const { ctx, efeitos } = a;
  const o = ctx.createOscillator(), g = ctx.createGain();
  o.type = tipo; o.frequency.setValueAtTime(f, t);
  if (ate) o.frequency.exponentialRampToValueAtTime(ate, t + dur);
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(forca, t + 0.008); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g).connect(efeitos); o.start(t); o.stop(t + dur + 0.05);
}

// dado rolando na mesa: vários "toc" de madeira, cada vez mais espaçados
export function somDado(segundos = 1.1) {
  const a = pronto(); if (!a) return;
  let t = a.ctx.currentTime, passo = 0.045;
  while (t < a.ctx.currentTime + segundos) {
    tom(a, t, 700 + Math.random() * 900, 0.05, 0.18 * (1 - (t - a.ctx.currentTime) / segundos) + 0.04, "triangle");
    varrer(a, t, 3000, 2000, 0.03, 0.06);
    t += passo; passo *= 1.16;
  }
}

// golpe de espada que acertou: corte + impacto
export function somAcerto() {
  const a = pronto(); if (!a) return;
  const t = a.ctx.currentTime;
  varrer(a, t, 6000, 900, 0.18, 0.5);
  tom(a, t + 0.08, 160, 0.25, 0.6, "sine", 50);
  varrer(a, t + 0.08, 1200, 300, 0.2, 0.3, "lowpass");
}

// golpe que errou: só o vento da espada
export function somErro() {
  const a = pronto(); if (!a) return;
  varrer(a, a.ctx.currentTime, 800, 3500, 0.3, 0.25);
}

// o inimigo acertou o capitão: pancada pesada
export function somDano() {
  const a = pronto(); if (!a) return;
  const t = a.ctx.currentTime;
  tambor(a.ctx, a.efeitos, t, 0, 0, 1);
  varrer(a, t, 900, 150, 0.35, 0.5, "lowpass");
}

// tentáculo batendo na água (o inimigo errou, ou um tentáculo subindo)
export function somAgua() {
  const a = pronto(); if (!a) return;
  const t = a.ctx.currentTime;
  tom(a, t, 90, 0.4, 0.4, "sine", 40);
  varrer(a, t + 0.03, 2500, 600, 0.6, 0.35, "bandpass", 0.6);
}

// guarda alta: metal batendo
export function somDefesa() {
  const a = pronto(); if (!a) return;
  const t = a.ctx.currentTime;
  for (const [f, forca] of [[523, 0.2], [1307, 0.1], [2093, 0.06]]) tom(a, t, f, 0.5, forca, "triangle");
}

// gole de rum: bolhas descendo
export function somBeber() {
  const a = pronto(); if (!a) return;
  const t = a.ctx.currentTime;
  for (let i = 0; i < 5; i++) tom(a, t + i * 0.13, 320 - i * 25, 0.1, 0.25, "sine", 180 - i * 15);
}

// fuga: passos rápidos nas tábuas
export function somFuga() {
  const a = pronto(); if (!a) return;
  const t = a.ctx.currentTime;
  for (let i = 0; i < 6; i++) tom(a, t + i * 0.11, 140 + (i % 2) * 30, 0.08, 0.35, "triangle", 80);
}

// vitória: fanfarra subindo em Ré maior
export function somVitoria() {
  const a = pronto(); if (!a) return;
  const t = a.ctx.currentTime;
  [["D4", 0, 0.18], ["F#4", 0.18, 0.18], ["A4", 0.36, 0.18], ["D5", 0.54, 0.9]].forEach(([n, d, dur]) => {
    metal(a.ctx, a.efeitos, t + d, freq(n), dur, 1);
    metal(a.ctx, a.efeitos, t + d, freq(n) / 2, dur, 0.6);
  });
  tambor(a.ctx, a.efeitos, t + 0.54, 0, 0, 0.9);
}

// derrota: notas graves descendo
export function somDerrota() {
  const a = pronto(); if (!a) return;
  const t = a.ctx.currentTime;
  [["A3", 0], ["F3", 0.45], ["D3", 0.9], ["C#3", 1.35]].forEach(([n, d]) => metal(a.ctx, a.efeitos, t + d, freq(n), 0.5, 0.8));
}

// o sino do píer: DONG
export function somSino() {
  const a = pronto(); if (!a) return;
  const t = a.ctx.currentTime;
  for (const [f, forca] of [[freq("D3"), 1], [freq("D3") * 2.4, 0.5], [freq("D3") * 3.9, 0.3]]) sino(a.ctx, a.efeitos, t, f, 3.5, forca * 1.6);
}

// moedas: tlim-tlim
export function somMoedas() {
  const a = pronto(); if (!a) return;
  const t = a.ctx.currentTime;
  for (let i = 0; i < 4; i++) tom(a, t + i * 0.07, 2400 + Math.random() * 1200, 0.15, 0.12, "triangle");
}
