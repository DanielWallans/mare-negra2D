// Sons de ambiente feitos na hora com Web Audio (sem arquivos): mar, chuva e taverna.
// Cada cena pede um "clima" e os sons trocam devagar (crossfade).
// Tecla M liga e desliga o som.

import { lerConfig } from "../config.js";

// no modo de teste (?teste na URL) o jogo fica sem som, para não incomodar enquanto mexemos nele
const TESTE = typeof location !== "undefined" && new URLSearchParams(location.search).has("teste");
let ctx = null, mestre = null, mudo = false;
let volume = lerConfig().volume / 100; // 0 a 1
const nivel = () => (mudo ? 0 : volume * 0.5);

// muda o volume geral (0 a 100)
export function definirVolume(v) {
  volume = v / 100;
  if (mestre) mestre.gain.setTargetAtTime(nivel(), ctx.currentTime, 0.05);
}
const camadas = {}; // nome -> { gain, parar }
const ALVO = { mar: 0, chuva: 0, chuvaAbafada: 0, taverna: 0, fogo: 0 };

function ruido(tipo, segundos = 3) {
  const n = ctx.sampleRate * segundos, buf = ctx.createBuffer(1, n, ctx.sampleRate), d = buf.getChannelData(0);
  let ultimo = 0, b0 = 0, b1 = 0, b2 = 0;
  for (let i = 0; i < n; i++) {
    const w = Math.random() * 2 - 1;
    if (tipo === "marrom") { ultimo = (ultimo + 0.02 * w) / 1.02; d[i] = ultimo * 3.5; }
    else if (tipo === "rosa") { b0 = 0.997 * b0 + w * 0.029; b1 = 0.985 * b1 + w * 0.032; b2 = 0.95 * b2 + w * 0.048; d[i] = (b0 + b1 + b2 + w * 0.02) * 1.6; }
    else d[i] = w;
  }
  return buf;
}

function fonteRuido(tipo) {
  const s = ctx.createBufferSource();
  s.buffer = ruido(tipo); s.loop = true; s.start();
  return s;
}

function filtro(tipo, freq, q = 0.7) {
  const f = ctx.createBiquadFilter();
  f.type = tipo; f.frequency.value = freq; f.Q.value = q;
  return f;
}

// LFO: oscila o valor de um parâmetro (ex.: o volume das ondas)
function lfo(param, freq, quanto) {
  const o = ctx.createOscillator(), g = ctx.createGain();
  o.frequency.value = freq; g.gain.value = quanto;
  o.connect(g).connect(param); o.start();
}

function criarCamadas() {
  const nova = (nome) => { const g = ctx.createGain(); g.gain.value = 0; g.connect(mestre); camadas[nome] = g; return g; };

  // mar: ruído grave que sobe e desce como ondas quebrando
  const mar = nova("mar");
  for (const [freq, vel, fase] of [[420, 0.09, 0.5], [700, 0.13, 0.3]]) {
    const onda = ctx.createGain(); onda.gain.value = fase;
    fonteRuido("marrom").connect(filtro("lowpass", freq)).connect(onda).connect(mar);
    lfo(onda.gain, vel, fase * 0.9);
  }

  // chuva: chiado agudo e constante
  const chuva = nova("chuva");
  fonteRuido("branco").connect(filtro("highpass", 900)).connect(filtro("lowpass", 7000)).connect(chuva);
  // chuva ouvida de dentro: só o grave, batendo no telhado
  const abafada = nova("chuvaAbafada");
  fonteRuido("rosa").connect(filtro("lowpass", 380)).connect(abafada);

  // taverna: vozes misturadas (ruído na faixa da fala, com o volume variando)
  const taverna = nova("taverna");
  for (const [freq, vel] of [[320, 0.7], [520, 1.1], [850, 0.5]]) {
    const voz = ctx.createGain(); voz.gain.value = 0.35;
    fonteRuido("rosa").connect(filtro("bandpass", freq, 1.4)).connect(voz).connect(taverna);
    lfo(voz.gain, vel, 0.3);
  }

  // fogo: estalos curtos
  nova("fogo");

  // de vez em quando: caneca batendo (taverna) e estalo de lenha (fogo)
  setInterval(() => {
    if (!ctx || ctx.state !== "running") return;
    if (Math.random() < 0.5 && camadas.taverna.gain.value > 0.05) tilintar();
    for (let i = 0; i < 3; i++) if (Math.random() < 0.6 && camadas.fogo.gain.value > 0.05) setTimeout(estalo, Math.random() * 900);
  }, 1000);
}

function tilintar() {
  const t = ctx.currentTime, o = ctx.createOscillator(), g = ctx.createGain();
  o.type = "triangle"; o.frequency.value = 1800 + Math.random() * 1400;
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.05, t + 0.005); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.35);
  o.connect(g).connect(camadas.taverna); o.start(t); o.stop(t + 0.4);
}

function estalo() {
  const t = ctx.currentTime, s = ctx.createBufferSource(), g = ctx.createGain();
  s.buffer = ruido("branco", 0.05);
  g.gain.setValueAtTime(0.25 + Math.random() * 0.3, t); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.04);
  s.connect(filtro("bandpass", 1500 + Math.random() * 2500, 2)).connect(g).connect(camadas.fogo); s.start(t);
}

function aplicar(segundos) {
  if (!ctx) return;
  const t = ctx.currentTime;
  for (const [nome, v] of Object.entries(ALVO)) {
    const p = camadas[nome].gain;
    p.cancelScheduledValues(t); p.setValueAtTime(p.value, t); p.linearRampToValueAtTime(v, t + segundos);
  }
}

// Climas de cada lugar: volume de cada camada (0 a 1)
const CLIMAS = {
  titulo: { mar: 0.35, chuva: 0.06 },
  narracao: { mar: 0.2 },
  final: { mar: 0.25 },
  taverna: { taverna: 0.3, chuvaAbafada: 0.25, fogo: 0.4, mar: 0.03 },
  cais: { mar: 0.45, chuva: 0.15 },
  luta: { mar: 0.6, chuva: 0.22 },
};

// Liga o som (precisa de um clique ou tecla antes: regra dos navegadores) e escolhe o clima.
export function clima(cena, nome, segundos = 1.5) {
  Object.keys(ALVO).forEach((k) => (ALVO[k] = 0));
  Object.assign(ALVO, CLIMAS[nome] ?? {});
  if (TESTE) return;
  if (!ctx) {
    ctx = cena.sound.context; // o Phaser já cria o AudioContext
    if (!ctx) return;
    mestre = ctx.createGain(); mestre.gain.value = nivel(); mestre.connect(ctx.destination);
    criarCamadas();
    const destravar = () => { if (ctx.state !== "running") ctx.resume(); };
    window.addEventListener("pointerdown", destravar);
    window.addEventListener("keydown", (e) => {
      destravar();
      if (e.key === "m" || e.key === "M") { mudo = !mudo; mestre.gain.setTargetAtTime(nivel(), ctx.currentTime, 0.1); }
    });
  }
  aplicar(segundos);
}
