import Phaser from "phaser";
import { clima } from "../sistemas/Som.js";
import { tela, cameraDeTela } from "../tela.js";
import { HEX, FONTE, TITULO } from "../estilo.js";
import { PROLOGO, EPILOGO } from "../historia.js";
import { gerarArte } from "../arte/index.js";

// Tela preta com o Narrador contando a história, uma frase por vez.
class Narracao extends Phaser.Scene {
  constructor(chave, linhas, proxima, cor) { super(chave); this.linhas = linhas; this.proxima = proxima; this.corFundo = cor; }

  create() {
    gerarArte(this);
    clima(this, this.scene.key === "Final" ? "final" : "narracao");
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
  extra(W, H) {
    // amanhecer: céu clareando do azul para o laranja perto do horizonte
    const horizonte = H - 120;
    const ceu = this.add.graphics().setDepth(-3);
    ceu.fillGradientStyle(0x1c2a48, 0x1c2a48, 0xd9825a, 0xd9825a, 1).fillRect(0, 0, W, horizonte);
    ceu.setAlpha(0);
    this.tweens.add({ targets: ceu, alpha: 1, duration: 6000 });

    // o sol: miolo claro, borda dourada e um brilho grande e suave em volta
    if (!this.textures.exists("sol")) {
      const tx = this.textures.createCanvas("sol", 256, 256), c = tx.getContext();
      const brilho = c.createRadialGradient(128, 128, 0, 128, 128, 128);
      brilho.addColorStop(0, "rgba(255,236,170,0.9)"); brilho.addColorStop(0.22, "rgba(255,200,110,0.55)");
      brilho.addColorStop(0.5, "rgba(240,150,80,0.18)"); brilho.addColorStop(1, "rgba(240,150,80,0)");
      c.fillStyle = brilho; c.fillRect(0, 0, 256, 256);
      const disco = c.createRadialGradient(128, 128, 0, 128, 128, 34);
      disco.addColorStop(0, "#fff6d8"); disco.addColorStop(0.7, "#ffd27a"); disco.addColorStop(1, "#f3a94e");
      c.fillStyle = disco; c.beginPath(); c.arc(128, 128, 34, 0, Math.PI * 2); c.fill();
      tx.refresh(); tx.setFilter(Phaser.Textures.FilterMode.LINEAR);
    }
    const sol = this.add.image(W / 2, horizonte + 40, "sol").setScale(1.6).setDepth(-2);
    this.tweens.add({ targets: sol, y: horizonte - 50, duration: 12000, ease: "Sine.out" });
    this.tweens.add({ targets: sol, scale: 1.7, duration: 2200, yoyo: true, repeat: -1, ease: "Sine.inOut" });

    // o mar na frente do sol, com o reflexo dourado tremendo na água
    const mar = this.add.graphics().setDepth(-1);
    mar.fillGradientStyle(0x2c3550, 0x2c3550, 0x0e1626, 0x0e1626, 1).fillRect(0, horizonte, W, H - horizonte);
    for (let i = 0; i < 14; i++) {
      const y = horizonte + 6 + i * 8, w = 120 - i * 6 + Math.random() * 30;
      const r = this.add.rectangle(W / 2 + Phaser.Math.Between(-20, 20), y, w, 2, 0xffc878, 0.55 - i * 0.03).setDepth(-1);
      this.tweens.add({ targets: r, x: r.x + Phaser.Math.Between(-14, 14), scaleX: 0.7, duration: 900 + Math.random() * 900, yoyo: true, repeat: -1, ease: "Sine.inOut" });
    }
  }
}
