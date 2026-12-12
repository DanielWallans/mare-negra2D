import Phaser from "phaser";
import { tela, cameraDeTela } from "../tela.js";
import { HEX, FONTE, TITULO } from "../estilo.js";
import { PROLOGO, EPILOGO } from "../historia.js";
import { gerarArte } from "../arte/index.js";

// Tela preta com o Narrador contando a história, uma frase por vez.
class Narracao extends Phaser.Scene {
  constructor(chave, linhas, proxima, cor) { super(chave); this.linhas = linhas; this.proxima = proxima; this.corFundo = cor; }

  create() {
    gerarArte(this);
    const { W, H } = tela();
    cameraDeTela(this.cameras.main);
    this.cameras.main.setBackgroundColor(this.corFundo);
    this.i = -1;
    this.texto = this.add.text(W / 2, H / 2 - 10, "", { fontFamily: FONTE, fontSize: "28px", color: HEX.papel, align: "center", wordWrap: { width: W - 200 }, lineSpacing: 10 }).setOrigin(.5);
    this.dica = this.add.text(W / 2, H - 40, "E para continuar", { fontFamily: FONTE, fontSize: "16px", color: "#a29d96", stroke: "#0b0f14", strokeThickness: 4 }).setOrigin(.5);
    this.tweens.add({ targets: this.dica, alpha: .3, duration: 800, yoyo: true, repeat: -1 });
    this.add.text(W / 2, 60, "o Narrador", { fontFamily: TITULO, fontSize: "18px", color: HEX.ambar }).setOrigin(.5);
    this.extra?.(W, H);
    this.avancar();
    const k = () => this.avancar();
    this.input.keyboard.on("keydown-E", k);
    this.input.keyboard.on("keydown-SPACE", k);
    this.input.keyboard.on("keydown-ENTER", k);
    this.input.on("pointerdown", k);
    this.cameras.main.fadeIn(600, 0, 0, 0);
  }

  avancar() {
    if (this.indo) return;
    if (this.animando) { this.tweens.killTweensOf(this.texto); this.texto.setAlpha(1); this.animando = false; return; }
    this.i++;
    if (this.i >= this.linhas.length) {
      this.indo = true;
      this.cameras.main.fadeOut(800, 0, 0, 0);
      this.cameras.main.once("camerafadeoutcomplete", () => this.scene.start(this.proxima));
      return;
    }
    this.animando = true;
    this.texto.setText(this.linhas[this.i]).setAlpha(0);
    this.tweens.add({ targets: this.texto, alpha: 1, duration: 700, onComplete: () => { this.animando = false; } });
  }
}

export class Prologo extends Narracao {
  constructor() { super("Prologo", PROLOGO, "Taverna", "#07090d"); }
  extra(W, H) {
    // ondas pretas lá embaixo
    for (let i = 0; i < 3; i++) {
      const o = this.add.rectangle(W / 2, H - 100 + i * 14, W * 1.2, 6, 0x16435c, .5 - i * .12);
      this.tweens.add({ targets: o, x: W / 2 + 30, duration: 2000 + i * 500, yoyo: true, repeat: -1, ease: "Sine.inOut" });
    }
  }
}

export class Final extends Narracao {
  constructor() { super("Final", EPILOGO, "AntesDepois", "#2a3a5a"); }
  extra(W) {
    // nasce o sol
    const sol = this.add.circle(W / 2, 520, 70, 0xf0c04a).setDepth(-1);
    this.tweens.add({ targets: sol, y: 430, duration: 12000 });
  }
}
