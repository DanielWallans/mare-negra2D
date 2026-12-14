import Phaser from "phaser";
import { clima } from "../sistemas/Som.js";
import { tela, cameraDeTela } from "../tela.js";
import { HEX, FONTE, TITULO } from "../estilo.js";
import { gerarArte } from "../arte/index.js";
import { novoCapitao } from "../regras.js";
import { CREDITOS } from "../historia.js";
import { TOQUE } from "../sistemas/Toque.js";

// Créditos subindo devagar sobre o mar ao amanhecer.
// Segurar E, Espaço ou o dedo na tela acelera. Esc pula.
export default class Creditos extends Phaser.Scene {
  constructor() { super("Creditos"); }

  create() {
    gerarArte(this);
    clima(this, "final");
    const { W, H } = tela();
    this.W = W; this.H = H;
    cameraDeTela(this.cameras.main);
    this.cameras.main.setBackgroundColor("#1c2a48").fadeIn(1200, 0, 0, 0);
    this.saindo = false;
    this.acabou = false;

    this.desenharAmanhecer();

    // a lista de créditos, montada de cima para baixo dentro de um "container"
    const cap = this.registry.get("cap") ?? novoCapitao("");
    this.rolo = this.add.container(W / 2, H + 30).setDepth(10);
    let y = 0;
    const linha = (texto, estilo, espaco) => {
      const t = this.add.text(0, y, texto, estilo).setOrigin(.5, 0);
      this.rolo.add(t);
      y += t.height + espaco;
      return t;
    };
    const titulo = { fontFamily: TITULO, fontSize: "64px", color: HEX.ambar, stroke: "#1c120c", strokeThickness: 8 };
    const cabeca = { fontFamily: TITULO, fontSize: "26px", color: HEX.ambar, stroke: "#0b0f14", strokeThickness: 5 };
    const nome = { fontFamily: FONTE, fontSize: "22px", color: HEX.papel, stroke: "#0b0f14", strokeThickness: 4, align: "center" };
    const pequeno = { fontFamily: FONTE, fontSize: "17px", color: "#c9bfae", stroke: "#0b0f14", strokeThickness: 4, align: "center", wordWrap: { width: 620 } };

    linha("MARÉ NEGRA", titulo, 2);
    linha("A Lenda do Kraken de Sal Negro", nome, 70);

    for (const bloco of CREDITOS(cap)) {
      if (bloco.elenco) {
        linha(bloco.titulo, cabeca, 18);
        for (const [chave, quem, papel] of bloco.elenco) {
          // retratinho do personagem andando ao lado do nome
          const s = this.add.sprite(-150, y + 14, chave, 0).setScale(2).setOrigin(.5, .5);
          if (this.anims.exists(`${chave}-andar-baixo`)) s.play(`${chave}-andar-baixo`);
          this.rolo.add(s);
          this.rolo.add(this.add.text(-110, y, quem, { ...nome, align: "left" }).setOrigin(0, 0));
          this.rolo.add(this.add.text(-110, y + 28, papel, { ...pequeno, align: "left" }).setOrigin(0, 0));
          y += 76;
        }
        y += 50;
        continue;
      }
      linha(bloco.titulo, cabeca, 8);
      for (const l of bloco.linhas) linha(l, bloco.pequeno ? pequeno : nome, 6);
      y += 54;
    }

    y += 120;
    linha("Obrigado por jogar!", { ...cabeca, fontSize: "34px" }, 10);
    this.altura = y;

    // as bordas de cima e de baixo escurecem (o texto "some" no céu e na água)
    const borda = this.add.graphics().setDepth(20);
    for (let i = 0; i < 60; i++) {
      borda.fillStyle(0x0b0f14, (1 - i / 60) * .85);
      borda.fillRect(0, i, W, 1);
      borda.fillRect(0, H - 1 - i, W, 1);
    }

    this.dica = this.add.text(W - 16, H - 16, TOQUE ? "segure o dedo na tela para acelerar" : "segure E para acelerar   Esc pula", { fontFamily: FONTE, fontSize: "14px", color: "#8f8a83" }).setOrigin(1, 1).setDepth(21);

    this.teclas = this.input.keyboard.addKeys({ E: "E", SPACE: "SPACE", ENTER: "ENTER", ESC: "ESC" });
    this.input.keyboard.on("keydown-ESC", () => this.mostrarFim());
    this.input.keyboard.on("keydown", () => { if (this.acabou) this.sair(); });
    this.input.on("pointerup", () => { if (this.acabou && this.time.now - this.fimEm > 600) this.sair(); });
  }

