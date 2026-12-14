import Phaser from "phaser";
import { somSino, somAgua } from "../sistemas/Efeitos.js";
import { falasTome, falasVigia, marcarNpc } from "../sistemas/Missoes.js";
import { clima } from "../sistemas/Som.js";
import CenaMundo from "./CenaMundo.js";
import { TILE, T } from "../arte/tiles.js";
import { criarMapa, objeto } from "../sistemas/Mapa.js";
import { criarCapitao, criarNpc, passear } from "../sistemas/Capitao.js";
import { criarInteracoes } from "../sistemas/Interacoes.js";
import { ehNoite } from "../sistemas/DiaNoite.js";
import { FALAS } from "../historia.js";

// ~ água, i píer, I ponta do píer, P pedra do cais, a areia, T telhado, F/J fachada, D porta
const MAPA = [
  "~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~",
  "~~~~~~~~~~~~~~~IIIIIIIIII~~~~~",
  "~~~~~~~~~~~~~~~iiiiiiiiii~~~~~",
  "~~~~~~~~~~~~~~~iiiiiiiiii~~~~~",
  "~~~~~~~~~~~~~~~iiiiiiiiii~~~~~",
  "~~~~~~~~~~~~~~~~~~iiii~~~~~~~~",
  "~~~~~~~~~~~~~~~~~~iiii~~~~~~~~",
  "~~~~~~~~~~~~~~~~~~iiii~~~~~~~~",
  "~~~~~~~~~~~~~~~~~~iiii~~~~~~~~",
  "~~~~~~~~~~~~~~~~~~iiii~~~~~~~~",
  "~~~~~~~~~~~~~~~~~~iiii~~~~~~~~",
  "~~~~~~~~~~~~~~~~~~iiii~~~~~~~~",
  "~~~~~~~~~~~~~~~~~~iiii~~~~~~~~",
  "~~~~~~~~~~~~~~~~~~iiii~~~~~~~~",
  "~~~~~~~~~~~~~~~~~~iiii~~~~~~~~",
  "~~~~~~~~~~~~~~~~~~iiii~~~~~~~~",
  "~~~~~~~~~~~~~~~~~~iiii~~~~~~~~",
  "oooooooooooooooooaiiiiaooooooo",
  "aPPPPPPPPPPPPPPPPPPPPPPPPPPPPa",
  "PPPPPPPPPPPPPPPPPPPPPPPPPPPPPP",
  "PPTTTTTTTTTTTPPPPPPPPPPPPPPPPP",
  "PPTTTTTTTTTTTPPPPPPPPPPPPPPPPP",
  "PPTTTTTTTTTTTPPPPPPPPPPPPPPPPP",
  "PPFJFFJFFFJFFPPPPPPPPPPPPPPPPP",
  "PPFFFFDFFFFFFPPPPPPPPPPPPPPPPP",
  "PPPPPPsPPPPPPPPPPPPPPPPPPPPPPP",
  "aPPPPPPPPPPPPPPPPPPPPPPPPPPPPa",
  "aaaPPPPPPPPPPPPPPPPPPPPPPPPaaa",
  "aaaaaaaaaaaaaaaaaaaaaaaaaaaaaa",
];
const LEGENDA = {
  "~": TILE.AGUA_A, o: TILE.AGUA_BORDA, i: TILE.PIER, I: TILE.PIER_PONTA, P: TILE.PEDRA, a: TILE.AREIA,
  T: TILE.TELHADO, F: TILE.FACHADA, J: TILE.FACHADA_JANELA, D: TILE.PORTA, s: TILE.SOLEIRA,
};
const PORTA = { x: 6.5 * T, y: 25 * T };
const SINO = { x: 20 * T, y: 1.6 * T };

export default class Cais extends CenaMundo {
  constructor() { super("Cais"); }

  create(dados = {}) {
    this.prepararMundo({ interior: false });
    this.lutaAberta = false;
    const { largura, altura, camada, mapa } = criarMapa(this, MAPA, LEGENDA);
    this.mapaTiles = mapa;
    this.animarAgua(camada);

    this.montarCenario();

    const inicio = dados.fugiu ? [20 * T, 9 * T] : [PORTA.x, PORTA.y + 14];
    this.capitao = criarCapitao(this, ...inicio);
    this.capitao.direcao = dados.fugiu ? "baixo" : "baixo";
    this.physics.add.collider(this.capitao, camada);
    this.seguir(this.capitao, largura, altura);

    this.criarGente();
    this.criarAlvos();
    this.events.off("resume");
    this.events.on("resume", (_s, d) => this.voltouDaLuta(d));

    const f = this.registry.get("flags") ?? {};
    if (dados.fugiu) this.dialogo.abrir(FALAS.fugiu);
    else if (!f.cais) { f.cais = true; this.registry.set("flags", f); this.dialogo.abrir(FALAS.caisEntrada); }
    else if (ehNoite(this.registry) && !f.caisNoite) { f.caisNoite = true; this.dialogo.abrir(FALAS.caisNoite); }
  }

