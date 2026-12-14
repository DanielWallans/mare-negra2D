import Phaser from "phaser";
import { TOQUE, telaCheiaNoToque } from "../sistemas/Toque.js";
import { abrirConfiguracoes } from "../sistemas/Configuracoes.js";
import { clima } from "../sistemas/Som.js";
import { tela, cameraDeTela } from "../tela.js";
import { HEX, FONTE, painel, TITULO } from "../estilo.js";
import { gerarArte } from "../arte/index.js";
import { carregarHD } from "../arte/hd.js";
import { novoCapitao } from "../regras.js";
import { carregar, apagarSave } from "../sistemas/Save.js";

// Menu principal: mar à noite, a lua, um navio ao longe e as opções.
export default class Titulo extends Phaser.Scene {
  constructor() { super("Titulo"); }

  preload() { carregarHD(this); }

  create() {
    gerarArte(this);
    clima(this, "titulo");
    telaCheiaNoToque(this);
    const { W, H } = tela();
    cameraDeTela(this.cameras.main);
    this.W = W; this.H = H;
    this.tempo = 0;
    this.desenharFundo();

    // logo
    const logo = this.add.text(W / 2, 112, "MARÉ NEGRA", { fontFamily: TITULO, fontSize: "92px", color: HEX.ambar, stroke: "#1c120c", strokeThickness: 10 })
      .setOrigin(.5).setShadow(0, 6, "#000000", 0, true, true).setDepth(20);
    this.tweens.add({ targets: logo, y: 118, duration: 2400, yoyo: true, repeat: -1, ease: "Sine.inOut" });
    this.add.text(W / 2, 178, "A Lenda do Kraken de Sal Negro", { fontFamily: FONTE, fontSize: "24px", color: HEX.papel, stroke: "#1c120c", strokeThickness: 6 }).setOrigin(.5).setDepth(20);

    this.save = carregar();
    this.itens = [
      ...(this.save ? [{ t: "Continuar", a: () => this.continuar() }] : []),
      { t: "Novo jogo", a: () => this.pedirNome() },
      { t: "Configurações", a: () => { this.modal = []; abrirConfiguracoes(this, { depth: 40, aoFechar: () => { this.modal = null; } }); } },
      { t: "Como jogar", a: () => this.mostrarAjuda() },
    ];
    this.sel = 0;
    painel(this, W / 2 - 140, 250, 280, 40 + this.itens.length * 44, 20);
    this.textos = this.itens.map((it, i) => {
      const t = this.add.text(W / 2, 278 + i * 44, it.t, { fontFamily: FONTE, fontSize: "26px", color: HEX.papel }).setOrigin(.5).setDepth(21)
        .setInteractive({ useHandCursor: true });
      t.on("pointerover", () => { this.sel = i; this.pintar(); });
      t.on("pointerdown", () => { this.sel = i; this.escolher(); });
      return t;
    });
    this.pintar();

    this.add.text(W / 2, H - 22, "Um jogo de Daniel Wallans  ·  2026", { fontFamily: FONTE, fontSize: "15px", color: HEX.cinza }).setOrigin(.5).setDepth(20);
    this.add.text(14, H - 22, TOQUE ? "Arraste do lado esquerdo para andar   E interage   ≡ menu" : "WASD andar   E interagir   Esc configurações   M som", { fontFamily: FONTE, fontSize: "14px", color: "#6e6a66" }).setOrigin(0, .5).setDepth(20);

    this.input.keyboard.on("keydown", (e) => {
      if (this.modal) return;
      if (["w", "W", "ArrowUp"].includes(e.key)) { this.sel = (this.sel + this.itens.length - 1) % this.itens.length; this.pintar(); }
      if (["s", "S", "ArrowDown"].includes(e.key)) { this.sel = (this.sel + 1) % this.itens.length; this.pintar(); }
      if (["e", "E", "Enter", " "].includes(e.key)) this.escolher();
    });
    this.cameras.main.fadeIn(600, 0, 0, 0);
  }

  pintar() {
    this.textos.forEach((t, i) => t.setText(i === this.sel ? `>  ${this.itens[i].t}  <` : this.itens[i].t).setColor(i === this.sel ? HEX.ambar : HEX.papel));
  }

  escolher() { if (!this.modal) this.itens[this.sel].a(); }

