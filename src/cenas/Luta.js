import Phaser from "phaser";
import { somDado, somAcerto, somErro, somDano, somAgua, somDefesa, somBeber, somFuga, somVitoria, somDerrota, somMoedas } from "../sistemas/Efeitos.js";
import { clima } from "../sistemas/Som.js";
import { tela, cameraDeTela } from "../tela.js";
import { HEX, FONTE, painel } from "../estilo.js";
import { gerarArte } from "../arte/index.js";
import { criarDado } from "../sistemas/Dado3D.js";
import { INIMIGOS, VIDA_MAX, bonusAtaque, ataqueJogador, ataqueInimigo, beberRum, tentarFuga } from "../regras.js";
import { FALAS } from "../historia.js";
import { salvar } from "../sistemas/Save.js";

const DADO_X = 300, DADO_Y = 230;
const OPCOES = ["Atacar", "Defender", "Beber rum", "Fugir"];

// Tempos dos dados (em milissegundos). Aumente para deixar a luta mais calma.
const TEMPO = {
  rolarD20: 1800,   // o D20 girando
  lerD20: 1900,     // o resultado do D20 parado na tela
  rolarDano: 1400,  // o dado de dano girando
  lerDano: 1500,    // o resultado do dano parado na tela
  lerJogada: 1400,  // a frase do seu golpe, antes do inimigo atacar
  lerInimigo: 1200, // a frase do ataque do inimigo, antes da sua vez
};

// Luta por turnos, como numa mesa de RPG: cada ação rola um dado na tela.
// Serve para o Kraken (padrão) e para a luta menor: scene.launch("Luta", { inimigo: "tentaculo" }).
export default class Luta extends Phaser.Scene {
  constructor() { super("Luta"); }

  create(dados = {}) {
    gerarArte(this);
    this.tipo = dados.inimigo === "tentaculo" ? "tentaculo" : "kraken";
    this.inimigo = INIMIGOS[this.tipo];
    this.textos = FALAS.luta[this.tipo];
    clima(this, "luta");
    const { W, H } = tela();
    cameraDeTela(this.cameras.main);
    this.W = W; this.H = H;
    this.krakenVida = this.inimigo.vida;
    this.ocupado = true;
    this.escolha = 0;

    this.desenharFundo();

    // o inimigo: o Kraken inteiro, ou um tentáculo só, saindo da água
    if (this.tipo === "kraken") {
      this.kraken = this.add.image(W / 2 + 60, 210, "kraken").setScale(1).setDepth(10);
      this.escalaInimigo = 1;
      this.tweens.add({ targets: this.kraken, y: 222, duration: 1600, yoyo: true, repeat: -1, ease: "Sine.inOut" });
    } else {
      this.escalaInimigo = 2.6;
      this.kraken = this.add.sprite(W / 2 + 80, H - 150, "tentaculo").setOrigin(.5, 1).setScale(this.escalaInimigo, 0).setDepth(10).play("tentaculo");
      this.tweens.add({ targets: this.kraken, scaleY: this.escalaInimigo, duration: 700, ease: "Back.out" });
      somAgua();
      this.tweens.add({ targets: this.kraken, angle: { from: -3, to: 3 }, duration: 1400, yoyo: true, repeat: -1, ease: "Sine.inOut" });
      // espuma na base do tentáculo
      this.espuma = this.add.ellipse(W / 2 + 80, H - 152, 150, 22, 0xa9d6e5, .35).setDepth(11);
      this.tweens.add({ targets: this.espuma, scaleX: 1.15, alpha: .2, duration: 600, yoyo: true, repeat: -1 });
    }
    // capitão de costas, na proa
    this.capitao = this.add.sprite(150, H - 176, "capitao", 3).setScale(2.75).setOrigin(.5, 1).setDepth(20);

    // barras de vida
    painel(this, W / 2 - 150, 16, 420, 56, 50);
    this.add.text(W / 2 - 132, 26, this.inimigo.nome, { fontFamily: FONTE, fontSize: "18px", color: HEX.ambar }).setDepth(51);
    this.barraK = this.add.graphics().setDepth(51);
    this.txtK = this.add.text(W / 2 + 252, 26, "", { fontFamily: FONTE, fontSize: "16px", color: HEX.papel }).setOrigin(1, 0).setDepth(51);

    painel(this, 20, H - 178, 300, 60, 50);
    this.txtNome = this.add.text(38, H - 168, this.cap.nome, { fontFamily: FONTE, fontSize: "18px", color: HEX.ambar }).setDepth(51);
    this.barraC = this.add.graphics().setDepth(51);
    this.txtC = this.add.text(302, H - 168, "", { fontFamily: FONTE, fontSize: "16px", color: HEX.papel }).setOrigin(1, 0).setDepth(51);

    // narração
    painel(this, 20, H - 108, 600, 92, 50);
    this.log = this.add.text(40, H - 94, "", { fontFamily: FONTE, fontSize: "18px", color: HEX.papel, wordWrap: { width: 560 }, lineSpacing: 5 }).setDepth(51);

    // menu de ações
    painel(this, W - 300, H - 200, 280, 184, 50);
    this.botoes = OPCOES.map((rotulo, i) => {
      const t = this.add.text(W - 276, H - 182 + i * 40, "", { fontFamily: FONTE, fontSize: "21px", color: HEX.papel }).setDepth(51)
        .setInteractive({ useHandCursor: true });
      t.rotulo = `${i + 1}  ${rotulo}`;
      t.on("pointerover", () => { this.escolha = i; this.pintarMenu(); });
      t.on("pointerdown", () => { this.escolha = i; this.agir(i); });
      return t;
    });
    this.pintarMenu();

    // dados 3D
    this.d20 = criarDado(this, DADO_X, DADO_Y, { tipo: 20, raio: 50, depth: 60 });
    this.dDano = null;
    this.d20.visivel = false;
    this.fundoDado = this.add.circle(DADO_X, DADO_Y + 4, 78, 0x0b0f14, .55).setDepth(55).setVisible(false);
    this.rotuloDado = this.add.text(DADO_X, DADO_Y + 82, "", { fontFamily: FONTE, fontSize: "20px", color: HEX.ambar, stroke: "#1c120c", strokeThickness: 5 }).setOrigin(.5).setDepth(62);

    const k = this.input.keyboard;
    k.on("keydown", (e) => {
      if (["1", "2", "3", "4"].includes(e.key)) this.agir(Number(e.key) - 1);
      if (["w", "W", "ArrowUp"].includes(e.key)) { this.escolha = (this.escolha + 3) % 4; this.pintarMenu(); }
      if (["s", "S", "ArrowDown"].includes(e.key)) { this.escolha = (this.escolha + 1) % 4; this.pintarMenu(); }
      if (["e", "E", "Enter", " "].includes(e.key)) this.agir(this.escolha);
    });

    this.atualizarBarras();
    this.cameras.main.fadeIn(400, 0, 0, 0);
    this.narrar(this.textos.inicio);
    this.time.delayedCall(500, () => { this.ocupado = false; this.pintarMenu(); });
  }