  animarAgua(camada) {
    // troca os dois quadros da água para ela "mexer"
    this.time.addEvent({ delay: 700, loop: true, callback: () => {
      camada.forEachTile((t) => {
        if (t.index === TILE.AGUA_A) t.index = TILE.AGUA_B;
        else if (t.index === TILE.AGUA_B) t.index = TILE.AGUA_A;
      });
    } });
  }

  montarCenario() {
    const s = this.solidos;
    const luz = (x, y, r) => this.diaNoite.luz(x, y, r);

    // chaminé com fumaça
    this.add.image(4 * T, 21.4 * T, "obj-chamine").setOrigin(.5, 1).setDepth(21 * T);
    // fumaça: nuvenzinhas macias que sobem, crescem, giram e somem (textura com borda esfumada)
    if (!this.textures.exists("fumaca")) {
      const t = this.textures.createCanvas("fumaca", 64, 64), c = t.getContext();
      for (let i = 0; i < 6; i++) {
        const x = 20 + Math.random() * 24, y = 20 + Math.random() * 24, r = 12 + Math.random() * 10;
        const gr = c.createRadialGradient(x, y, 0, x, y, r);
        gr.addColorStop(0, "rgba(220,220,225,0.35)"); gr.addColorStop(1, "rgba(220,220,225,0)");
        c.fillStyle = gr; c.fillRect(0, 0, 64, 64);
      }
      t.refresh(); t.setFilter(Phaser.Textures.FilterMode.LINEAR);
    }
    const topoChamine = { x: 4 * T, y: 21.4 * T - 24 };
    this.time.addEvent({ delay: 260, loop: true, callback: () => {
      const f = this.add.image(topoChamine.x + Phaser.Math.Between(-2, 2), topoChamine.y, "fumaca")
        .setScale(0.12).setAlpha(0.8).setAngle(Phaser.Math.Between(0, 360)).setDepth(30 * T);
      this.tweens.add({ targets: f, y: f.y - Phaser.Math.Between(40, 60), x: f.x + Phaser.Math.Between(10, 24), scale: Phaser.Math.FloatBetween(.5, .75), angle: f.angle + 90, alpha: 0, duration: 3600, ease: "Sine.out", onComplete: () => f.destroy() });
    } });

    // janelas acesas da taverna e a placa na porta
    for (const x of [3.5, 6.5, 10.5]) luz(x * T, 23.4 * T, 22);
    objeto(this, s, "placa", 9 * T, 25.9 * T, { base: [6, 4] });
    luz(PORTA.x, 24.6 * T, 34);

    // lanternas ao longo do cais e do píer
    for (const [x, y] of [[4, 27.6], [13.5, 27.6], [26, 20.4], [17.6, 18], [22.4, 18], [17.6, 12], [22.4, 12], [17.6, 6], [22.4, 6], [15.6, 4.6], [24.4, 4.6]]) {
      objeto(this, s, "lanterna", x * T, y * T, { base: [4, 3] });
      luz(x * T, y * T - 26, 58);
    }
    // postes de amarração na beira do píer
    for (const y of [9, 15]) { objeto(this, s, "poste", 18.2 * T, y * T, { base: [6, 4] }); objeto(this, s, "poste", 21.8 * T, y * T, { base: [6, 4] }); }

    // caixas, barris, redes e cordas no cais
    objeto(this, s, "caixa", 15 * T, 20 * T); objeto(this, s, "caixa", 16 * T, 20 * T); objeto(this, s, "caixa", 15.5 * T, 19.2 * T, { base: false });
    objeto(this, s, "barril", 25 * T, 22 * T); objeto(this, s, "barril", 26 * T, 22.4 * T); objeto(this, s, "barrilCaveira", 1.2 * T, 27 * T);
    this.add.image(24 * T, 26 * T, "obj-rede").setDepth(-40);
    objeto(this, null, "corda", 20 * T, 19.5 * T, { base: false, depth: -30 });
    objeto(this, null, "corda", 16.4 * T, 3.4 * T, { base: false, depth: -30 });
    objeto(this, s, "caixa", 23.6 * T, 2.8 * T);

    // rua: árvores secas, bancos, postes de luz, poço e armadilhas de lagosta
    objeto(this, s, "arvoreSeca", 1 * T, 26.6 * T, { base: [8, 5] });
    objeto(this, s, "pinheiro", 28.3 * T, 24.5 * T, { base: [8, 5] });
    objeto(this, s, "arvoreSeca", 27.6 * T, 28 * T, { base: [8, 5] });
    objeto(this, s, "banco", 11 * T, 26.9 * T, { base: [22, 5] });
    objeto(this, s, "bancoPedra", 22 * T, 26.9 * T, { base: [22, 5] });
    for (const x of [16, 25]) { objeto(this, s, "posteDuplo", x * T, 25.4 * T, { base: [6, 4] }); luz(x * T, 23.6 * T, 66); }
    objeto(this, s, "poco", 16 * T, 23.2 * T, { base: [24, 8] });
    objeto(this, s, "armadilhas", 23 * T, 19.8 * T, { base: [22, 6] });
    objeto(this, s, "vaso", 5 * T, 25.9 * T, { base: [6, 3] });
    for (const x of [2.6, 12.4]) { this.add.image(x * T, 23.4 * T, "obj-lanternaParede").setOrigin(.5, 1).setDepth(25 * T); luz(x * T, 22.9 * T, 40); }

    // botes balançando na água
    this.botes = [[10, 12], [26, 9], [7, 6]].map(([x, y]) => {
      const b = this.add.image(x * T, y * T, "obj-bote").setDepth(-20);
      this.tweens.add({ targets: b, y: b.y + 2, angle: 3, duration: 1800 + x * 50, yoyo: true, repeat: -1, ease: "Sine.inOut" });
      return b;
    });

    // o sino na ponta do píer
    // o sino já vem com a armação de madeira; balança pela base
    this.sino = this.add.image(SINO.x, SINO.y + 12, "obj-sino").setOrigin(.5, 1).setDepth(SINO.y + 14);
    s.add(this.add.zone(SINO.x, SINO.y + 9, 26, 6));
    luz(SINO.x, SINO.y, 30);

    // bolhas na água perto da ponta (o Kraken está lá embaixo)
    this.time.addEvent({ delay: 380, loop: true, callback: () => {
      const x = SINO.x + Phaser.Math.Between(-110, 110), y = Phaser.Math.Between(4, 70);
      const dentroPier = x > 15 * T && x < 25 * T && y < 5 * T;
      if (dentroPier) return;
      const b = this.add.circle(x, y, 1.5, 0xa9d6e5, .8).setDepth(-15);
      this.tweens.add({ targets: b, scale: 2.5, alpha: 0, duration: 900, onComplete: () => b.destroy() });
    } });
  }

