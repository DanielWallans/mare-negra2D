import Phaser from "phaser";
import { COR, HEX, texto } from "../estilo.js";
import { novoCapitao } from "../regras.js";

export default class Titulo extends Phaser.Scene {
  constructor() { super("Titulo"); }

  preload() {
    // a arte do OpenArt; se faltar alguma, a cena usa as formas desenhadas por código
    for (const nome of ["fundo-taverna", "fundo-cais", "retrato-taverneiro", "kraken"]) {
      this.load.image(nome, `arte/${nome}.webp`);
    }
  }

  create() {
    const { width: w, height: h } = this.scale;
    // névoa: alguns blocos escuros que andam devagar
    for (let i = 0; i < 7; i++) {
      const n = this.add.ellipse(Phaser.Math.Between(0, w), Phaser.Math.Between(h * .55, h), 420, 90, COR.petroleo, .35);
      this.tweens.add({ targets: n, x: n.x + Phaser.Math.Between(-140, 140), duration: Phaser.Math.Between(6000, 11000), yoyo: true, repeat: -1, ease: "Sine.inOut" });
    }

    texto(this, w / 2, 120, "MARÉ NEGRA", 78, HEX.ambar).setOrigin(.5).setLetterSpacing?.(6);
    texto(this, w / 2, 190, "Além do horizonte negro, os mortos se recusam a permanecer sob o mar.", 20, HEX.cinza, { fontStyle: "italic" }).setOrigin(.5);
    texto(this, w / 2, 280, "Qual é seu nome, marujo?", 24).setOrigin(.5);

    const campo = this.add.dom(w / 2, 330).createFromHTML('<input class="nome" maxlength="18" placeholder="Capitão" />');
    const input = campo.node.querySelector("input");
    input.focus();

    const botao = texto(this, w / 2, 410, "[ Zarpar ]", 30, HEX.ambar).setOrigin(.5).setInteractive({ useHandCursor: true });
    botao.on("pointerover", () => botao.setColor(HEX.papel));
    botao.on("pointerout", () => botao.setColor(HEX.ambar));

    let foi = false;
    const zarpar = () => {
      if (foi) return;
      foi = true;
      this.registry.set("cap", novoCapitao(input.value));
      this.cameras.main.fadeOut(600, 0, 0, 0);
      this.cameras.main.once("camerafadeoutcomplete", () => this.scene.start("Taverna"));
    };
    botao.on("pointerdown", zarpar);
    input.addEventListener("keydown", (e) => { if (e.key === "Enter") zarpar(); });
  }
}
