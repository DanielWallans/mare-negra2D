import { COR, HEX, FONTE, MONO } from "../estilo.js";

// Caixa de diálogo fixa na tela: retrato à esquerda, nome, texto letra a letra.
// falas: [{ quem, retrato?, texto }]. retrato é a chave de uma textura (opcional).
export function criarDialogo(cena) {
  const W = cena.scale.width, H = cena.scale.height;
  const caixa = cena.add.container(0, 0).setScrollFactor(0).setDepth(9500).setVisible(false);
  const fundo = cena.add.rectangle(W / 2, H - 92, W - 40, 150, COR.fundo, .92).setStrokeStyle(1, COR.ambar, .6);
  const moldura = cena.add.rectangle(96, H - 92, 118, 118, COR.petroleo, 1).setStrokeStyle(1, COR.ambar, .5);
  const retrato = cena.add.image(96, H - 92, "__DEFAULT").setVisible(false);
  const nome = cena.add.text(170, H - 158, "", { fontFamily: FONTE, fontSize: "24px", color: HEX.ambar });
  const corpo = cena.add.text(170, H - 126, "", { fontFamily: FONTE, fontSize: "21px", color: HEX.papel, wordWrap: { width: W - 230 }, lineSpacing: 4 });
  const dica = cena.add.text(W - 40, H - 30, "E ▸", { fontFamily: MONO, fontSize: "13px", color: HEX.cinza }).setOrigin(1, .5);
  caixa.add([fundo, moldura, retrato, nome, corpo, dica]);

  let fila = [], atual = "", mostrado = 0, aoFim = null, relogio = null;

  function mostrarFala() {
    const f = fila.shift();
    nome.setText(f.quem);
    atual = f.texto;
    mostrado = 0;
    corpo.setText("");
    const comRetrato = !!(f.retrato && cena.textures.exists(f.retrato));
    if (comRetrato) {
      retrato.setTexture(f.retrato).setVisible(true);
      const esc = 112 / Math.max(retrato.width, retrato.height);
      retrato.setScale(esc);
    } else retrato.setVisible(false);
    // sem retrato (o Narrador), o texto ocupa a caixa toda
    moldura.setVisible(comRetrato);
    const x = comRetrato ? 170 : 44;
    nome.setX(x);
    corpo.setX(x).setWordWrapWidth(W - x - 60);
    relogio?.remove();
    relogio = cena.time.addEvent({
      delay: 22, repeat: atual.length - 1,
      callback: () => { mostrado++; corpo.setText(atual.slice(0, mostrado)); },
    });
  }

  const d = {
    aberto: false,
    abrir(falas, fim) {
      fila = [...falas];
      aoFim = fim ?? null;
      d.aberto = true;
      caixa.setVisible(true);
      mostrarFala();
    },
    avancar() {
      if (!d.aberto) return;
      if (mostrado < atual.length) {             // primeiro toque completa a frase
        relogio?.remove();
        mostrado = atual.length;
        corpo.setText(atual);
        return;
      }
      if (fila.length) return mostrarFala();
      d.aberto = false;
      caixa.setVisible(false);
      const f = aoFim; aoFim = null;
      f?.();
    },
  };
  return d;
}
