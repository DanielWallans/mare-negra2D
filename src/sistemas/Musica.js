import { freq, corda, sino, tapete, baixo, metal, golpeCordas, tambor, caixa } from "./Instrumentos.js";

// Músicas do jogo, escritas como partitura em texto.
// Cada faixa é uma lista de "nota:duração" (a duração conta em "passos").
//   "D4:2"        nota D4 durante 2 passos
//   "D3+A3+F4:8"  acorde (várias notas juntas)
//   "_:2"         pausa de 2 passos
//   "x:1"         batida (para tambor e caixa)
// "passo" é quantos segundos vale 1 passo. A música repete sem parar.

const INST = { corda, sino, tapete, baixo, metal, golpeCordas, tambor, caixa };

export const MUSICAS = {
  // Mar: lenta e misteriosa (menu, cais e narração). Ré menor.
  mar: {
    passo: 0.62,
    faixas: [
      { inst: "tapete", vel: 0.9, notas: "D3+A3+F4:8 F3+C4+A4:8 G3+D4+Bb4:8 A3+E4+C#5:8" },
      { inst: "baixo", vel: 0.5, notas: "D2:8 F2:8 G2:8 A1:8" },
      { inst: "sino", vel: 0.8, notas: "A4:2 F4:2 E4:3 _:1 D4:2 F4:2 A4:4 Bb4:2 A4:2 G4:3 _:1 G4:2 E4:2 C#4:4" },
    ],
  },

  // Taverna: cantiga de marinheiro em 6/8, com alaúde e pandeiro. Ré dórico.
  taverna: {
    passo: 0.19,
    faixas: [
      { inst: "corda", vel: 0.8, notas:
        "D4:2 A4:1 A4:2 G4:1 F4:2 E4:1 D4:3 F4:2 G4:1 A4:2 C5:1 A4:3 G4:3 " +
        "D5:2 C5:1 A4:2 G4:1 F4:2 G4:1 A4:3 G4:2 F4:1 E4:2 C4:1 D4:6" },
      { inst: "baixo", vel: 0.6, notas:
        "D2:3 A2:3 D2:3 A2:3 F2:3 C3:3 C2:3 G2:3 " +
        "D2:3 A2:3 F2:3 C3:3 C2:3 G2:3 D2:3 A2:3" },
      { inst: "corda", vel: 0.35, notas:
        "_:1 D3+F3:1 D3+F3:1 _:1 D3+F3:1 D3+F3:1 _:1 D3+F3:1 D3+F3:1 _:1 D3+A3:1 D3+A3:1 " +
        "_:1 F3+A3:1 F3+A3:1 _:1 F3+C4:1 F3+C4:1 _:1 E3+G3:1 E3+G3:1 _:1 E3+G3:1 E3+G3:1 " +
        "_:1 D3+F3:1 D3+F3:1 _:1 D3+A3:1 D3+A3:1 _:1 F3+A3:1 F3+A3:1 _:1 F3+C4:1 F3+C4:1 " +
        "_:1 E3+G3:1 E3+G3:1 _:1 E3+G3:1 E3+G3:1 _:1 D3+F3:1 D3+F3:1 _:1 D3+A3:1 D3+A3:1" },
      { inst: "tambor", vel: 0.35, notas: "x:3 x:3 ".repeat(8) },
      { inst: "caixa", vel: 0.18, notas: "_:1 x:1 x:1 _:1 x:1 x:1 ".repeat(8) },
    ],
  },

  // Luta: tambores fortes, baixo insistente e metais. Ré menor.
  luta: {
    passo: 0.13,
    faixas: [
      { inst: "baixo", vel: 0.8, notas:
        "D2:1 D2:1 D3:1 D2:1 F2:1 D2:1 E2:1 D2:1 ".repeat(2) +
        "Bb1:1 Bb1:1 Bb2:1 Bb1:1 D2:1 Bb1:1 C2:1 Bb1:1 " +
        "A1:1 A1:1 A2:1 A1:1 C#2:1 A1:1 E2:1 A1:1" },
      { inst: "tambor", vel: 0.8, notas: "x:3 x:3 x:2 ".repeat(4) },
      { inst: "caixa", vel: 0.4, notas: "_:4 x:4 ".repeat(4) },
      { inst: "golpeCordas", vel: 0.7, notas: "D4+F4+A4:8 D4+F4+A4:8 D4+F4+Bb4:8 C#4+E4+A4:8" },
      { inst: "metal", vel: 0.7, notas:
        "_:32 D4:4 F4:2 E4:2 D4:4 A3:4 Bb3:4 C4:2 D4:2 E4:8" },
    ],
  },

  // Final: amanhecer calmo e esperançoso. Ré maior.
  final: {
    passo: 0.26,
    faixas: [
      { inst: "corda", vel: 0.5, notas:
        "D3:1 A3:1 D4:1 F#4:1 A4:1 F#4:1 D4:1 A3:1 B2:1 F#3:1 B3:1 D4:1 F#4:1 D4:1 B3:1 F#3:1 " +
        "G2:1 D3:1 G3:1 B3:1 D4:1 B3:1 G3:1 D3:1 A2:1 E3:1 A3:1 C#4:1 E4:1 C#4:1 A3:1 E3:1" },
      { inst: "sino", vel: 0.7, notas: "F#5:4 E5:2 D5:2 B4:4 A4:4 B4:2 D5:2 G5:4 F#5:2 E5:2 E5:4" },
      { inst: "tapete", vel: 0.6, notas: "D3+F#3+A3:8 B2+D3+F#3:8 G2+B2+D3:8 A2+C#3+E3:8" },
    ],
  },
};

