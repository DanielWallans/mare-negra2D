import Phaser from "phaser";
import { clima } from "../sistemas/Som.js";
import { tela, cameraDeTela } from "../tela.js";
import { HEX, FONTE, painel, TITULO } from "../estilo.js";
import { novoCapitao } from "../regras.js";
import { gerarArte } from "../arte/index.js";
import { criarDado } from "../sistemas/Dado3D.js";
import { apagarSave } from "../sistemas/Save.js";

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
    gerarArte(this);
    clima(this, "final");
    const { W, H } = tela();
    cameraDeTela(this.cameras.main);
    this.cameras.main.setBackgroundColor("#0b0f14").fadeIn(700, 0, 0, 0);
    this.add.text(W / 2, 46, "Antes e depois", { fontFamily: TITULO, fontSize: "44px", color: HEX.ambar, stroke: "#1c120c", strokeThickness: 8 }).setOrigin(.5);

    // antes: o terminal
    const bx = 40, by = 120, bw = 420, bh = 320;
    this.add.text(bx + bw / 2, by - 20, "Antes: a Forja, em Java", { fontFamily: FONTE, fontSize: "20px", color: HEX.cinza }).setOrigin(.5);
    this.add.rectangle(bx + bw / 2, by + bh / 2, bw, bh, 0x0c0c0c).setStrokeStyle(2, 0x333333);
    this.add.text(bx + 16, by + 18, ANTES.join("\n"), { fontFamily: "Consolas, monospace", fontSize: "13px", color: "#c8c8c8", lineSpacing: 7, wordWrap: { width: bw - 32 } });

    // depois: a mesma luta, em pixel
    const ax = W - 40 - bw;
    this.add.text(ax + bw / 2, by - 20, "Depois: Maré Negra 2D", { fontFamily: FONTE, fontSize: "20px", color: HEX.cinza }).setOrigin(.5);
    const g = this.add.graphics();
    [0x0b1020, 0x121a34, 0x1d2a4b].forEach((c, i) => g.fillStyle(c).fillRect(ax, by + i * 40, bw, 40));
    [0x0f2f42, 0x16435c, 0x1f5a77].forEach((c, i) => g.fillStyle(c).fillRect(ax, by + 120 + i * 67, bw, 67));
    g.fillStyle(0xefe6d2).fillCircle(ax + 60, by + 44, 18);
    g.fillStyle(0x0b1020).fillCircle(ax + 68, by + 38, 15);
    const k = this.add.image(ax + bw / 2 + 80, by + 150, "kraken").setScale(.62);
    this.tweens.add({ targets: k, y: k.y + 8, duration: 1500, yoyo: true, repeat: -1, ease: "Sine.inOut" });
    g.fillStyle(0x4a2c19).fillRect(ax, by + bh - 60, 200, 60);
    g.fillStyle(0x8d5c37).fillRect(ax, by + bh - 60, 200, 3);
    this.add.sprite(ax + 90, by + bh - 20, "capitao", 3).setScale(2).setOrigin(.5, 1);
    const dado = criarDado(this, ax + 165, by + 120, { tipo: 20, raio: 34, depth: 5 });
    const girar = () => dado.rolar(Phaser.Math.Between(1, 20), 1100).then(() => this.time.delayedCall(1500, girar));
    girar();
    this.add.rectangle(ax + bw / 2, by + bh / 2, bw, bh).setStrokeStyle(3, 0xa87245);

    const c = this.registry.get("cap") ?? novoCapitao("");
    this.add.text(W / 2, H - 66, `${c.nome}: ouro ${c.ouro}.  No baú: ${c.bau.join(", ") || "nada"}.`, { fontFamily: FONTE, fontSize: "19px", color: HEX.papel }).setOrigin(.5);

    painel(this, W / 2 - 120, H - 44, 240, 34, 1);
    const b = this.add.text(W / 2, H - 27, "Jogar de novo", { fontFamily: FONTE, fontSize: "20px", color: HEX.ambar }).setOrigin(.5).setDepth(2).setInteractive({ useHandCursor: true });
    const denovo = () => {
      apagarSave();
      this.registry.set("cap", novoCapitao(c.nome));
      this.registry.set("relogio", 0);
      this.registry.set("flags", {});
      this.scene.start("Titulo");
    };
    b.on("pointerdown", denovo);
    this.input.keyboard.on("keydown-ENTER", denovo);
    this.input.keyboard.on("keydown-E", denovo);
  }
}
