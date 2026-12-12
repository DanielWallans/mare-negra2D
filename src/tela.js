import Phaser from "phaser";
import { lerConfig } from "./config.js";

// Resolução da tela.
// As cenas são montadas numa tela "lógica" de 540 de altura (a largura acompanha a janela),
// mas o jogo desenha na resolução real do monitor. Z é quantos pixels reais cada pixel lógico vale.
export const ALTURA = 540;
const dpr = Math.min(window.devicePixelRatio || 1, 2);
const janelaW = Math.max(640, window.innerWidth), janelaH = Math.max(360, window.innerHeight);
// resolução escolhida nas configurações (automática = a do monitor)
const escolhida = lerConfig().resolucao;
export const Z = escolhida === "auto" ? Math.max(1, (janelaH * dpr) / ALTURA) : Number(escolhida) / ALTURA;
// largura lógica: preenche a janela (sem faixas pretas), entre 16:9 e 21:9
export const LARGURA = Math.round(Math.min(Math.max((janelaW / janelaH) * ALTURA, 960), 1260));
export const PIXELS = { w: Math.round(LARGURA * Z), h: Math.round(ALTURA * Z) };

// tamanho lógico da tela, para posicionar a interface
export const tela = () => ({ W: LARGURA, H: ALTURA });

// câmera de interface: zoom Z ancorado no canto de cima
export function cameraDeTela(cam) {
  return cam.setOrigin(0, 0).setZoom(Z).setScroll(0, 0);
}

// textos nascem na resolução real (senão ficam borrados ao aumentar)
const F = Phaser.GameObjects.GameObjectFactory.prototype;
const textoOriginal = F.text;
F.text = function (...args) {
  return textoOriginal.apply(this, args).setResolution(Z);
};
