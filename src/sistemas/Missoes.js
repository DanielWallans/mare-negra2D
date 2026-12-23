import { ARPAO, AMULETO, ganharItem, tomarSopa } from "../regras.js";
import { FALAS } from "../historia.js";
import { HEX, FONTE } from "../estilo.js";
import { sortearFala } from "./Falas.js";

// Duas missões pequenas com o povo de Sal Negro. Cada uma dá algo que ajuda contra o Kraken.
//
// A conta da Rosa (flags.rosa)          O arpão do Tomé (flags.tome)
//   0  ainda não falou com ela            0  ainda não falou com ele
//   1  aceitou cobrar o Marujo            1  aceitou procurar o arpão
//   2  o Marujo pagou com o amuleto       2  o vigia entregou o arpão
//   3  Rosa deu a sopa (fim)              3  Tomé deu o arpão (fim)

const M = FALAS.missoes;

function flags(cena) {
  if (!cena.registry.get("flags")) cena.registry.set("flags", {});
  return cena.registry.get("flags");
}

function mudarCapitao(cena, fn) {
  const cap = fn(cena.registry.get("cap"));
  cena.registry.set("cap", cap);
  cena.hud.atualizar(cap);
  cena.hud.objetivos();
}

function etapa(cena, missao, valor) {
  flags(cena)[missao] = valor;
  cena.hud.objetivos();
}

// Devolve as falas de cada NPC, conforme o andamento das missões.
export function falasRosa(cena) {
  const f = flags(cena), r = f.rosa ?? 0;
  if (r === 0) return [...M.rosaPede, { ...M.rosaPergunta, escolhas: [
    { texto: "Pode deixar, eu cobro", acao: () => { etapa(cena, "rosa", 1); return M.rosaAceitou; } },
    { texto: "Agora não", acao: () => M.rosaRecusou },
  ] }];
  if (r === 1) return M.rosaEsperando;
  if (r === 2) {
    etapa(cena, "rosa", 3);
    mudarCapitao(cena, tomarSopa);
    return M.rosaSopa;
  }
  return sortearFala(FALAS.garcom, f, true);
}

export function falasMarujo(cena) {
  if ((flags(cena).rosa ?? 0) !== 1) return sortearFala(FALAS.bebado, flags(cena));
  etapa(cena, "rosa", 2);
  mudarCapitao(cena, (c) => ganharItem(c, AMULETO));
  return M.marujoPaga;
}

export function falasTome(cena) {
  const t = flags(cena).tome ?? 0;
  if (t === 0) return [...M.tomePede, { ...M.tomePergunta, escolhas: [
    { texto: "Vou procurar", acao: () => { etapa(cena, "tome", 1); return M.tomeAceitou; } },
    { texto: "Agora não", acao: () => M.tomeRecusou },
  ] }];
  if (t === 1) return M.tomeEsperando;
  if (t === 2) {
    etapa(cena, "tome", 3);
    mudarCapitao(cena, (c) => ganharItem(c, ARPAO));
    return M.tomeArpao;
  }
  return sortearFala(FALAS.pescador, flags(cena), true);
}

export function falasVigia(cena) {
  if ((flags(cena).tome ?? 0) !== 1) return sortearFala(FALAS.vigia, flags(cena));
  etapa(cena, "tome", 2);
  return M.vigiaAchou;
}

// Lista do que falta fazer (aparece embaixo da vida, no canto da tela).
export function objetivos(f = {}) {
  const l = [];
  if (f.rosa === 1) l.push("Cobrar o Marujo Caolho, no balcão");
  if (f.rosa === 2) l.push("Voltar para a Rosa");
  if (f.tome === 1) l.push("Achar o arpão do Tomé, perdido na rua");
  if (f.tome === 2) l.push("Levar o arpão ao Tomé, no píer");
  return l;
}

// Um "!" dourado em cima de quem tem algo para pedir ou entregar.
export function marcarNpc(cena, npc, temAlgo) {
  const m = cena.add.text(npc.x, npc.y - 30, "!", { fontFamily: FONTE, fontSize: "14px", color: HEX.ambar, stroke: "#1c120c", strokeThickness: 3, fontStyle: "bold" })
    .setOrigin(.5, 1).setResolution(4);
  cena.tweens.add({ targets: m, scale: 1.25, duration: 500, yoyo: true, repeat: -1, ease: "Sine.inOut" });
  cena.events.on("update", () => {
    m.setPosition(npc.x, npc.y - 26 + Math.sin(cena.time.now / 250) * 1.5).setDepth(npc.y + 1000);
    m.setVisible(temAlgo(flags(cena)) && !cena.dialogo.aberto);
  });
  return m;
}