  desenharFundo() {
    const { W, H } = this;
    const g = this.add.graphics();
    const ceu = [0x0b1020, 0x0e142a, 0x121a34, 0x17213f, 0x1d2a4b, 0x243358];
    ceu.forEach((c, i) => g.fillStyle(c).fillRect(0, i * 52, W, 52));
    for (let i = 0; i < 90; i++) {
      const s = this.add.rectangle(Phaser.Math.Between(0, W), Phaser.Math.Between(0, 300), 2, 2, 0xefe6d2, Phaser.Math.FloatBetween(.2, .9));
      this.tweens.add({ targets: s, alpha: .1, duration: Phaser.Math.Between(800, 2600), yoyo: true, repeat: -1, delay: Phaser.Math.Between(0, 2000) });
    }
    // lua cheia com crateras
    g.fillStyle(0xefe6d2, .12).fillCircle(760, 110, 70);
    g.fillStyle(0xefe6d2).fillCircle(760, 110, 46);
    g.fillStyle(0xd6d0c6).fillCircle(748, 98, 9).fillCircle(775, 124, 7).fillCircle(770, 92, 4);
    // mar
    const mar = [0x0f2f42, 0x123a52, 0x16435c, 0x1a4d68, 0x1f5a77];
    mar.forEach((c, i) => g.fillStyle(c).fillRect(0, 330 + i * 44, W, 44));
    // reflexo da lua
    this.reflexo = this.add.graphics();
    // navio ao longe (silhueta)
    const n = this.add.graphics();
    n.fillStyle(0x0b0f14);
    n.fillRect(0, 22, 90, 12); n.fillTriangle(90, 22, 110, 22, 90, 34); n.fillTriangle(0, 22, -12, 22, 0, 34);
    n.fillRect(28, -40, 3, 62); n.fillRect(60, -30, 3, 52);
    n.fillTriangle(31, -36, 31, 10, 54, 6); n.fillTriangle(63, -26, 63, 14, 82, 10);
    n.fillRect(27, -46, 8, 5);
    n.setPosition(140, 300);
    this.navio = n;
    this.tweens.add({ targets: n, y: 304, angle: 1.5, duration: 2200, yoyo: true, repeat: -1, ease: "Sine.inOut" });
    this.tweens.add({ targets: n, x: 260, duration: 60000, yoyo: true, repeat: -1 });
    // tentáculo surgindo de vez em quando
    this.tent = this.add.sprite(620, 420, "tentaculo").setOrigin(.5, 1).setScale(1.15, 0).play("tentaculo");
    this.time.addEvent({ delay: 7000, loop: true, callback: () => {
      this.tent.setX(Phaser.Math.Between(420, 900));
      this.tweens.add({ targets: this.tent, scaleY: 1.15, duration: 900, yoyo: true, hold: 1600, ease: "Sine.inOut" });
    } });
    this.ondas = this.add.graphics();
  }

  update(_t, dt) {
    this.tempo += dt / 1000;
    const g = this.ondas.clear();
    for (let i = 0; i < 6; i++) {
      const y = 342 + i * 36;
      const off = (this.tempo * (14 + i * 8)) % 64;
      g.fillStyle(0x4a98bb, .35 + i * .05);
      for (let x = -64 + off; x < this.W; x += 64) g.fillRect(Math.round(x), Math.round(y + Math.sin(x * .03 + this.tempo * 1.5) * 3), 22, 3);
    }
    const r = this.reflexo.clear();
    for (let i = 0; i < 8; i++) {
      const w = 60 - i * 5 + Math.sin(this.tempo * 2 + i) * 8;
      r.fillStyle(0xefe6d2, .25 - i * .02).fillRect(760 - w / 2, 340 + i * 22, w, 4);
    }
  }