  get cap() { return this.registry.get("cap"); }
  // em testes dá para trocar o acaso dos dados (window.acasoDeTeste)
  get rng() { return (import.meta.env.DEV && window.acasoDeTeste) || Math.random; }

  desenharFundo() {
    const { W, H } = this;
    const g = this.add.graphics().setDepth(0);
    // céu noturno em faixas (pixel)
    const ceu = [0x0b1020, 0x10172c, 0x161f3a, 0x1c2848, 0x223058];
    ceu.forEach((c, i) => g.fillStyle(c).fillRect(0, i * 36, W, 36));
    for (let i = 0; i < 60; i++) g.fillStyle(0xefe6d2, Math.random() * .7 + .2).fillRect(Math.random() * W, Math.random() * 170, 2, 2);
    // lua
    g.fillStyle(0xefe6d2).fillCircle(150, 70, 30);
    g.fillStyle(0x0b1020).fillCircle(162, 62, 26);
    // mar em faixas com ondas
    const mar = [0x0f2f42, 0x123a52, 0x16435c, 0x1a4d68];
    mar.forEach((c, i) => g.fillStyle(c).fillRect(0, 180 + i * 90, W, 90));
    this.ondas = this.add.graphics().setDepth(1);
    this.tempo = 0;
    // casco do navio na frente (onde o capitão está)
    const p = this.add.graphics().setDepth(15);
    p.fillStyle(0x1c120c).fillRect(0, H - 236, 330, 236);
    p.fillStyle(0x4a2c19).fillRect(0, H - 230, 322, 230);
    for (let y = H - 230; y < H; y += 12) p.fillStyle(0x5e3a22).fillRect(0, y, 322, 6);
    p.fillStyle(0x8d5c37).fillRect(0, H - 230, 322, 4);
    p.fillStyle(0x2e1b10).fillRect(300, H - 262, 10, 34); p.fillStyle(0x744a2c).fillRect(0, H - 262, 310, 8);
  }

