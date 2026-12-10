import Phaser from "phaser";
import { COR } from "../estilo.js";
import { criarCapitao, criarTeclas } from "../sistemas/Capitao.js";
import { criarHud } from "../sistemas/Hud.js";
import { criarDialogo } from "../sistemas/Dialogo.js";
import { criarInteracoes } from "../sistemas/Interacoes.js";
import { vinheta, luz } from "../sistemas/Clima.js";
import { criarArea, prenderNaArea } from "../sistemas/Area.js";

const W = 1200, H = 1400;
const PIER_X = 480, PIER_W = 240, PIER_TOPO = 150, DOCA_Y = 1150;
const PONTA_Y = 300;   // passou daqui, o Kraken sobe

// Com a arte pintada (fundo-cais.webp, 864x1152), em coordenadas da imagem.
const ARTE = {
  k: 1.4,
  chao: [[345, 520], [500, 520], [540, 700], [565, 905], [850, 915], [850, 1120], [160, 1120], [160, 960], [295, 905], [320, 700]],
  obstaculos: [[765, 995, 60], [722, 930, 35], [175, 895, 30]],
  ponta: 580,
  kraken: [425, 470],
  inicio: [430, 1010],
  volta: [200, 975],
  lanternas: [[345, 455], [545, 537], [775, 810], [145, 775], [335, 265], [488, 268]],
};

// água: tudo que não é píer nem doca
const AGUA = [
  [PIER_X / 2, DOCA_Y / 2, PIER_X, DOCA_Y],
  [PIER_X + PIER_W + (W - PIER_X - PIER_W) / 2, DOCA_Y / 2, W - PIER_X - PIER_W, DOCA_Y],
  [PIER_X + PIER_W / 2, PIER_TOPO / 2, PIER_W, PIER_TOPO],
];

export default class Cais extends Phaser.Scene {
  constructor() { super("Cais"); }

  create() {
    this.lutaAberta = false;
    this.arte = this.textures.exists("fundo-cais");
    const K = ARTE.k;
    this.mundo = this.arte ? { w: 864 * K, h: 1152 * K } : { w: W, h: H };
    this.ponta = this.arte ? ARTE.ponta * K : PONTA_Y;
    this.centroPonta = this.arte ? [ARTE.kraken[0] * K, ARTE.kraken[1] * K] : [PIER_X + PIER_W / 2, PONTA_Y];
    const inicio = this.arte ? [ARTE.inicio[0] * K, ARTE.inicio[1] * K] : [W / 2, H - 160];
    const volta = this.arte ? [ARTE.volta[0] * K, ARTE.volta[1] * K] : [W / 2, H - 70];

    this.physics.world.setBounds(0, 0, this.mundo.w, this.mundo.h - (this.arte ? 0 : 40));
    this.desenharFundo();

    this.capitao = criarCapitao(this, ...inicio);
    if (this.arte) {
      this.area = criarArea(ARTE.chao, ARTE.obstaculos, K);
      this.capitao.setScale(1.4);
    } else {
      const agua = this.physics.add.staticGroup();
      for (const [x, y, w, h] of AGUA) agua.add(this.add.zone(x, y, w, h));
      this.physics.add.collider(this.capitao, agua);
    }
    this.cameras.main.setBounds(0, 0, this.mundo.w, this.mundo.h).startFollow(this.capitao, true, .1, .1);
    this.cameras.main.fadeIn(600, 0, 0, 0);

    this.teclas = criarTeclas(this);
    this.hud = criarHud(this);
    this.dialogo = criarDialogo(this);
    this.interacoes = criarInteracoes(this, this.capitao, [{
      x: volta[0], y: volta[1], raio: 100, rotulo: "Voltar para a taverna",
      acao: () => this.irPara("Taverna", { daPorta: true }),
    }]);
    vinheta(this, .92);

    this.dialogo.abrir([{ quem: "Narrador", texto: "O cais está vazio. Só as lanternas e o barulho da água batendo na madeira. Lá na ponta, a névoa é mais grossa." }]);

    // a luta avisa quando o capitão foge: ele recua pelo píer
    this.events.off("resume");
    this.events.on("resume", (_s, dados) => {
      if (dados?.fugiu) {
        this.capitao.setPosition(this.centroPonta[0], this.ponta + 260);
        this.capitao.posAnterior = null;
        this.dialogo.abrir([{ quem: "Narrador", texto: "Você corre pelo píer sem olhar para trás. A água ainda borbulha lá na ponta." }],
          () => { this.lutaAberta = false; });
        this.hud.atualizar(this.registry.get("cap"));
      }
    });
  }

  irPara(cena, dados) {
    this.saindo = true;
    this.cameras.main.fadeOut(500, 0, 0, 0);
    this.cameras.main.once("camerafadeoutcomplete", () => this.scene.start(cena, dados));
  }