// transforma a partitura em uma lista de eventos { t, notas, dur }
function ler(texto) {
  const eventos = [];
  let t = 0;
  for (const pedaco of texto.trim().split(/\s+/)) {
    const [nota, d] = pedaco.split(":");
    const dur = Number(d);
    if (nota !== "_") eventos.push({ t, notas: nota.split("+"), dur });
    t += dur;
  }
  return { eventos, total: t };
}

// Tocador: agenda as notas um pouco antes da hora (assim nada atrasa nem engasga).
export function criarTocador(ctx, saida) {
  const prontas = {};
  for (const [nome, m] of Object.entries(MUSICAS)) {
    const faixas = m.faixas.map((f) => ({ ...f, ...ler(f.notas) }));
    const total = Math.max(...faixas.map((f) => f.total));
    // faixa mais curta que a música: repete até completar (ex.: o baixo da luta toca 2x enquanto os metais tocam 1x)
    const eventos = faixas.flatMap((f) => {
      const vezes = Math.round(total / f.total);
      return Array.from({ length: vezes }, (_, k) => f.eventos.map((e) => ({ ...e, t: e.t + k * f.total, inst: f.inst, vel: f.vel }))).flat();
    });
    eventos.sort((a, b) => a.t - b.t);
    prontas[nome] = { passo: m.passo, total, eventos };
  }

  let atual = null; // { nome, ganho, inicio, i }

  function agendar() {
    if (!atual || ctx.state !== "running") return;
    const m = prontas[atual.nome], agora = ctx.currentTime;
    // aba ficou escondida e o tempo passou: recomeça a partir de agora
    if (atual.inicio + m.eventos[atual.i].t * m.passo < agora - 0.2) { atual.inicio = agora + 0.05; atual.i = 0; }
    while (atual.inicio + m.eventos[atual.i].t * m.passo < agora + 0.4) {
      const e = m.eventos[atual.i], t = atual.inicio + e.t * m.passo;
      for (const n of e.notas) INST[e.inst](ctx, atual.ganho, t, n === "x" ? 0 : freq(n), e.dur * m.passo, e.vel);
      atual.i++;
      if (atual.i >= m.eventos.length) { atual.i = 0; atual.inicio += m.total * m.passo; }
    }
  }
  setInterval(agendar, 100);

  return {
    // troca de música com fade (null = silêncio)
    tocar(nome, volume = 1) {
      if (atual?.nome === nome) { atual.ganho.gain.setTargetAtTime(volume, ctx.currentTime, 0.5); return; }
      if (atual) {
        const velho = atual.ganho;
        velho.gain.setTargetAtTime(0.0001, ctx.currentTime, 0.6);
        setTimeout(() => velho.disconnect(), 4000);
        atual = null;
      }
      if (!nome || !prontas[nome]) return;
      const ganho = ctx.createGain();
      ganho.gain.setValueAtTime(0.0001, ctx.currentTime);
      ganho.gain.setTargetAtTime(volume, ctx.currentTime + 0.3, 0.8);
      ganho.connect(saida);
      atual = { nome, ganho, inicio: ctx.currentTime + 0.3, i: 0 };
      agendar();
    },
    get nome() { return atual?.nome ?? null; },
  };
}

// Agenda os primeiros "segundos" de uma música de uma vez (usado para conferir o som sem tocar alto).
export function agendarTrecho(ctx, saida, nome, segundos) {
  const m = MUSICAS[nome];
  const faixas = m.faixas.map((f) => ({ ...f, ...ler(f.notas) }));
  for (const f of faixas) {
    for (let base = 0; base * m.passo < segundos; base += f.total) {
      for (const e of f.eventos) {
        const t = (base + e.t) * m.passo;
        if (t >= segundos) break;
        for (const n of e.notas) INST[f.inst](ctx, saida, t, n === "x" ? 0 : freq(n), e.dur * m.passo, f.vel);
      }
    }
  }
}