  desenharAmanhecer() {
    const { W, H } = this;
    const horizonte = H - 110;
    const ceu = this.add.graphics();
    ceu.fillGradientStyle(0x1c2a48, 0x1c2a48, 0xd9825a, 0xd9825a, 1).fillRect(0, 0, W, horizonte);
    // estrelas sumindo
    for (let i = 0; i < 40; i++) {
      const e = this.add.rectangle(Math.random() * W, Math.random() * horizonte * .5, 2, 2, 0xefe6d2, Math.random() * .6 + .2);
      this.tweens.add({ targets: e, alpha: 0, duration: 20000 + Math.random() * 20000 });
    }
    // sol subindo
    const sol = this.add.circle(W * .72, horizonte + 30, 46, 0xffd27a);
    const brilho = this.add.circle(W * .72, horizonte + 30, 120, 0xffc878, .18);
    this.tweens.add({ targets: [sol, brilho], y: horizonte - 70, duration: 60000, ease: "Sine.out" });
    // mar e reflexo
    const mar = this.add.graphics().setDepth(1);
    mar.fillGradientStyle(0x2c3550, 0x2c3550, 0x0e1626, 0x0e1626, 1).fillRect(0, horizonte, W, H - horizonte);
    for (let i = 0; i < 12; i++) {
      const r = this.add.rectangle(W * .72 + Phaser.Math.Between(-20, 20), horizonte + 6 + i * 9, 110 - i * 6, 2, 0xffc878, .5 - i * .035).setDepth(1);
      this.tweens.add({ targets: r, x: r.x + Phaser.Math.Between(-14, 14), scaleX: .7, duration: 900 + Math.random() * 900, yoyo: true, repeat: -1, ease: "Sine.inOut" });
    }
    // um barquinho passando ao longe
    const barco = this.add.graphics().setDepth(2);
    barco.fillStyle(0x0b0f14).fillRect(-18, -4, 36, 6).fillTriangle(-2, -6, -2, -34, 16, -8).fillTriangle(-4, -6, -4, -28, -18, -8);
    barco.setPosition(-40, horizonte + 4);
    this.tweens.add({ targets: barco, x: W + 40, duration: 90000 });
    this.tweens.add({ targets: barco, y: horizonte + 6, duration: 1600, yoyo: true, repeat: -1, ease: "Sine.inOut" });
  }

  update(_t, dt) {
    if (this.acabou) return;
    const rapido = this.teclas.E.isDown || this.teclas.SPACE.isDown || this.teclas.ENTER.isDown || this.input.activePointer.isDown;
    this.rolo.y -= (dt / 1000) * (rapido ? 160 : 34);
    // quando o último texto chega no meio da tela, mostra o FIM
    if (this.rolo.y + this.altura < this.H / 2 - 40) this.mostrarFim();
  }

  mostrarFim() {
    if (this.acabou) return;
    this.acabou = true;
    this.fimEm = this.time.now;
    this.dica.setVisible(false);
    this.tweens.add({ targets: this.rolo, alpha: 0, duration: 1200 });
    const fim = this.add.text(this.W / 2, this.H / 2 - 30, "Fim", { fontFamily: TITULO, fontSize: "86px", color: HEX.ambar, stroke: "#1c120c", strokeThickness: 10 })
      .setOrigin(.5).setDepth(30).setAlpha(0);
    const assinatura = this.add.text(this.W / 2, this.H / 2 + 40, "Um jogo de Daniel Wallans", { fontFamily: FONTE, fontSize: "22px", color: HEX.papel, stroke: "#0b0f14", strokeThickness: 4 })
      .setOrigin(.5).setDepth(30).setAlpha(0);
    this.tweens.add({ targets: [fim, assinatura], alpha: 1, duration: 1800, delay: 600 });
    const continuar = this.add.text(this.W / 2, this.H - 40, TOQUE ? "toque para continuar" : "aperte qualquer tecla", { fontFamily: FONTE, fontSize: "16px", color: "#a29d96" }).setOrigin(.5).setDepth(30).setAlpha(0);
    this.tweens.add({ targets: continuar, alpha: { from: 0, to: .8 }, duration: 900, delay: 2600, yoyo: true, repeat: -1 });
  }

  sair() {
    if (this.saindo || this.time.now - this.fimEm < 2500) return;
    this.saindo = true;
    this.cameras.main.fadeOut(900, 0, 0, 0);
    this.cameras.main.once("camerafadeoutcomplete", () => this.scene.start("AntesDepois"));
  }
}
