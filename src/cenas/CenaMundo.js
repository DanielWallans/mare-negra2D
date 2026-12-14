import Phaser from "phaser";
import { TOQUE, criarControles } from "../sistemas/Toque.js";
import { abrirConfiguracoes } from "../sistemas/Configuracoes.js";
import { clima } from "../sistemas/Som.js";
import { tela } from "../tela.js";
import { gerarArte } from "../arte/index.js";
import { criarCamadas } from "../sistemas/Camadas.js";
import { criarTeclas } from "../sistemas/Capitao.js";
import { criarHud } from "../sistemas/Hud.js";
import { criarDialogo } from "../sistemas/Dialogo.js";
import { criarDiaNoite } from "../sistemas/DiaNoite.js";
import { salvar } from "../sistemas/Save.js";

// Base das cenas onde o capitão anda: câmeras, teclas, HUD, diálogo e dia/noite.
export default class CenaMundo extends Phaser.Scene {
  prepararMundo({ interior }) {
    gerarArte(this);
    this.saindo = false;
    this.camadas = criarCamadas(this, 2);
    clima(this, interior ? "taverna" : "cais");
    // chuva fina caindo na frente de tudo (só lá fora)
    this.chuva = interior ? null : this.criarChuva();
    this.teclas = criarTeclas(this);
    this.dialogo = criarDialogo(this);
    this.hud = criarHud(this);
    this.diaNoite = criarDiaNoite(this, this.cameras.main, { interior });
    this.solidos = this.physics.add.staticGroup();
    this.input.keyboard.on("keydown-ESC", () => this.abrirMenu());
    // celular: direcional e botões na tela
    this.toque = TOQUE ? criarControles(this, {
      aoE: () => this.apertarE(),
      aoMenu: () => this.abrirMenu(),
      podeAndar: () => !this.bloqueado,
    }) : null;
    if (this.toque) this.teclas.toque = this.toque.dir;
    this.config = null;
    this.input.keyboard.on("keydown-E", () => this.apertarE());
    this.input.keyboard.on("keydown-SPACE", () => this.apertarE());
    this.input.keyboard.on("keydown-ENTER", () => this.apertarE());
    this.input.keyboard.on("keydown-W", () => this.dialogo.mover(-1));
    this.input.keyboard.on("keydown-UP", () => this.dialogo.mover(-1));
    this.input.keyboard.on("keydown-S", () => this.dialogo.mover(1));
    this.input.keyboard.on("keydown-DOWN", () => this.dialogo.mover(1));
    // tocar/clicar na tela passa o diálogo (menos quando o toque caiu num botão)
    this.input.on("pointerdown", (_p, sobre) => { if (this.dialogo.aberto && !sobre.length) this.dialogo.avancar(); });
    this.cameras.main.fadeIn(500, 0, 0, 0);
  }

  abrirMenu() {
    if (this.config || this.saindo || this.dialogo.aberto || !this.scene.isActive()) return;
    this.capitao?.setVelocity(0, 0);
    this.config = abrirConfiguracoes(this, { aoFechar: () => this.time.delayedCall(50, () => { this.config = null; }) });
  }

  criarChuva() {
    const { W, H } = tela(), g = this.add.graphics().setDepth(9000);
    const gotas = Array.from({ length: 140 }, () => ({ x: Math.random() * W, y: Math.random() * H, v: 380 + Math.random() * 220, l: 6 + Math.random() * 8 }));
    return { atualizar: (dt) => {
      g.clear().lineStyle(1, 0xb8c8d8, 0.22);
      for (const p of gotas) {
        p.y += p.v * dt / 1000; p.x -= p.v * 0.18 * dt / 1000;
        if (p.y > H) { p.y = -10; p.x = Math.random() * (W + 60); }
        g.lineBetween(p.x, p.y, p.x + p.l * 0.18, p.y - p.l);
      }
    } };
  }

  seguir(capitao, largura, altura) {
    this.physics.world.setBounds(0, 0, largura, altura);
    // mapa menor que a tela: deixa ele no meio em vez de grudado no canto
    const cam = this.cameras.main, vw = cam.width / cam.zoom, vh = cam.height / cam.zoom;
    const x0 = Math.min(0, (largura - vw) / 2), y0 = Math.min(0, (altura - vh) / 2);
    cam.setBounds(x0, y0, Math.max(largura, vw), Math.max(altura, vh)).startFollow(capitao, true, .15, .15);
    this.physics.add.collider(capitao, this.solidos);
  }

  apertarE() {
    if (this.saindo || this.config || !this.scene.isActive()) return;
    if (this.dialogo.aberto) return this.dialogo.avancar();
    this.interacoes?.usar();
  }

  get bloqueado() { return this.dialogo.aberto || this.saindo || !!this.config; }

  atualizarMundo(dt) {
    this.capitao.atualizar(this.teclas, this.bloqueado);
    this.interacoes?.atualizar(this.bloqueado);
    this.diaNoite.atualizar(dt, this.dialogo.aberto);
    this.hud.relogio();
    this.chuva?.atualizar(dt);
    // os controles de toque somem durante o diálogo e o menu (tocar na caixa já passa a fala)
    this.toque?.esconder(this.dialogo.aberto || !!this.config);
  }

  irPara(cena, dados) {
    if (this.saindo) return;
    this.saindo = true;
    this.capitao.setVelocity(0, 0);
    salvar(this.registry);
    this.cameras.main.fadeOut(450, 0, 0, 0);
    this.cameras.main.once("camerafadeoutcomplete", () => this.scene.start(cena, dados));
  }
}
