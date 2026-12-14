import { HEX, TITULO } from "../estilo.js";
import { tela, Z } from "../tela.js";
import { UI } from "./Camadas.js";

// Controles de toque para celular e tablet:
//  - direcional: encoste o dedo na metade esquerda da tela e arraste
//  - botão E: conversar, interagir e passar o diálogo
//  - botão de menu (canto de cima): abre as configurações
// Só aparecem em telas de toque. Para testar no computador, use ?toque na URL.
export const TOQUE = typeof window !== "undefined" && (
  new URLSearchParams(location.search).has("toque") ||
  navigator.maxTouchPoints > 0 && matchMedia("(pointer: coarse)").matches
);

const RAIO = 64; // tamanho do direcional (pixels da tela lógica)

export function criarControles(cena, { aoE, aoMenu, podeAndar }) {
  const { W, H } = tela();
  const D = UI + 400;
  cena.input.addPointer(2); // até 3 dedos ao mesmo tempo (andar e apertar E juntos)

  // direção atual: x e y entre -1 e 1 (lida pelo capitão como se fossem as setas)
  const dir = { x: 0, y: 0 };

  // ---- direcional (aparece onde o dedo encostou) ----
  const casa = { x: 130, y: H - 130 };
  const base = cena.add.circle(casa.x, casa.y, RAIO, 0x0b0f14, .45).setStrokeStyle(3, 0xe0a94a, .55).setDepth(D);
  const pino = cena.add.circle(casa.x, casa.y, 28, 0xe0a94a, .55).setStrokeStyle(2, 0x1c120c, .8).setDepth(D + 1);
  let dedo = null;

  const mover = (p) => {
    // o toque vem em pixels reais; a interface usa a tela lógica (divide por Z)
    let dx = p.x / Z - base.x, dy = p.y / Z - base.y;
    const dist = Math.hypot(dx, dy);
    if (dist > RAIO) { dx = dx / dist * RAIO; dy = dy / dist * RAIO; }
    pino.setPosition(base.x + dx, base.y + dy);
    // zona morta no meio; fora dela, vira uma das 8 direções
    if (dist < RAIO * .3) { dir.x = 0; dir.y = 0; return; }
    const ang = Math.round(Math.atan2(dy, dx) / (Math.PI / 4)) * (Math.PI / 4);
    dir.x = Math.round(Math.cos(ang)); dir.y = Math.round(Math.sin(ang));
  };
  const soltar = () => {
    dedo = null; dir.x = 0; dir.y = 0;
    base.setPosition(casa.x, casa.y).setAlpha(.6); pino.setPosition(casa.x, casa.y);
  };
  soltar();

  // ---- botões ----
  const botao = (x, y, r, texto, tam, acao) => {
    const c = cena.add.circle(x, y, r, 0x1c120c, .7).setStrokeStyle(3, 0xe0a94a, .8).setDepth(D).setInteractive({ useHandCursor: true });
    const t = cena.add.text(x, y, texto, { fontFamily: TITULO, fontSize: tam + "px", color: HEX.ambar }).setOrigin(.5).setDepth(D + 1);
    c.on("pointerdown", (_p, _x, _y, ev) => {
      ev?.stopPropagation();
      c.setFillStyle(0xe0a94a, .5);
      cena.time.delayedCall(120, () => c.setFillStyle(0x1c120c, .7));
      acao();
    });
    return [c, t];
  };
  const bE = botao(W - 110, H - 120, 50, "E", 40, aoE);
  const bMenu = botao(W - 46, 112, 26, "≡", 30, aoMenu);
  const tudo = [base, pino, ...bE, ...bMenu];
  let escondido = false;

  cena.input.on("pointerdown", (p, sobre) => {
    if (sobre.length || dedo !== null || !podeAndar()) return;
    const px = p.x / Z, py = p.y / Z;
    if (px > W * .45 || py < 90) return; // só na metade esquerda, abaixo do HUD
    dedo = p.id;
    base.setPosition(px, py).setAlpha(.9);
    mover(p);
  });
  cena.input.on("pointermove", (p) => { if (p.id === dedo) mover(p); });
  cena.input.on("pointerup", (p) => { if (p.id === dedo) soltar(); });
  cena.input.on("gameout", soltar);

  return {
    dir,
    // o toque caiu num controle? (para o diálogo não avançar sem querer)
    ocupa: (p) => p.id === dedo,
    esconder(v) {
      if (v === escondido) return;
      escondido = v;
      tudo.forEach((o) => o.setVisible(!v));
      if (v) soltar();
    },
  };
}

// Tela cheia e paisagem no primeiro toque (o navegador só deixa depois de um toque).
export function telaCheiaNoToque(cena) {
  if (!TOQUE) return;
  cena.input.once("pointerup", () => {
    if (!cena.scale.isFullscreen) {
      try { cena.scale.startFullscreen(); } catch { /* sem tela cheia: segue normal */ }
      screen.orientation?.lock?.("landscape").catch(() => {});
    }
  });
}

