import Phaser from "phaser";
import { COR } from "../estilo.js";
import { beberRum } from "../regras.js";
import { criarCapitao, criarTeclas } from "../sistemas/Capitao.js";
import { criarHud } from "../sistemas/Hud.js";
import { criarDialogo } from "../sistemas/Dialogo.js";
import { criarInteracoes } from "../sistemas/Interacoes.js";
import { vinheta, luz } from "../sistemas/Clima.js";

const W = 1600, H = 1000;

// Tudo que bloqueia a passagem: [x, y, largura, altura] (centro).
const SOLIDOS = [
  [W / 2, 40, W, 80],          // parede de cima
  [40, H / 2, 80, H],          // parede esquerda
  [W - 40, H / 2, 80, H],      // parede direita
  [360, H - 30, 720, 60],      // parede de baixo, esquerda da porta
  [W - 360, H - 30, 720, 60],  // parede de baixo, direita da porta
  [560, 230, 760, 70],         // balcão
  [400, 560, 150, 90],         // mesa 1
  [820, 680, 150, 90],         // mesa 2
  [1230, 500, 150, 90],        // mesa 3
  [1010, 200, 70, 70],         // barril de rum
];

export default class Taverna extends Phaser.Scene {
  constructor() { super("Taverna"); }

  create(dados) {
    this.physics.world.setBounds(80, 80, W - 160, H - 80);
    this.desenharFundo();

    const solidos = this.physics.add.staticGroup();
    for (const [x, y, w, h] of SOLIDOS) solidos.add(this.add.zone(x, y, w, h));

    const inicio = dados?.daPorta ? [W / 2, H - 120] : [W / 2, H - 160];
    this.capitao = criarCapitao(this, ...inicio);
    this.physics.add.collider(this.capitao, solidos);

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
    return [
      {
        x: 560, y: 290, raio: 90, rotulo: "Falar com o taverneiro",
        acao: () => this.dialogo.abrir([
          { quem: "Taverneiro", retrato: "retrato-taverneiro", texto: `Nunca te vi por aqui, ${cap().nome}. Bebe teu rum e some daqui.` },
          { quem: "Taverneiro", retrato: "retrato-taverneiro", texto: "Ou vai ser mais um idiota que lê o quadro e desce até o cais? As águas lá borbulham desde ontem." },
        ]),
      },
      {
        x: 1010, y: 260, raio: 80, rotulo: "Pedir um rum (5 de ouro)",
        acao: () => {
          const { cap: novo, msg } = beberRum(cap());
          this.registry.set("cap", novo);
          this.hud.atualizar(novo);
          this.dialogo.abrir([{ quem: "Taverneiro", retrato: "retrato-taverneiro", texto: msg }]);
        },
      },
      {
        x: 1360, y: 130, raio: 90, rotulo: "Ler o quadro de missões",
        acao: () => this.dialogo.abrir([
          { quem: "Quadro de missões", texto: "PROCURA-SE: alguém com coragem ou rum suficiente. Um KRAKEN ronda o cais. Recompensa: 100 de ouro." },
          { quem: "Narrador", texto: "Embaixo, alguém rabiscou: 7 dividido por 2 é 3. Ninguém sabe o que isso quer dizer." },
        ]),
      },
      {
        x: W / 2, y: H - 70, raio: 80, rotulo: "Sair para o cais",
        acao: () => {
          this.saindo = true;
          this.cameras.main.fadeOut(500, 0, 0, 0);
          this.cameras.main.once("camerafadeoutcomplete", () => this.scene.start("Cais"));
        },
      },
    ];
  }

  desenharFundo() {
    if (this.textures.exists("fundo-taverna")) {
      this.add.image(0, 0, "fundo-taverna").setOrigin(0).setDisplaySize(W, H).setDepth(-10);
    } else {
      const g = this.add.graphics().setDepth(-10);
      // chão de tábuas
      for (let y = 0; y < H; y += 40) {
        g.fillStyle(y % 80 ? COR.madeira : 0x24180f).fillRect(0, y, W, 40);
        g.lineStyle(1, 0x120c07, .8).lineBetween(0, y, W, y);
      }
      g.fillStyle(0x0d0a07);
      for (const [x, y, w, h] of SOLIDOS.slice(0, 5)) g.fillRect(x - w / 2, y - h / 2, w, h);
      // porta
      g.fillStyle(0x3a2616).fillRect(W / 2 - 80, H - 60, 160, 60);
      // balcão, mesas, barril
      g.fillStyle(COR.madeiraClara);
      for (const [x, y, w, h] of SOLIDOS.slice(5, 9)) g.fillRoundedRect(x - w / 2, y - h / 2, w, h, 8);
      g.fillStyle(0x5a3a1e).fillCircle(1010, 200, 34);
      g.lineStyle(3, 0x2a1a0c).strokeCircle(1010, 200, 34);
      // quadro de missões
      g.fillStyle(0xcdb98e).fillRect(1310, 60, 100, 60);
      // taverneiro atrás do balcão
      g.fillStyle(0x000000, .4).fillEllipse(560, 196, 40, 12);
      g.fillStyle(0x3b2b1f).fillCircle(560, 170, 20);
    }
    // velas nas mesas e lanterna do balcão
    luz(this, 400, 545, 150);
    luz(this, 820, 665, 150);
    luz(this, 1230, 485, 150);
    luz(this, 560, 210, 220, COR.ambar, .18);
  }

  update() {
    if (this.saindo) return this.capitao.setVelocity(0, 0);
    const bloqueado = this.dialogo.aberto;
    this.capitao.atualizar(this.teclas, bloqueado);
    this.interacoes.atualizar(bloqueado);
    const e = Phaser.Input.Keyboard.JustDown(this.teclas.E);
    const espaco = Phaser.Input.Keyboard.JustDown(this.teclas.SPACE);
    if (bloqueado && (e || espaco)) this.dialogo.avancar();
    else if (!bloqueado && e) this.interacoes.usar();
  }
}