  criarGente() {
    // Tomé pesca na beira do píer, olhando a água
    this.pescador = criarNpc(this, "pescador", 21.6 * T, 10.5 * T, this.solidos);
    this.pescador.play("pescador-parado-lado");
    // o vigia faz a ronda pela rua com a lanterna (a luz anda junto)
    this.vigia = criarNpc(this, "vigia", 4 * T, 27.8 * T, null);
    passear(this, this.vigia, [[4 * T, 27.8 * T], [13.5 * T, 27.8 * T], [19.5 * T, 24.5 * T], [19.5 * T, 21 * T], [25.5 * T, 21 * T], [25.5 * T, 27.8 * T]], { velocidade: 22 });
    const lanterna = this.diaNoite.luz(this.vigia.x, this.vigia.y, 50);
    marcarNpc(this, this.pescador, (f) => !f.tome || f.tome === 2);
    marcarNpc(this, this.vigia, (f) => f.tome === 1);
    this.events.on("update", () => { lanterna.x = this.vigia.x + (this.vigia.flipX ? -5 : 5); lanterna.y = this.vigia.y - 12; });
  }

  criarAlvos() {
    const conversa = (npc, falas) => { npc.olharPara(this.capitao); this.dialogo.abrir(falas); };
    const vigia = this.vigia;
    this.interacoes = criarInteracoes(this, this.capitao, [
      { x: this.pescador.x, y: this.pescador.y, raio: 22, rotulo: "Falar com Tomé", acao: () => conversa(this.pescador, falasTome(this)) },
      { get x() { return vigia.x; }, get y() { return vigia.y; }, raio: 22, rotulo: "Falar com o vigia", acao: () => conversa(vigia, falasVigia(this)) },
      { x: PORTA.x, y: PORTA.y + 6, raio: 20, rotulo: "Entrar na Âncora Torta", acao: () => this.irPara("Taverna", {}) },
      { x: SINO.x, y: SINO.y + 14, raio: 22, rotulo: "Tocar o sino", altura: 30, acao: () => this.perguntarSino() },
      { x: 9 * T, y: 26.2 * T, raio: 14, rotulo: "Ler a placa", acao: () => this.dialogo.abrir(FALAS.placa) },
      { x: 18 * T, y: 13 * T, raio: 24, rotulo: "Olhar o bote", acao: () => this.dialogo.abrir(FALAS.bote) },
    ]);
  }