  update(_t, dt) {
    this.tempo += dt / 1000;
    const g = this.ondas.clear();
    for (let i = 0; i < 9; i++) {
      const y = 200 + i * 38;
      const off = (this.tempo * (20 + i * 6)) % 48;
      g.fillStyle(0x2e7395, .5);
      for (let x = -48 + off; x < this.W; x += 48) g.fillRect(x, y + Math.sin(x * .05 + this.tempo * 2) * 3, 18, 3);
    }
  }

  pintarMenu() {
    this.botoes.forEach((b, i) => {
      const ativo = i === this.escolha;
      b.setText((ativo ? "> " : "  ") + b.rotulo).setColor(this.ocupado ? "#6e6a66" : ativo ? HEX.ambar : HEX.papel);
    });
  }

  narrar(t) { this.log.setText(t); }

  atualizarBarras() {
    const barra = (g, x, y, w, frac, cor) => {
      g.clear();
      g.fillStyle(0x1c120c).fillRect(x, y, w, 14);
      g.fillStyle(0x2a1a12).fillRect(x + 2, y + 2, w - 4, 10);
      g.fillStyle(cor).fillRect(x + 2, y + 2, Math.max(0, (w - 4) * frac), 10);
      g.fillStyle(0xffffff, .25).fillRect(x + 2, y + 2, Math.max(0, (w - 4) * frac), 3);
    };
    const W = this.W, H = this.H;
    barra(this.barraK, W / 2 - 132, 50, 384, Math.max(0, this.krakenVida) / this.inimigo.vida, 0x8a4a96);
    this.txtK.setText(`${Math.max(0, this.krakenVida)}/${this.inimigo.vida}`);
    const c = this.cap;
    barra(this.barraC, 38, H - 142, 264, Math.min(1, Math.max(0, c.vida) / VIDA_MAX), 0xbf4040);
    this.txtC.setText(`Vida ${Math.max(0, c.vida)}/${VIDA_MAX}`);
  }

  // rola o D20 na tela e mostra o rótulo; devolve quando parar
  async rolarD20(valor, rotulo, cor = "osso") {
    if (this.d20Cor !== cor) {
      this.d20.destruir();
      this.d20 = criarDado(this, DADO_X, DADO_Y, { tipo: 20, raio: 50, cor, depth: 60 });
      this.d20Cor = cor;
    }
    this.d20.visivel = true;
    this.fundoDado.setVisible(true);
    this.rotuloDado.setText("");
    somDado(TEMPO.rolarD20 / 1000);
    await this.d20.rolar(valor, TEMPO.rolarD20);
    this.mostrarResultado(rotulo);
    await this.esperar(TEMPO.lerD20);
  }

  async rolarDano(lados, valor, cor) {
    this.d20.visivel = false;
    this.fundoDado.setVisible(true);
    this.dDano?.destruir();
    this.dDano = criarDado(this, DADO_X, DADO_Y, { tipo: lados, raio: 40, cor, depth: 60 });
    this.rotuloDado.setText("");
    somDado(TEMPO.rolarDano / 1000);
    await this.dDano.rolar(valor, TEMPO.rolarDano);
    this.mostrarResultado(`Dano: ${valor}`);
    await this.esperar(TEMPO.lerDano);
    this.dDano.destruir();
    this.dDano = null;
  }

  // o resultado aparece com um "pulo", para chamar a atenção
  mostrarResultado(texto) {
    this.rotuloDado.setText(texto).setScale(1.5).setAlpha(0);
    this.tweens.add({ targets: this.rotuloDado, scale: 1, alpha: 1, duration: 260, ease: "Back.out" });
  }

  esconderDados() { this.d20.visivel = false; this.fundoDado.setVisible(false); this.rotuloDado.setText(""); }

  esperar(ms) { return new Promise((ok) => this.time.delayedCall(ms, ok)); }

