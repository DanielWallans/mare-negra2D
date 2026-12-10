import Phaser from "phaser";
import { COR, HEX, MONO, texto } from "../estilo.js";
import { novoCapitao } from "../regras.js";

// Trecho real da Forja (o jogo de texto em Java), na luta do Kraken.
const ANTES = [
  "Escolha: 5",
  " Narrador : A aguas borbulham... tentaculos emergem do mar!",
  " o KRAKEN DA DIVISÂO INTEIRA aparece, Vida: 30",
  " Narrador : Critico Você tirou 14 na Rolagem",
  " Rolagem D8 : 6",
  " Narrado : Vida Do kraken : 24",
  " Sua vida: 20 |  Kraken: 24",
  "Narrador:  O Kraken te acertou com um tentáculo! Dano: 4",
];

export default class AntesDepois extends Phaser.Scene {
  constructor() { super("AntesDepois"); }

  create() {
    const W = this.scale.width, H = this.scale.height;
    this.cameras.main.fadeIn(700, 0, 0, 0);
    texto(this, W / 2, 50, "Antes e depois", 44, HEX.ambar).setOrigin(.5);

    // antes: o terminal
    this.add.rectangle(W / 4, H / 2 + 30, 420, 330, 0x0c0c0c).setStrokeStyle(1, 0x333333);
    texto(this, W / 4, 92, "Antes: a Forja, em Java", 20, HEX.cinza).setOrigin(.5);
    this.add.text(W / 4 - 196, 160, ANTES.join("\n"), { fontFamily: MONO, fontSize: "12px", color: "#c8c8c8", lineSpacing: 6, wordWrap: { width: 392 } });

    // depois: a cena nova
    texto(this, (W * 3) / 4, 92, "Depois: a Maré Negra 2D", 20, HEX.cinza).setOrigin(.5);
    if (this.textures.exists("depois")) {
      const img = this.add.image((W * 3) / 4, H / 2 + 30, "depois");
      img.setScale(Math.min(420 / img.width, 330 / img.height));
    } else {
      this.add.rectangle((W * 3) / 4, H / 2 + 30, 420, 330, COR.petroleo).setStrokeStyle(1, COR.ambar, .5);
      texto(this, (W * 3) / 4, H / 2 + 30, "O Kraken caiu.", 28, HEX.papel).setOrigin(.5);
    }

    const c = this.registry.get("cap");
    texto(this, W / 2, H - 70, `${c.nome}: ouro ${c.ouro}. No baú: ${c.bau.join(", ") || "nada"}.`, 18, HEX.papel).setOrigin(.5);

    const b = texto(this, W / 2, H - 30, "[ Jogar de novo ]", 22, HEX.ambar).setOrigin(.5).setInteractive({ useHandCursor: true });
    b.on("pointerdown", () => {
      this.registry.set("cap", novoCapitao(c.nome));
      this.scene.start("Taverna");
    });
  }
}