  perguntarSino() {
    this.dialogo.abrir([...FALAS.sinoAntes, {
      ...FALAS.sinoPergunta,
      escolhas: [
        { texto: "Tocar", acao: () => { this.time.delayedCall(10, () => this.despertarKraken()); return []; } },
        { texto: "Ainda não", acao: () => [] },
      ],
    }]);
  }

  despertarKraken() {
    if (this.lutaAberta) return;
    this.lutaAberta = true;
    this.capitao.setVelocity(0, 0);
    this.tweens.add({ targets: this.sino, angle: { from: -4, to: 4 }, duration: 160, yoyo: true, repeat: 5 });
    // DONG. DONG. DONG.
    [0, 700, 1400].forEach((ms) => this.time.delayedCall(ms, somSino));
    this.dialogo.abrir(FALAS.sinoToca, () => {
      this.cameras.main.shake(1400, .006);
      if (!this.tentaculos) {
        this.tentaculos = [[-5.5, 1], [5.5, 0], [-6.5, 4], [6.2, 4.5], [-2, -1.6], [2.5, -1.4]].map(([dx, dy], i) => {
          const t = this.add.sprite(SINO.x + dx * T, (2 + dy) * T + 44, "tentaculo").setOrigin(.5, 1).setDepth(-10 + i).setScale(.5, 0);
          t.play({ key: "tentaculo", startFrame: i % 3 });
          if (dx > 0) t.setFlipX(true);
          this.tweens.add({ targets: t, scaleY: .5, duration: 700, delay: i * 140, ease: "Back.out" });
          return t;
        });
      }
      this.time.delayedCall(1600, () => this.dialogo.abrir(FALAS.krakenSobe, () => {
        this.cameras.main.flash(300, 120, 60, 140);
        this.scene.pause();
        this.scene.launch("Luta", { inimigo: "kraken" });
      }));
    });
  }

  get bloqueado() { return super.bloqueado || this.lutaAberta; }

  voltouDaLuta(d) {
    clima(this, "cais");
    if (d?.venceuTentaculo) {
      this.hud.atualizar();
      this.tentaculos?.forEach((t) => t.destroy());
      this.tentaculos = null;
      this.dialogo.abrir(FALAS.tentaculoVenceu, () => { this.lutaAberta = false; });
      return;
    }
    if (!d?.fugiu) return;
    this.capitao.setPosition(20 * T, 10 * T);
    this.capitao.direcao = "baixo";
    this.hud.atualizar();
    this.tentaculos?.forEach((t) => this.tweens.add({ targets: t, scaleY: 0, duration: 900, onComplete: () => t.destroy() }));
    this.tentaculos = null;
    this.dialogo.abrir(FALAS.fugiu, () => { this.lutaAberta = false; });
  }

  // a luta menor: na primeira vez que passa do meio do píer, um tentáculo bloqueia o caminho
  vigiarEmboscada() {
    const f = this.registry.get("flags") ?? {};
    if (f.tentaculo || this.lutaAberta || this.bloqueado) return;
    const { x, y } = this.capitao;
    if (y > 8.5 * T || y < 5 * T || x < 17 * T || x > 23 * T) return;
    this.lutaAberta = true;
    this.capitao.setVelocity(0, 0);
    this.capitao.direcao = "cima";
    this.cameras.main.shake(600, .004);
    const t = this.add.sprite(x + 2.6 * T, y - 1.5 * T, "tentaculo").setOrigin(.5, 1).setDepth(y + 20).setScale(.5, 0).setFlipX(true);
    t.play("tentaculo");
    this.tweens.add({ targets: t, scaleY: .5, duration: 700, ease: "Back.out" });
    somAgua();
    this.tentaculos = [t];
    this.dialogo.abrir(FALAS.emboscada, () => {
      this.cameras.main.flash(250, 120, 60, 140);
      this.scene.pause();
      this.scene.launch("Luta", { inimigo: "tentaculo" });
    });
  }

  update(_t, dt) {
    this.atualizarMundo(dt);
    this.vigiarEmboscada();
  }
}
