import CenaMundo from "./CenaMundo.js";
import { TILE, T } from "../arte/tiles.js";
import { criarMapa, objeto } from "../sistemas/Mapa.js";
import { criarCapitao, criarNpc } from "../sistemas/Capitao.js";
import { criarInteracoes } from "../sistemas/Interacoes.js";
import { beberRum } from "../regras.js";
import { FALAS } from "../historia.js";

const MAPA = [
  "######################",
  "#wwjwwwpppwwwjwwwwwjw#",
  "#wwwwwwpppwwwwwwwwwww#",
  "#....................#",
  "#bbbbbbbbb...........#",
  "#fffffffff...........#",
  "#....................#",
  "#....................#",
  "#....................#",
  "#....................#",
  "#....................#",
  "#....................#",
  "#....................#",
  "#....................#",
  "##########dd##########",
];
const LEGENDA = {
  "#": TILE.TOPO, w: TILE.PAREDE, j: TILE.PAREDE_JANELA, p: TILE.PAREDE_PRATELEIRA,
  ".": [TILE.CHAO_A, TILE.CHAO_A, TILE.CHAO_B, TILE.CHAO_C], b: TILE.BALCAO_TOPO, f: TILE.BALCAO_FRENTE, d: TILE.SOLEIRA,
};

export default class Taverna extends CenaMundo {
  constructor() { super("Taverna"); }

  create(dados = {}) {
    this.prepararMundo({ interior: true });
    const { largura, altura, camada } = criarMapa(this, MAPA, LEGENDA);
    this.altura = altura;

    this.montarCenario();

    const inicio = dados.derrota ? [16 * T, 12 * T] : [11 * T, 14 * T - 2];
    this.capitao = criarCapitao(this, ...inicio);
    this.capitao.direcao = "cima";
    this.physics.add.collider(this.capitao, camada);
    this.seguir(this.capitao, largura, altura + 8);
    this.physics.world.setBounds(0, 0, largura, altura + 8);

    this.criarNpcs();
    this.criarAlvos();

    const flags = this.flags;
    if (dados.derrota) this.dialogo.abrir(FALAS.derrota);
    else if (!flags.entrou) { flags.entrou = true; this.dialogo.abrir(FALAS.entrada); }
  }

  get flags() {
    if (!this.registry.get("flags")) this.registry.set("flags", {});
    return this.registry.get("flags");
  }

  montarCenario() {
    const s = this.solidos;
    const luz = (x, y, r) => this.diaNoite.luz(x, y, r);

    // tapete na frente da porta
    this.add.image(11 * T, 11.5 * T, "obj-tapete").setDepth(-50);

    // lareira na parede da direita
    objeto(this, s, "lareira", 17.5 * T, 4 * T, { base: [32, 10] });
    this.add.sprite(17.5 * T, 4 * T - 4, "fogo").setOrigin(.5, 1).play("fogo").setDepth(4 * T + 1);
    luz(17.5 * T, 3.4 * T, 70);

    // quadro de recompensa na parede
    this.add.image(13.5 * T, 2.2 * T, "obj-quadro").setDepth(-40);

    // garrafas e canecas no balcão
    const balcao = 4 * T + 8;
    [[2.5, "garrafa"], [4, "caneca"], [6.2, "garrafa"], [7.5, "caneca"], [8.6, "vela"]].forEach(([x, o]) =>
      this.add.image(x * T, balcao, "obj-" + o).setOrigin(.5, 1).setDepth(5 * T + 2));
    this.add.sprite(8.6 * T, balcao - 9, "chama").setOrigin(.5, 1).play("chama").setDepth(5 * T + 3);
    luz(8.6 * T, balcao - 8, 46);

    // mesas com cadeiras, vela e canecas
    const mesa = (x, y) => {
      objeto(this, s, "cadeira", x - 18, y - 2, { base: [8, 5] });
      objeto(this, s, "cadeira", x + 18, y - 2, { base: [8, 5], flip: true });
      objeto(this, s, "mesa", x, y + 4, { base: [26, 8], ergue: 2 });
      objeto(this, null, "cadeira", x, y + 16, { base: false });
      this.add.image(x - 2, y - 8, "obj-vela").setOrigin(.5, 1).setDepth(y + 5);
      this.add.sprite(x - 2, y - 17, "chama").setOrigin(.5, 1).play("chama").setDepth(y + 6);
      this.add.image(x + 7, y - 7, "obj-caneca").setOrigin(.5, 1).setDepth(y + 5);
      luz(x - 2, y - 14, 52);
    };
    mesa(6 * T, 9 * T);
    mesa(13 * T, 8 * T);
    mesa(15 * T, 11.5 * T);

    // barris e caixas pelos cantos
    objeto(this, s, "barril", 1.6 * T, 7 * T);
    objeto(this, s, "barril", 1.6 * T, 8.2 * T);
    objeto(this, s, "barrilCaveira", 2.6 * T, 13.8 * T);
    objeto(this, s, "caixa", 1.6 * T, 13.8 * T);
    objeto(this, s, "barril", 20.4 * T, 13.8 * T);
    objeto(this, s, "caixa", 19.4 * T, 13.8 * T);
    objeto(this, s, "estante", 20 * T, 7.5 * T, { base: [18, 8] });

    // janelas: um pouco de luar entrando
    luz(3.5 * T, 1.4 * T, 30); luz(13.5 * T, 1.4 * T, 30); luz(19.5 * T, 1.4 * T, 30);
  }

