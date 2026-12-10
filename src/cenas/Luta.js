import Phaser from "phaser";
import { COR, HEX, FONTE, MONO, texto } from "../estilo.js";
import { ataqueJogador, ataqueKraken, tentarFuga, beberRum, KRAKEN_VIDA } from "../regras.js";

// Modo mesa: a luta por turnos, desenhada por cima do Cais pausado.
export default class Luta extends Phaser.Scene {
  constructor() { super("Luta"); }

  create() {
    const W = this.scale.width, H = this.scale.height;
    this.vidaKraken = KRAKEN_VIDA;
    this.defendendo = false;
    this.ocupado = false;
    this.acabou = false;

    this.add.rectangle(W / 2, H / 2, W, H, 0x000000, .62);
    this.add.rectangle(W / 2, H / 2, 760, 440, COR.fundo, .94).setStrokeStyle(1, COR.ambar, .5);
    texto(this, W / 2, 82, "O KRAKEN", 40, HEX.sangue).setOrigin(.5);

    this.barraCap = this.barra(170, 140, "Você");
    this.barraKraken = this.barra(W - 170 - 260, 140, "Kraken");

    // o D20
    this.dado = this.add.polygon(W / 2, 228, this.hexagono(54), COR.petroleo).setStrokeStyle(2, COR.ambar);
    this.numDado = this.add.text(W / 2, 228, "20", { fontFamily: MONO, fontSize: "40px", color: HEX.papel, fontStyle: "bold" }).setOrigin(.5);
    this.somaDado = this.add.text(W / 2, 298, "", { fontFamily: MONO, fontSize: "16px", color: HEX.cinza }).setOrigin(.5);

    this.registro = this.add.text(W / 2, 352, "", { fontFamily: FONTE, fontSize: "19px", color: HEX.papel, align: "center", wordWrap: { width: 680 }, lineSpacing: 4 }).setOrigin(.5, 0);
    this.linhas = ["Sua vez. Role o dado."];

    const acoes = [["1 Atacar", () => this.atacar()], ["2 Defender", () => this.defender()], ["3 Rum", () => this.rum()], ["4 Fugir", () => this.fugir()]];
    this.botoes = acoes.map(([rot, fn], i) => {
      const b = this.add.text(W / 2 - 270 + i * 180, 470, rot, { fontFamily: FONTE, fontSize: "24px", color: HEX.ambar, backgroundColor: "#121a1c", padding: { x: 16, y: 8 } })
        .setOrigin(.5).setInteractive({ useHandCursor: true });
      b.on("pointerdown", () => this.agir(fn));
      b.on("pointerover", () => !this.ocupado && b.setColor(HEX.papel));
      b.on("pointerout", () => b.setColor(HEX.ambar));
      return b;
    });
    this.input.keyboard.on("keydown", (ev) => {
      const i = ["1", "2", "3", "4"].indexOf(ev.key);
      if (i >= 0) this.agir(acoes[i][1]);
    });
    this.atualizar();
  }

  hexagono(r) {
    const p = [];
    for (let i = 0; i < 6; i++) { const a = Math.PI / 3 * i - Math.PI / 2; p.push(r + r * Math.cos(a), r + r * Math.sin(a)); }
    return p;
  }

  barra(x, y, nome) {
    this.add.text(x, y - 26, nome, { fontFamily: FONTE, fontSize: "20px", color: HEX.papel });
    this.add.rectangle(x, y, 260, 14, 0x1a1a1a).setOrigin(0, .5);
    const fill = this.add.rectangle(x, y, 260, 14, COR.sangue).setOrigin(0, .5);
    const num = this.add.text(x + 260, y - 26, "", { fontFamily: MONO, fontSize: "15px", color: HEX.cinza }).setOrigin(1, 0);
    return { fill, num };
  }

  get cap() { return this.registry.get("cap"); }

  atualizar() {
    const c = this.cap;
    this.barraCap.fill.width = 260 * Phaser.Math.Clamp(c.vida / Math.max(20, c.vida), 0, 1);
    this.barraCap.num.setText(`${Math.max(0, c.vida)}`);
    this.barraKraken.fill.width = 260 * Phaser.Math.Clamp(this.vidaKraken / KRAKEN_VIDA, 0, 1);
    this.barraKraken.num.setText(`${Math.max(0, this.vidaKraken)} / ${KRAKEN_VIDA}`);
    this.registro.setText(this.linhas.slice(-3).join("\n"));
    for (const b of this.botoes) b.setAlpha(this.ocupado || this.acabou ? .35 : 1);
  }

