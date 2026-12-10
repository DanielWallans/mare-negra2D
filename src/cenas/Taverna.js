import Phaser from "phaser";
import { COR } from "../estilo.js";
import { beberRum } from "../regras.js";
import { criarCapitao, criarTeclas } from "../sistemas/Capitao.js";
import { criarHud } from "../sistemas/Hud.js";
import { criarDialogo } from "../sistemas/Dialogo.js";
import { criarInteracoes } from "../sistemas/Interacoes.js";
import { criarArea, prenderNaArea } from "../sistemas/Area.js";
import { vinheta, luz } from "../sistemas/Clima.js";

// ---- Com a arte pintada (fundo-taverna.webp, 1248x832) ----
const IMG_W = 1248, IMG_H = 832;
const K = 1600 / IMG_W;                       // imagem -> mundo
const p = (x, y) => [x * K, y * K];
// chão andável (pés do capitão), em coordenadas da imagem
const CHAO = [[140, 365], [330, 350], [720, 335], [1000, 350], [1020, 540], [830, 610], [790, 705], [630, 705], [600, 640], [300, 640], [160, 560]];
// obstáculos: [x, y, raio] (mesas com cadeiras, baú, poltrona, banco)
const OBSTACULOS = [[230, 420, 95], [512, 500, 110], [855, 385, 105], [372, 700, 80], [1060, 505, 70], [200, 300, 60]];

// ---- Sem a arte: formas desenhadas por código ----
const W0 = 1600, H0 = 1000;
const SOLIDOS = [
  [W0 / 2, 40, W0, 80], [40, H0 / 2, 80, H0], [W0 - 40, H0 / 2, 80, H0],
  [360, H0 - 30, 720, 60], [W0 - 360, H0 - 30, 720, 60],
  [560, 230, 760, 70], [400, 560, 150, 90], [820, 680, 150, 90], [1230, 500, 150, 90], [1010, 200, 70, 70],
];

export default class Taverna extends Phaser.Scene {
  constructor() { super("Taverna"); }

  create(dados) {
    this.arte = this.textures.exists("fundo-taverna");
    const W = this.arte ? IMG_W * K : W0, H = this.arte ? IMG_H * K : H0;
    this.pos = this.arte ? {
      inicio: p(700, 650), porta: p(705, 690), taverneiro: p(520, 350), rum: p(720, 335), quadro: p(965, 360), atras: p(520, 205),
    } : {
      inicio: [W0 / 2, H0 - 160], porta: [W0 / 2, H0 - 70], taverneiro: [560, 290], rum: [1010, 260], quadro: [1360, 130], atras: [560, 175],
    };

    this.physics.world.setBounds(0, 0, W, H);
    this.desenharFundo(W, H);

    this.capitao = criarCapitao(this, ...this.pos.inicio);
    if (this.arte) {
      this.area = criarArea(CHAO, OBSTACULOS, K);
      this.capitao.setScale(1.5);
    } else {
      const solidos = this.physics.add.staticGroup();
      for (const [x, y, w, h] of SOLIDOS) solidos.add(this.add.zone(x, y, w, h));
      this.physics.add.collider(this.capitao, solidos);
    }

    // o taverneiro atrás do balcão (por enquanto uma figura de código, tingida)
    this.add.image(...this.pos.atras, "capitao").setOrigin(.5, .9).setTint(0x8a7a6a).setScale(1.2).setDepth(this.pos.atras[1]);

    this.cameras.main.setBounds(0, 0, W, H).startFollow(this.capitao, true, .1, .1);
    this.cameras.main.fadeIn(600, 0, 0, 0);

    this.teclas = criarTeclas(this);
    this.hud = criarHud(this);
    this.dialogo = criarDialogo(this);
    this.interacoes = criarInteracoes(this, this.capitao, this.alvos());
    vinheta(this);

    if (dados?.derrota) {
      this.dialogo.abrir([{ quem: "Narrador", texto: "Você acorda no chão da taverna, encharcado. Alguém te arrastou do cais. O Kraken nunca esquece." }]);
    } else if (!dados?.daPorta) {
      this.dialogo.abrir([
        { quem: "Narrador", texto: "A porta da taverna range. O cheiro de rum e pólvora toma o ar." },
        { quem: "Narrador", texto: "Piratas cochicham nos cantos. Alguém olha para você... e desvia o olhar." },
      ]);
    }
  }