  pedirNome() {
    const { W, H } = this;
    this.modal = [];
    this.modal.push(this.add.rectangle(W / 2, H / 2, W, H, 0x000000, .6).setDepth(40).setInteractive());
    this.modal.push(painel(this, W / 2 - 230, H / 2 - 110, 460, 220, 41));
    this.modal.push(this.add.text(W / 2, H / 2 - 74, "Qual é o seu nome, capitão?", { fontFamily: FONTE, fontSize: "24px", color: HEX.ambar }).setOrigin(.5).setDepth(42));
    // campo de texto do navegador, posto por cima do canvas (acompanha o tamanho da tela)
    const input = document.createElement("input");
    input.className = "nome"; input.maxLength = 16; input.placeholder = "Capitão";
    const posicionar = () => {
      const r = this.game.canvas.getBoundingClientRect(), esc = r.height / H;
      Object.assign(input.style, {
        position: "fixed", left: r.left + (W / 2) * (r.width / W) + "px", top: r.top + (H / 2 - 10) * esc + "px",
        transform: `translate(-50%, -50%) scale(${esc})`, transformOrigin: "center", zIndex: 10,
      });
    };
    posicionar();
    document.body.appendChild(input);
    window.addEventListener("resize", posicionar);
    this.modal.push({ destroy: () => { window.removeEventListener("resize", posicionar); input.remove(); } });
    setTimeout(() => input.focus(), 50);
    const ok = this.add.text(W / 2, H / 2 + 62, "[ Zarpar ]", { fontFamily: FONTE, fontSize: "26px", color: HEX.papel }).setOrigin(.5).setDepth(42).setInteractive({ useHandCursor: true });
    this.modal.push(ok);
    ok.on("pointerover", () => ok.setColor(HEX.ambar));
    ok.on("pointerout", () => ok.setColor(HEX.papel));
    const comecar = () => {
      if (this.indo) return;
      this.indo = true;
      apagarSave();
      this.registry.set("cap", novoCapitao(input.value));
      this.registry.set("relogio", 0);
      this.registry.set("flags", {});
      this.cameras.main.fadeOut(700, 0, 0, 0);
      this.cameras.main.once("camerafadeoutcomplete", () => this.scene.start("Prologo"));
    };
    ok.on("pointerdown", comecar);
    input.addEventListener("keydown", (e) => {
      e.stopPropagation();
      if (e.key === "Enter") comecar();
      if (e.key === "Escape") this.fecharModal();
    });
  }

  mostrarAjuda() {
    const { W, H } = this;
    this.modal = [];
    this.modal.push(this.add.rectangle(W / 2, H / 2, W, H, 0x000000, .6).setDepth(40).setInteractive());
    this.modal.push(painel(this, W / 2 - 300, H / 2 - 190, 600, 380, 41));
    const linhas = [
      "WASD ou setas  andar   (Shift corre)",
      "E, Espaço ou Enter  conversar, interagir, avançar",
      "Esc  configurações (volume e resolução)   M  liga/desliga o som",
      "",
      "Na luta, como numa mesa de RPG:",
      "Atacar  D20 + 7, precisa de 15. Acertou, rola D8 (o arpão dá +2)",
      "Defender  o Kraken só acerta com 14 ou mais",
      "Beber rum  5 de ouro, +5 de vida",
      "Fugir  D20 + Astúcia, precisa de 12 (o amuleto dá +2)",
      "Ajude o povo de Sal Negro: quem tem um pedido mostra um !",
      "",
      "O relógio anda: 10 minutos de dia, 10 de noite.",
    ];
    this.modal.push(this.add.text(W / 2 - 266, H / 2 - 160, linhas.join("\n"), { fontFamily: FONTE, fontSize: "17px", color: HEX.papel, lineSpacing: 6 }).setDepth(42));
    const voltar = this.add.text(W / 2, H / 2 + 160, "[ Voltar ]", { fontFamily: FONTE, fontSize: "22px", color: HEX.ambar }).setOrigin(.5).setDepth(42).setInteractive({ useHandCursor: true });
    this.modal.push(voltar);
    voltar.on("pointerdown", () => this.fecharModal());
    this.time.delayedCall(150, () => this.input.keyboard.once("keydown", () => this.time.delayedCall(10, () => this.fecharModal())));
  }

  fecharModal() {
    this.modal?.forEach((o) => o.destroy());
    this.modal = null;
  }

  continuar() {
    const s = this.save;
    this.registry.set("cap", s.cap);
    this.registry.set("relogio", s.relogio);
    this.registry.set("flags", { ...s.flags, entrou: true });
    this.cameras.main.fadeOut(600, 0, 0, 0);
    this.cameras.main.once("camerafadeoutcomplete", () => this.scene.start("Taverna"));
  }
}
