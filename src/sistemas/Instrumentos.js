// "Instrumentos" feitos com osciladores do Web Audio.
// Cada função toca UMA nota: recebe o contexto de áudio, para onde mandar o som,
// o momento exato (t, em segundos), a frequência, a duração e a força (0 a 1).

// nota "D4", "F#3", "Bb2" -> frequência em Hz (A4 = 440)
const SEMITOM = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
export function freq(nota) {
  const m = /^([A-G])([#b]?)(-?\d)$/.exec(nota);
  const s = SEMITOM[m[1]] + (m[2] === "#" ? 1 : m[2] === "b" ? -1 : 0);
  const midi = (Number(m[3]) + 1) * 12 + s;
  return 440 * Math.pow(2, (midi - 69) / 12);
}

function envelope(ctx, t, ataque, pico, queda, fim = 0.0001) {
  const g = ctx.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(Math.max(pico, 0.0002), t + ataque);
  g.gain.exponentialRampToValueAtTime(fim, t + ataque + queda);
  return g;
}

function osc(ctx, tipo, f, t, ate, detune = 0) {
  const o = ctx.createOscillator();
  o.type = tipo; o.frequency.value = f; o.detune.value = detune;
  o.start(t); o.stop(ate);
  return o;
}

function passaBaixa(ctx, f, q = 0.7) {
  const b = ctx.createBiquadFilter();
  b.type = "lowpass"; b.frequency.value = f; b.Q.value = q;
  return b;
}

// alaúde/bandolim: corda beliscada
export function corda(ctx, dest, t, f, dur, vel = 0.5) {
  const fim = t + dur + 0.6;
  const env = envelope(ctx, t, 0.004, 0.22 * vel, dur + 0.5);
  const filtro = passaBaixa(ctx, 3200);
  filtro.frequency.setValueAtTime(3200, t);
  filtro.frequency.exponentialRampToValueAtTime(700, t + dur + 0.3);
  osc(ctx, "triangle", f, t, fim).connect(filtro);
  const brilho = ctx.createGain(); brilho.gain.value = 0.25;
  osc(ctx, "sawtooth", f, t, fim, 6).connect(brilho).connect(filtro);
  filtro.connect(env).connect(dest);
}

// sino suave (notas compridas que vão sumindo)
export function sino(ctx, dest, t, f, dur, vel = 0.5) {
  const fim = t + Math.max(dur, 2.5) + 0.2;
  const env = envelope(ctx, t, 0.01, 0.16 * vel, Math.max(dur, 2.5));
  osc(ctx, "sine", f, t, fim).connect(env);
  const harm = envelope(ctx, t, 0.005, 0.05 * vel, 0.8);
  osc(ctx, "sine", f * 2.76, t, t + 1).connect(harm).connect(dest);
  env.connect(dest);
}

// fundo contínuo (acordes que entram e saem devagar)
export function tapete(ctx, dest, t, f, dur, vel = 0.5) {
  const g = ctx.createGain();
  const fim = t + dur + 1.5;
  g.gain.setValueAtTime(0.0001, t);
  g.gain.linearRampToValueAtTime(0.06 * vel, t + Math.min(1.2, dur / 2));
  g.gain.setValueAtTime(0.06 * vel, t + dur);
  g.gain.linearRampToValueAtTime(0.0001, fim);
  const filtro = passaBaixa(ctx, 650);
  for (const d of [-8, 8]) osc(ctx, "sawtooth", f, t, fim, d).connect(filtro);
  filtro.connect(g).connect(dest);
}

// baixo
export function baixo(ctx, dest, t, f, dur, vel = 0.5) {
  const env = envelope(ctx, t, 0.01, 0.35 * vel, dur + 0.15);
  const filtro = passaBaixa(ctx, 500);
  osc(ctx, "triangle", f, t, t + dur + 0.3).connect(filtro);
  osc(ctx, "sine", f / 2, t, t + dur + 0.3).connect(filtro);
  filtro.connect(env).connect(dest);
}

// metais (melodia forte da luta e fanfarra)
export function metal(ctx, dest, t, f, dur, vel = 0.5) {
  const fim = t + dur + 0.25;
  const g = ctx.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.linearRampToValueAtTime(0.13 * vel, t + 0.04);
  g.gain.setValueAtTime(0.11 * vel, t + dur);
  g.gain.linearRampToValueAtTime(0.0001, fim);
  const filtro = passaBaixa(ctx, 400, 2);
  filtro.frequency.setValueAtTime(400, t);
  filtro.frequency.linearRampToValueAtTime(2200, t + 0.08);
  filtro.frequency.linearRampToValueAtTime(1300, t + dur);
  for (const d of [-5, 5]) osc(ctx, "sawtooth", f, t, fim, d).connect(filtro);
  filtro.connect(g).connect(dest);
}

// cordas curtas e fortes (staccato)
export function golpeCordas(ctx, dest, t, f, dur, vel = 0.5) {
  const env = envelope(ctx, t, 0.01, 0.08 * vel, 0.25);
  const filtro = passaBaixa(ctx, 1800);
  for (const d of [-12, 0, 12]) osc(ctx, "sawtooth", f, t, t + 0.4, d).connect(filtro);
  filtro.connect(env).connect(dest);
}

// tambor grave (bumbo/taiko): a nota cai de tom
export function tambor(ctx, dest, t, _f, _dur, vel = 0.5) {
  const o = ctx.createOscillator();
  o.frequency.setValueAtTime(130, t);
  o.frequency.exponentialRampToValueAtTime(42, t + 0.3);
  const env = envelope(ctx, t, 0.003, 0.7 * vel, 0.45);
  o.connect(env).connect(dest);
  o.start(t); o.stop(t + 0.5);
}

let bufRuido = null;
function ruido(ctx) {
  if (!bufRuido) {
    bufRuido = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
    const d = bufRuido.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  }
  const s = ctx.createBufferSource();
  s.buffer = bufRuido;
  return s;
}
export { ruido };

// caixa / pandeiro: ruído curto filtrado
export function caixa(ctx, dest, t, f = 1800, dur = 0.15, vel = 0.5) {
  const s = ruido(ctx);
  const b = ctx.createBiquadFilter(); b.type = "bandpass"; b.frequency.value = f; b.Q.value = 0.8;
  const env = envelope(ctx, t, 0.002, 0.35 * vel, dur);
  s.connect(b).connect(env).connect(dest);
  s.start(t, Math.random() * 0.5); s.stop(t + dur + 0.05);
}

// reverberação: um "eco de salão" gerado na hora
export function criarReverb(ctx, segundos = 2.4) {
  const n = Math.floor(ctx.sampleRate * segundos);
  const buf = ctx.createBuffer(2, n, ctx.sampleRate);
  for (let c = 0; c < 2; c++) {
    const d = buf.getChannelData(c);
    for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 3);
  }
  const conv = ctx.createConvolver();
  conv.buffer = buf;
  return conv;
}