  async agir(i) {
    if (this.ocupado) return;
    this.ocupado = true;
    this.pintarMenu();
    let defendeu = false;

    if (i === 0) {
      const bonus = bonusAtaque(this.cap);
      const r = ataqueJogador(this.rng, bonus);
      this.narrar(bonus > 7 ? "Você avança com o arpão do Tomé..." : "Você salta com a espada em punho...");
      await this.rolarD20(r.d20, `${r.d20} + ${bonus} = ${r.total}  ${r.acertou ? "ACERTOU" : "errou"}`);
      if (r.acertou) {
        await this.rolarDano(8, r.dano, "ouro");
        somAcerto();
        this.krakenVida -= r.dano;
        this.tremer(this.kraken);
        this.numeroVoando(this.kraken.x, this.kraken.y - 60, `-${r.dano}`, "#f0c04a");
        this.narrar(`A lâmina corta fundo: ${r.dano} de dano no ${this.textos.alvo}!`);
      } else {
        somErro();
        this.narrar(`Tirou ${r.d20}, precisava de ${15 - bonus} ou mais. O tentáculo desvia o golpe.`);
      }
      this.atualizarBarras();
      if (this.krakenVida <= 0) return this.vitoria();
    } else if (i === 1) {
      defendeu = true;
      this.narrar("Você ergue a guarda e firma os pés no convés.");
      somDefesa();
      this.capitao.setTint(0x9fc4c9);
      await this.esperar(600);
    } else if (i === 2) {
      const r = beberRum(this.cap);
      if (r.cap.vida > this.cap.vida) somBeber();
      this.registry.set("cap", r.cap);
      this.narrar(r.msg);
      this.atualizarBarras();
      await this.esperar(900);
    } else {
      const r = tentarFuga(this.cap.astucia, this.rng);
      this.narrar("Você procura uma brecha para correr...");
      await this.rolarD20(r.d20, `${r.d20} + ${this.cap.astucia} = ${r.total}  ${r.fugiu ? "FUGIU" : "não deu"}`);
      if (r.fugiu) {
        this.narrar("Você escapa por entre os tentáculos!");
        somFuga();
        await this.esperar(700);
        return this.sair(() => this.scene.resume("Cais", { fugiu: true, inimigo: this.tipo }));
      }
      this.narrar("Um tentáculo bloqueia o caminho!");
      await this.esperar(500);
    }

    // dá tempo de ler o que aconteceu antes do inimigo atacar
    await this.esperar(TEMPO.lerJogada);
    await this.turnoKraken(defendeu);
  }

  async turnoKraken(defendeu) {
    this.esconderDados();
    this.narrar(this.textos.ataca);
    await this.prepararGolpe();
    const r = ataqueInimigo(this.inimigo, defendeu, this.rng);
    await this.rolarD20(r.d20, `${r.d20}  (precisa ${r.precisa})  ${r.acertou ? "ACERTOU" : "errou"}`, "kraken");
    this.esconderDados(); // o resultado já foi lido; tira o dado do caminho do golpe
    await this.golpe(r.acertou);
    if (r.acertou) {
      await this.rolarDano(this.inimigo.dano, r.dano, "kraken");
      somDano();
      this.registry.set("cap", { ...this.cap, vida: this.cap.vida - r.dano });
      this.cameras.main.shake(250, .01);
      this.tremer(this.capitao);
      this.numeroVoando(this.capitao.x, this.capitao.y - 160, `-${r.dano}`, "#e06a52");
      this.narrar(`Um tentáculo te acerta em cheio: ${r.dano} de dano.`);
    } else {
      if (defendeu) somDefesa();
      this.narrar(defendeu ? "Sua guarda segura o golpe!" : "O tentáculo passa raspando por cima da sua cabeça.");
    }
    this.capitao.clearTint();
    this.atualizarBarras();
    this.esconderDados();
    if (this.cap.vida <= 0) return this.derrota();
    await this.esperar(TEMPO.lerInimigo);
    this.ocupado = false;
    this.pintarMenu();
  }

  // o inimigo se encolhe para trás, pegando impulso (antes de rolar o dado)
  async prepararGolpe() {
    const k = this.kraken;
    this.tweens.killTweensOf(k);
    k.setAngle(0);
    this.posInimigo ??= { x: k.x, y: k.y };
    if (this.tipo === "tentaculo") {
      this.tweens.add({ targets: k, angle: 18, x: this.posInimigo.x + 30, duration: 450, ease: "Sine.out" });
    } else {
      this.tweens.add({ targets: k, x: this.posInimigo.x + 30, y: this.posInimigo.y - 14, duration: 450, ease: "Sine.out" });
    }
    await this.esperar(450);
  }