  desenharFundo() {
    if (this.arte) {
      this.add.image(0, 0, "fundo-cais").setOrigin(0).setDisplaySize(this.mundo.w, this.mundo.h).setDepth(-10);
      for (const [x, y] of ARTE.lanternas) luz(this, x * ARTE.k, y * ARTE.k, 120, COR.ambar, .22);
      for (let i = 0; i < 6; i++) {
        const n = this.add.ellipse(Phaser.Math.Between(150, 1050), Phaser.Math.Between(300, 760), 380, 110, 0x9fb7b5, .06).setDepth(7500);
        this.tweens.add({ targets: n, x: n.x + Phaser.Math.Between(-120, 120), duration: Phaser.Math.Between(5000, 9000), yoyo: true, repeat: -1, ease: "Sine.inOut" });
      }
      return;
    } else {
      const g = this.add.graphics().setDepth(-10);
      g.fillStyle(0x061214).fillRect(0, 0, W, H);
      g.fillStyle(0x0a1d20);
      for (let i = 0; i < 60; i++) g.fillRect(Phaser.Math.Between(0, W), Phaser.Math.Between(0, DOCA_Y), Phaser.Math.Between(30, 120), 2);
      for (let y = PIER_TOPO; y < H; y += 34) g.fillStyle(y % 68 ? COR.madeira : 0x24180f).fillRect(PIER_X, y, PIER_W, 32);
      for (let y = DOCA_Y; y < H; y += 34) g.fillStyle(y % 68 ? COR.madeira : 0x24180f).fillRect(0, y, W, 32);
      g.fillStyle(0x3a2616).fillRect(W / 2 - 80, H - 40, 160, 40);   // porta da taverna
    }
    // ondinhas que se mexem sobre a água
    for (let i = 0; i < 26; i++) {
      const x = Phaser.Math.Between(20, W - 20), y = Phaser.Math.Between(20, DOCA_Y - 20);
      if (x > PIER_X - 10 && x < PIER_X + PIER_W + 10) continue;
      const o = this.add.rectangle(x, y, Phaser.Math.Between(40, 110), 2, COR.petroleoClaro, .6).setDepth(-5);
      this.tweens.add({ targets: o, x: x + 30, alpha: .15, duration: Phaser.Math.Between(1800, 3200), yoyo: true, repeat: -1, ease: "Sine.inOut" });
    }
    // lanternas ao longo do píer
    for (let y = 400; y < DOCA_Y; y += 260) {
      luz(this, PIER_X - 6, y, 130, COR.ambar, .2);
      luz(this, PIER_X + PIER_W + 6, y + 130, 130, COR.ambar, .2);
    }
    // névoa na ponta
    for (let i = 0; i < 6; i++) {
      const n = this.add.ellipse(Phaser.Math.Between(300, 900), Phaser.Math.Between(60, 300), 380, 110, 0x9fb7b5, .07).setDepth(7500);
      this.tweens.add({ targets: n, x: n.x + Phaser.Math.Between(-120, 120), duration: Phaser.Math.Between(5000, 9000), yoyo: true, repeat: -1, ease: "Sine.inOut" });
    }
  }

  despertarKraken() {
    this.lutaAberta = true;
    this.capitao.setVelocity(0, 0);
    this.cameras.main.shake(700, .012);
    // tentáculos sobem da água em volta da ponta
    const [cx, cy] = this.centroPonta;
    if (!this.tentaculos) {
      this.tentaculos = [[-230, 120], [240, 60], [-170, -60], [200, 220], [0, -130]].map(([dx, dy], i) => {
        const t = this.textures.exists("kraken")
          ? this.add.image(cx + dx, cy + dy, "kraken").setScale(.16).setFlipX(dx > 0)
          : this.add.ellipse(cx + dx, cy + dy, 46, 150, 0x2a3f3a).setStrokeStyle(3, 0x0b1513);
        t.setDepth(cy + dy + 2000).setAlpha(0).setScale(t.scaleX * .4);
        this.tweens.add({ targets: t, alpha: 1, scale: t.scaleX * 2.5, duration: 900, delay: i * 150, ease: "Back.out" });
        this.tweens.add({ targets: t, angle: { from: -6, to: 6 }, duration: 900 + i * 120, yoyo: true, repeat: -1, ease: "Sine.inOut" });
        return t;
      });
    }
    this.time.delayedCall(900, () => {
      this.dialogo.abrir([
        { quem: "Narrador", texto: "As águas borbulham... tentáculos emergem do mar!" },
        { quem: "Narrador", texto: "O KRAKEN DA DIVISÃO INTEIRA aparece. Sua pistola treme na mão." },
      ], () => {
        this.scene.pause();
        this.scene.launch("Luta");
      });
    });
  }

  update() {
    if (this.saindo) return this.capitao.setVelocity(0, 0);
    const bloqueado = this.dialogo.aberto || this.lutaAberta;
    this.capitao.atualizar(this.teclas, bloqueado);
    if (this.area) prenderNaArea(this.capitao, this.area);
    this.interacoes.atualizar(bloqueado);
    const e = Phaser.Input.Keyboard.JustDown(this.teclas.E);
    const espaco = Phaser.Input.Keyboard.JustDown(this.teclas.SPACE);
    if (this.dialogo.aberto && (e || espaco)) this.dialogo.avancar();
    else if (!bloqueado && e) this.interacoes.usar();
    if (!this.lutaAberta && this.capitao.y < this.ponta) this.despertarKraken();
  }
}
