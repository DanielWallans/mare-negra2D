import { ehHD } from "../arte/hd.js";
import { tela } from "../tela.js";
import { HEX, FONTE, painel } from "../estilo.js";

// Caixa de diálogo: retrato, nome, texto letra a letra e escolhas.
// falas: [{ quem, retrato?, texto, escolhas?: [{ texto, acao }] }]
export function criarDialogo(cena) {
  const { W, H } = tela();
  const D = 9500;
  const caixaY = H - 170;
  const fundo = painel(cena, 24, caixaY, W - 48, 150, D);
  const moldura = painel(cena, 40, caixaY + 15, 120, 120, D + 1);
  const retrato = cena.add.image(100, caixaY + 75, "__DEFAULT").setDepth(D + 2).setVisible(false);
  const nome = cena.add.text(180, caixaY + 16, "", { fontFamily: FONTE, fontSize: "22px", color: HEX.ambar, fontStyle: "bold" }).setDepth(D + 2);
  const corpo = cena.add.text(180, caixaY + 46, "", { fontFamily: FONTE, fontSize: "19px", color: HEX.papel, wordWrap: { width: W - 240 }, lineSpacing: 6 }).setDepth(D + 2);
  const dica = cena.add.text(W - 44, caixaY + 132, "E", { fontFamily: FONTE, fontSize: "16px", color: HEX.ambar }).setOrigin(1, 1).setDepth(D + 2);
  cena.tweens.add({ targets: dica, y: dica.y - 4, duration: 400, yoyo: true, repeat: -1 });
  const opcoes = [];
  const tudo = [fundo, moldura, retrato, nome, corpo, dica];
  const mostrar = (v) => { for (const o of tudo) o.setVisible(v); if (v) { moldura.setVisible(temRetrato); retrato.setVisible(temRetrato); } };
  let temRetrato = false;
  mostrar(false);

  let fila = [], falaAtual = null, atual = "", mostrado = 0, aoFim = null, relogio = null, escolha = 0;

  function limparOpcoes() { opcoes.forEach((o) => o.destroy()); opcoes.length = 0; }

  function desenharOpcoes() {
    limparOpcoes();
    const es = falaAtual.escolhas;
    es.forEach((e, i) => {
      const t = cena.add.text(W - 60, caixaY - 20 - (es.length - 1 - i) * 34, (i === escolha ? "> " : "  ") + e.texto,
        { fontFamily: FONTE, fontSize: "19px", color: i === escolha ? HEX.ambar : HEX.papel, backgroundColor: "#2e1b10", padding: { x: 12, y: 5 } })
        .setOrigin(1, 1).setDepth(D + 3).setInteractive({ useHandCursor: true });
      t.on("pointerover", () => { escolha = i; desenharOpcoes(); });
      t.on("pointerdown", () => { escolha = i; d.avancar(); });
      opcoes.push(t);
    });
  }

  function mostrarFala() {
    falaAtual = fila.shift();
    nome.setText(falaAtual.quem);
    atual = falaAtual.texto;
    mostrado = 0;
    escolha = 0;
    corpo.setText("");
    limparOpcoes();
    temRetrato = !!(falaAtual.retrato && cena.textures.exists(falaAtual.retrato));
    if (temRetrato) retrato.setTexture(falaAtual.retrato).setScale(ehHD(falaAtual.retrato) ? 108 / retrato.frame.width : 2.25);
    mostrar(true);
    const x = temRetrato ? 180 : 52;
    nome.setX(x);
    corpo.setX(x).setWordWrapWidth(W - x - 70);
    relogio?.remove();
    relogio = cena.time.addEvent({
      delay: 18, repeat: atual.length - 1,
      callback: () => { mostrado++; corpo.setText(atual.slice(0, mostrado)); if (mostrado === atual.length && falaAtual.escolhas) desenharOpcoes(); },
    });
  }

  const d = {
    aberto: false,
    abrir(falas, fim) {
      fila = [...falas];
      aoFim = fim ?? null;
      d.aberto = true;
      mostrarFala();
    },
    mover(dir) {
      if (!d.aberto || !falaAtual?.escolhas || !opcoes.length) return;
      escolha = (escolha + dir + falaAtual.escolhas.length) % falaAtual.escolhas.length;
      desenharOpcoes();
    },
    avancar() {
      if (!d.aberto) return;
      if (mostrado < atual.length) {
        relogio?.remove();
        mostrado = atual.length;
        corpo.setText(atual);
        if (falaAtual.escolhas) desenharOpcoes();
        return;
      }
      if (falaAtual.escolhas) {
        const e = falaAtual.escolhas[escolha];
        limparOpcoes();
        const resposta = e.acao?.();
        if (Array.isArray(resposta) && resposta.length) { fila = [...resposta, ...fila]; return mostrarFala(); }
      }
      if (fila.length) return mostrarFala();
      d.aberto = false;
      mostrar(false);
      const f = aoFim; aoFim = null;
      f?.();
    },
  };
  return d;
}