  // o golpe: se acertou, chicoteia até o capitão e o navio treme; se errou, bate na água do lado
  async golpe(acertou) {
    const k = this.kraken, p = this.posInimigo;
    const ida = this.tipo === "tentaculo"
      ? { angle: acertou ? -48 : -30, x: p.x - (acertou ? 150 : 70) }
      : { x: p.x - (acertou ? 120 : 50), y: p.y + 20, scaleX: this.escalaInimigo * 1.12, scaleY: this.escalaInimigo * 1.12 };
    await new Promise((ok) => this.tweens.add({ targets: k, ...ida, duration: 170, ease: "Cubic.in", onComplete: ok }));
    if (acertou) {
      this.cameras.main.shake(300, .012);
      this.capitao.setTintFill(0xffffff);
      this.time.delayedCall(110, () => this.capitao.clearTint());
      this.tweens.add({ targets: this.capitao, x: this.capitao.x - 14, duration: 90, yoyo: true });
    } else {
      somAgua();
      const respingo = this.add.ellipse(k.x - 60, this.H - 150, 120, 26, 0xa9d6e5, .6).setDepth(12);
      this.tweens.add({ targets: respingo, scaleX: 1.8, scaleY: 2.2, alpha: 0, duration: 600, onComplete: () => respingo.destroy() });
    }
    await this.esperar(250);
    // volta ao lugar e continua balançando
    await new Promise((ok) => this.tweens.add({ targets: k, x: p.x, y: p.y, angle: 0, scaleX: this.escalaInimigo, scaleY: this.escalaInimigo, duration: 500, ease: "Sine.out", onComplete: ok }));
    if (this.tipo === "tentaculo") this.tweens.add({ targets: k, angle: { from: -3, to: 3 }, duration: 1400, yoyo: true, repeat: -1, ease: "Sine.inOut" });
    else this.tweens.add({ targets: k, y: p.y + 12, duration: 1600, yoyo: true, repeat: -1, ease: "Sine.inOut" });
  }

  tremer(alvo) {
    alvo.setTintFill(0xffffff);
    this.time.delayedCall(90, () => alvo.clearTint());
    this.tweens.add({ targets: alvo, x: alvo.x + 8, duration: 50, yoyo: true, repeat: 3 });
  }

  numeroVoando(x, y, t, cor) {
    const n = this.add.text(x, y, t, { fontFamily: FONTE, fontSize: "40px", color: cor, stroke: "#1c120c", strokeThickness: 6 }).setOrigin(.5).setDepth(70);
    this.tweens.add({ targets: n, y: y - 50, alpha: 0, duration: 1100, ease: "Cubic.out", onComplete: () => n.destroy() });
  }

  vitoria() {
    if (this.tipo === "tentaculo") return this.vitoriaTentaculo();
    const c = this.cap;
    const bau = c.bau.includes("Tentáculo do Kraken") ? c.bau : [...c.bau, "Tentáculo do Kraken"];
    this.registry.set("cap", { ...c, ouro: c.ouro + 100, bau });
    const f = this.registry.get("flags") ?? {};
    f.venceu = true;
    this.registry.set("flags", f);
    salvar(this.registry);
    this.esconderDados();
    this.tweens.killTweensOf(this.kraken);
    this.tweens.add({ targets: this.kraken, y: 600, alpha: 0, angle: -8, duration: 2200, ease: "Cubic.in" });
    somVitoria(); this.time.delayedCall(900, somMoedas);
    this.narrar("O Kraken solta um urro e afunda nas profundezes. VITÓRIA! +100 de ouro e um tentáculo que ainda se mexe.");
    this.time.delayedCall(2800, () => this.sair(() => { this.scene.stop("Cais"); this.scene.start("Final"); }));
  }

  // luta menor: o tentáculo afunda, ganha um pouco de ouro e volta para o cais
  vitoriaTentaculo() {
    const c = this.cap;
    this.registry.set("cap", { ...c, ouro: c.ouro + this.inimigo.ouro });
    const f = this.registry.get("flags") ?? {};
    f.tentaculo = true;
    f.derrota = false; // venceu: o povo para de falar da derrota
    this.registry.set("flags", f);
    salvar(this.registry);
    this.esconderDados();
    this.tweens.killTweensOf(this.kraken);
    this.tweens.add({ targets: this.kraken, scaleY: 0, duration: 1200, ease: "Back.in" });
    this.tweens.add({ targets: this.espuma, alpha: 0, duration: 1200 });
    this.narrar(this.textos.vitoria);
    somVitoria(); this.time.delayedCall(900, somMoedas);
    this.time.delayedCall(2600, () => this.sair(() => this.scene.resume("Cais", { venceuTentaculo: true })));
  }

  derrota() {
    this.esconderDados();
    this.narrar("Tudo fica escuro...");
    somDerrota();
    this.time.delayedCall(1600, () => this.sair(() => {
      this.registry.set("cap", { ...this.cap, vida: 20 });
      this.scene.stop("Cais");
      this.scene.start("Taverna", { derrota: true });
    }));
  }

  sair(depois) {
    this.cameras.main.fadeOut(500, 0, 0, 0);
    this.cameras.main.once("camerafadeoutcomplete", () => { depois(); this.scene.stop(); });
  }
}
