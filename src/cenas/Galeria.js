import Phaser from "phaser";
import { gerarArte } from "../arte/index.js";
import { criarDado } from "../sistemas/Dado3D.js";

// Só para conferir a arte: abre com ?galeria
export default class Galeria extends Phaser.Scene {
  constructor() { super("Galeria"); }
  create() {
    gerarArte(this);
    this.cameras.main.setBackgroundColor("#223");
    this.dados = [criarDado(this, 200, 250, { tipo: 20, raio: 80 }), criarDado(this, 480, 250, { tipo: 8, raio: 60, cor: "ouro" }), criarDado(this, 720, 250, { tipo: 6, raio: 55, cor: "kraken" })];
    window.dados = this.dados;
  }
}