  narrar(t) { this.linhas.push(t); this.atualizar(); }

  // trava os botões durante a animação e o turno do Kraken
  agir(fn) {
    if (this.ocupado || this.acabou) return;
    this.ocupado = true;
    this.atualizar();
    fn();
  }

  rolarNaTela(valor, legenda, depois) {
    this.somaDado.setText("");
    let n = 0;
    this.time.addEvent({
      delay: 55, repeat: 11,
      callback: () => {
        n++;
        this.numDado.setText(n < 12 ? String(Phaser.Math.Between(1, 20)) : String(valor));
        this.dado.setAngle(n < 12 ? Phaser.Math.Between(-25, 25) : 0);
        if (n === 12) {
          this.somaDado.setText(legenda);
          this.tweens.add({ targets: [this.dado, this.numDado], scale: { from: 1.25, to: 1 }, duration: 220, ease: "Back.out" });
          this.time.delayedCall(450, depois);
        }
      },
    });
  }

  atacar() {
    const r = ataqueJogador();
    this.rolarNaTela(r.d20, `D20 ${r.d20} + 7 = ${r.total}  (precisa 15)`, () => {
      if (r.acertou) {
        this.vidaKraken -= r.dano;
        this.narrar(`Acertou! A pistola de balas molhadas fura o tentáculo: ${r.dano} de dano.`);
        this.cameras.main.shake(180, .006);
      } else this.narrar("Você errou! O tiro some na névoa.");
      this.turnoKraken();
    });
  }

  defender() {
    this.defendendo = true;
    this.narrar("Você se abaixa atrás de um barril. O Kraken vai precisar de 14 para te acertar.");
    this.time.delayedCall(400, () => this.turnoKraken());
  }

  rum() {
    const { cap, msg } = beberRum(this.cap);
    this.registry.set("cap", cap);
    this.narrar(msg);
    this.time.delayedCall(400, () => this.turnoKraken());
  }

  fugir() {
    const r = tentarFuga(this.cap.astucia);
    this.rolarNaTela(r.d20, `D20 ${r.d20} + ${this.cap.astucia} = ${r.total}  (precisa 12)`, () => {
      if (r.fugiu) {
        this.narrar("Você escapa!");
        this.time.delayedCall(500, () => this.sair(() => { this.scene.resume("Cais", { fugiu: true }); }));
      } else {
        this.narrar("Um tentáculo bloqueia o caminho. Não dá para fugir.");
        this.turnoKraken();
      }
    });
  }

  turnoKraken() {
    if (this.vidaKraken <= 0) return this.vitoria();
    const r = ataqueKraken(this.defendendo);
    const alvo = this.defendendo ? 14 : 10;
    this.defendendo = false;
    this.time.delayedCall(350, () => {
      this.rolarNaTela(r.d20, `Kraken: D20 ${r.d20}  (precisa ${alvo})`, () => {
        if (r.acertou) {
          this.registry.set("cap", { ...this.cap, vida: this.cap.vida - r.dano });
          this.narrar(`O Kraken te acerta com um tentáculo! Dano: ${r.dano}.`);
          this.cameras.main.shake(260, .012);
          this.cameras.main.flash(160, 90, 20, 10);
        } else this.narrar("Você se joga no convés e o tentáculo passa raspando!");
        if (this.cap.vida <= 0) return this.derrota();
        this.ocupado = false;
        this.atualizar();
      });
    });
  }

  vitoria() {
    this.acabou = true;
    const c = this.cap;
    const bau = c.bau.includes("Tentáculo do Kraken") ? c.bau : [...c.bau, "Tentáculo do Kraken"];
    this.registry.set("cap", { ...c, ouro: c.ouro + 100, bau });
    this.narrar("O Kraken afunda nas profundezes. Vitória! +100 de ouro e um tentáculo que ainda se mexe.");
    this.time.delayedCall(2200, () => this.sair(() => { this.scene.stop("Cais"); this.scene.start("AntesDepois"); }));
  }

  derrota() {
    this.acabou = true;
    this.narrar("O Kraken te arrasta para baixo. 7 dividido por 2 é 3, marujo. O Kraken nunca esquece.");
    this.time.delayedCall(2600, () => this.sair(() => {
      this.registry.set("cap", { ...this.cap, vida: 20 });
      this.scene.stop("Cais");
      this.scene.start("Taverna", { derrota: true });
    }));
  }

  sair(depois) {
    this.cameras.main.fadeOut(400, 0, 0, 0);
    this.cameras.main.once("camerafadeoutcomplete", () => { depois(); this.scene.stop(); });
  }
}
