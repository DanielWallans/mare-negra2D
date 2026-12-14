import { HEX, FONTE, TITULO, painel } from "../estilo.js";
import { tela } from "../tela.js";
import { lerConfig, salvarConfig, RESOLUCOES } from "../config.js";
import { definirVolume } from "./Som.js";
import { TOQUE } from "./Toque.js";

// Janela de configurações: volume e resolução.
// W/S ou setas escolhem a linha, A/D ou setas mudam o valor, Esc ou Enter fecha.
// Também dá para clicar nas setinhas < >.
export function abrirConfiguracoes(cena, { depth = 9600, aoFechar } = {}) {
  const { W, H } = tela();
  const cfg = lerConfig();
  const resolucaoInicial = cfg.resolucao;
  const objs = [];
  const add = (o) => { objs.push(o); return o; };

  add(cena.add.rectangle(W / 2, H / 2, W, H, 0x000000, .6).setDepth(depth).setInteractive());
  add(painel(cena, W / 2 - 260, H / 2 - 185, 520, 370, depth + 1));
  add(cena.add.text(W / 2, H / 2 - 148, "Configurações", { fontFamily: TITULO, fontSize: "32px", color: HEX.ambar }).setOrigin(.5).setDepth(depth + 2));

  const linhas = [
    { nome: "Volume geral", valor: () => `${cfg.volume}%`, mudar: (d) => { cfg.volume = Math.max(0, Math.min(100, cfg.volume + d * 10)); definirVolume(cfg.volume, "geral"); } },
    { nome: "Música", valor: () => `${cfg.musica}%`, mudar: (d) => { cfg.musica = Math.max(0, Math.min(100, cfg.musica + d * 10)); definirVolume(cfg.musica, "musica"); } },
    { nome: "Efeitos", valor: () => `${cfg.efeitos}%`, mudar: (d) => { cfg.efeitos = Math.max(0, Math.min(100, cfg.efeitos + d * 10)); definirVolume(cfg.efeitos, "efeitos"); } },
    { nome: "Resolução", valor: () => RESOLUCOES.find((r) => r.id === cfg.resolucao)?.nome ?? "Automática", mudar: (d) => {
      const i = RESOLUCOES.findIndex((r) => r.id === cfg.resolucao);
      cfg.resolucao = RESOLUCOES[(i + d + RESOLUCOES.length) % RESOLUCOES.length].id;
    } },
  ];
  let sel = 0;
  const estilo = (tam, cor) => ({ fontFamily: FONTE, fontSize: tam + "px", color: cor });
  const ui = linhas.map((l, i) => {
    const y = H / 2 - 90 + i * 48;
    const nome = add(cena.add.text(W / 2 - 220, y, l.nome, estilo(24, HEX.papel)).setOrigin(0, .5).setDepth(depth + 2));
    const menos = add(cena.add.text(W / 2 + 20, y, "<", estilo(26, HEX.ambar)).setOrigin(.5).setDepth(depth + 2).setInteractive({ useHandCursor: true }));
    const valor = add(cena.add.text(W / 2 + 120, y, "", estilo(22, HEX.papel)).setOrigin(.5).setDepth(depth + 2));
    const mais = add(cena.add.text(W / 2 + 220, y, ">", estilo(26, HEX.ambar)).setOrigin(.5).setDepth(depth + 2).setInteractive({ useHandCursor: true }));
    menos.on("pointerdown", () => { sel = i; l.mudar(-1); pintar(); });
    mais.on("pointerdown", () => { sel = i; l.mudar(1); pintar(); });
    return { nome, valor };
  });
  const aviso = add(cena.add.text(W / 2, H / 2 + 106, "", estilo(16, HEX.cinza)).setOrigin(.5).setDepth(depth + 2));
  const voltar = add(cena.add.text(W / 2, H / 2 + 146, "[ Voltar ]", estilo(24, HEX.ambar)).setOrigin(.5).setDepth(depth + 2).setInteractive({ useHandCursor: true }));
  voltar.on("pointerdown", () => fechar());

  function pintar() {
    ui.forEach((u, i) => {
      u.valor.setText(linhas[i].valor());
      u.nome.setColor(i === sel ? HEX.ambar : HEX.papel).setText((i === sel ? "> " : "") + linhas[i].nome);
    });
    aviso.setText(cfg.resolucao !== resolucaoInicial ? "A resolução muda ao fechar esta janela (o jogo recarrega)." : TOQUE ? "Toque nas setas < > para mudar." : "Volume também liga e desliga com a tecla M.");
  }

  const tecla = (e) => {
    if (["w", "W", "ArrowUp"].includes(e.key)) sel = (sel + linhas.length - 1) % linhas.length;
    else if (["s", "S", "ArrowDown"].includes(e.key)) sel = (sel + 1) % linhas.length;
    else if (["a", "A", "ArrowLeft"].includes(e.key)) linhas[sel].mudar(-1);
    else if (["d", "D", "ArrowRight"].includes(e.key)) linhas[sel].mudar(1);
    else if (["Escape", "Enter", "e", "E"].includes(e.key)) return fechar();
    pintar();
  };
  // espera um instante para a tecla que abriu a janela não fechar ela na hora
  cena.time.delayedCall(120, () => cena.input.keyboard.on("keydown", tecla));

  function fechar() {
    cena.input.keyboard.off("keydown", tecla);
    salvarConfig(cfg);
    objs.forEach((o) => o.destroy());
    // resolução só muda recarregando (o tamanho da tela é decidido quando o jogo abre)
    if (cfg.resolucao !== resolucaoInicial) {
      if (cena.registry.get("cap") && cena.scene.key !== "Titulo") import("./Save.js").then((m) => { m.salvar(cena.registry); location.reload(); });
      else location.reload();
      return;
    }
    aoFechar?.();
  }

  pintar();
  return { fechar };
}