  alvos() {
    const cap = () => this.registry.get("cap");
    const [tx, ty] = this.pos.taverneiro, [rx, ry] = this.pos.rum, [qx, qy] = this.pos.quadro, [px, py] = this.pos.porta;
    return [
      {
        x: tx, y: ty, raio: 110, rotulo: "Falar com o taverneiro",
        acao: () => this.dialogo.abrir([
          { quem: "Taverneiro", retrato: "retrato-taverneiro", texto: `Nunca te vi por aqui, ${cap().nome}. Bebe teu rum e some daqui.` },
          { quem: "Taverneiro", retrato: "retrato-taverneiro", texto: "Ou vai ser mais um idiota que lê o quadro e desce até o cais? As águas lá borbulham desde ontem." },
        ]),
      },
      {
        x: rx, y: ry, raio: 100, rotulo: "Pedir um rum (5 de ouro)",
        acao: () => {
          const { cap: novo, msg } = beberRum(cap());
          this.registry.set("cap", novo);
          this.hud.atualizar(novo);
          this.dialogo.abrir([{ quem: "Taverneiro", retrato: "retrato-taverneiro", texto: msg }]);
        },
      },
      {
        x: qx, y: qy, raio: 110, rotulo: "Ler o quadro de missões",
        acao: () => this.dialogo.abrir([
          { quem: "Quadro de missões", texto: "PROCURA-SE: alguém com coragem ou rum suficiente. Um KRAKEN ronda o cais. Recompensa: 100 de ouro." },
          { quem: "Narrador", texto: "Embaixo, alguém rabiscou: 7 dividido por 2 é 3. Ninguém sabe o que isso quer dizer." },
        ]),
      },
      {
        x: px, y: py, raio: 100, rotulo: "Sair para o cais",
        acao: () => {
          this.saindo = true;
          this.cameras.main.fadeOut(500, 0, 0, 0);
          this.cameras.main.once("camerafadeoutcomplete", () => this.scene.start("Cais"));
        },
      },
    ];
  }

  desenharFundo(W, H) {
    if (this.arte) {
      this.add.image(0, 0, "fundo-taverna").setOrigin(0).setDisplaySize(W, H).setDepth(-10);
      for (const [x, y] of [[230, 400], [512, 475], [855, 352]]) luz(this, ...p(x, y), 150);
      luz(this, ...p(622, 70), 180, COR.ambar, .16);
      luz(this, ...p(1055, 235), 160, COR.ambar, .16);
      return;
    }
    const g = this.add.graphics().setDepth(-10);
    for (let y = 0; y < H; y += 40) {
      g.fillStyle(y % 80 ? COR.madeira : 0x24180f).fillRect(0, y, W, 40);
      g.lineStyle(1, 0x120c07, .8).lineBetween(0, y, W, y);
    }
    g.fillStyle(0x0d0a07);
    for (const [x, y, w, h] of SOLIDOS.slice(0, 5)) g.fillRect(x - w / 2, y - h / 2, w, h);
    g.fillStyle(0x3a2616).fillRect(W / 2 - 80, H - 60, 160, 60);
    g.fillStyle(COR.madeiraClara);
    for (const [x, y, w, h] of SOLIDOS.slice(5, 9)) g.fillRoundedRect(x - w / 2, y - h / 2, w, h, 8);
    g.fillStyle(0x5a3a1e).fillCircle(1010, 200, 34);
    g.fillStyle(0xcdb98e).fillRect(1310, 60, 100, 60);
    luz(this, 400, 545, 150); luz(this, 820, 665, 150); luz(this, 1230, 485, 150);
    luz(this, 560, 210, 220, COR.ambar, .18);
  }

  update() {
    if (this.saindo) return this.capitao.setVelocity(0, 0);
    const bloqueado = this.dialogo.aberto;
    this.capitao.atualizar(this.teclas, bloqueado);
    if (this.area) prenderNaArea(this.capitao, this.area);
    this.interacoes.atualizar(bloqueado);
    const e = Phaser.Input.Keyboard.JustDown(this.teclas.E);
    const espaco = Phaser.Input.Keyboard.JustDown(this.teclas.SPACE);
    if (bloqueado && (e || espaco)) this.dialogo.avancar();
    else if (!bloqueado && e) this.interacoes.usar();
  }
}