  criarNpcs() {
    this.taverneiro = criarNpc(this, "taverneiro", 5 * T, 3 * T + 15, null);
    this.tweens.add({ targets: this.taverneiro, x: 7 * T, duration: 3000, yoyo: true, repeat: -1, hold: 2000, repeatDelay: 2500, ease: "Sine.inOut" });
    this.anne = criarNpc(this, "anne", 13 * T + 20, 8 * T - 1, this.solidos);
    this.anne.play("anne-parado-lado"); this.anne.setFlipX(true);
    this.barbacinza = criarNpc(this, "barbacinza", 16 * T, 5.6 * T, this.solidos);
  }

  criarAlvos() {
    const f = this.flags;
    const conversa = (npc, falas) => { npc.olharPara(this.capitao); this.dialogo.abrir(falas); };
    this.interacoes = criarInteracoes(this, this.capitao, [
      { x: 6 * T, y: 6 * T, raio: 26, rotulo: "Falar com Bartolomeu", altura: 30, acao: () => this.falarTaverneiro() },
      { x: this.anne.x, y: this.anne.y, raio: 22, rotulo: "Falar com Anne", acao: () => {
        conversa(this.anne, f.anne ? FALAS.anneDepois : FALAS.anne); f.anne = true;
      } },
      { x: this.barbacinza.x, y: this.barbacinza.y, raio: 22, rotulo: "Falar com Barbacinza", acao: () => {
        conversa(this.barbacinza, f.barba ? FALAS.barbacinzaDepois : FALAS.barbacinza); f.barba = true;
      } },
      { x: 13.5 * T, y: 3.4 * T, raio: 20, rotulo: "Ler o quadro", altura: 34, acao: () => { f.quadro = true; this.dialogo.abrir(FALAS.quadro); } },
      { x: 17.5 * T, y: 4.6 * T, raio: 18, rotulo: "Esquentar no fogo", acao: () => this.dialogo.abrir(FALAS.lareira) },
      { x: 2.6 * T, y: 13 * T, raio: 18, rotulo: "Olhar o barril", acao: () => this.dialogo.abrir(FALAS.barril) },
      { x: 20 * T, y: 8.2 * T, raio: 20, rotulo: "Olhar a estante", acao: () => this.dialogo.abrir(FALAS.estante) },
    ]);
  }

  falarTaverneiro() {
    const f = this.flags;
    this.tweens.killTweensOf(this.taverneiro);
    this.taverneiro.olharPara(this.capitao);
    const cap = this.registry.get("cap");
    const menu = () => ({
      ...FALAS_MENU,
      escolhas: [
        { texto: "Um rum (5 de ouro)", acao: () => {
          const r = beberRum(this.registry.get("cap"));
          this.registry.set("cap", r.cap);
          this.hud.atualizar(r.cap);
          return [{ quem: "Bartolomeu", retrato: "retrato-taverneiro", texto: r.msg }, menu()];
        } },
        { texto: "Que história é essa do Kraken?", acao: () => { f.boato = true; return [...FALAS.taverneiroBoato, menu()]; } },
        { texto: "Até mais", acao: () => FALAS.taverneiroTchau },
      ],
    });
    const FALAS_MENU = FALAS.taverneiroMenu;
    const inicio = f.taverneiro ? [] : FALAS.taverneiroPrimeira(cap.nome);
    f.taverneiro = true;
    this.dialogo.abrir([...inicio, menu()], () => this.taverneiro.play("taverneiro-parado-baixo"));
  }

  update(_t, dt) {
    this.atualizarMundo(dt);
    // saiu pela porta de baixo: vai para o cais
    if (!this.saindo && this.capitao.y > this.altura + 2) this.irPara("Cais", { daPorta: true });
  }
}
