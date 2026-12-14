import Phaser from "phaser";
import { COR } from "./estilo.js";
import { PIXELS } from "./tela.js";
import Titulo from "./cenas/Titulo.js";
import { Prologo, Final } from "./cenas/Narracao.js";
import Taverna from "./cenas/Taverna.js";
import Cais from "./cenas/Cais.js";
import Luta from "./cenas/Luta.js";
import AntesDepois from "./cenas/AntesDepois.js";
import Creditos from "./cenas/Creditos.js";
import Galeria from "./cenas/Galeria.js";

const iniciar = () => {
  const jogo = new Phaser.Game({
    type: Phaser.AUTO,
    parent: "jogo",
    width: PIXELS.w,
    height: PIXELS.h,
    backgroundColor: COR.fundo,
    dom: { createContainer: true },
    // ?teste: roda com timer em vez de requestAnimationFrame (para testar com a janela escondida)
    fps: { forceSetTimeOut: location.search.includes("teste"), target: 60 },
    pixelArt: true,
    physics: { default: "arcade", arcade: { debug: false } },
    scale: { mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.CENTER_BOTH },
    scene: import.meta.env.DEV && location.search.includes("galeria") ? [Galeria] : [Titulo, Prologo, Taverna, Cais, Luta, Final, Creditos, AntesDepois],
  });
  if (import.meta.env.DEV) window.jogo = jogo; // só para testar no navegador
};

// celular aberto em pé: o tamanho da tela foi calculado errado; quando virar de lado, recarrega
const emPe = matchMedia("(orientation: portrait) and (pointer: coarse)");
if (emPe.matches) emPe.addEventListener("change", (e) => { if (!e.matches) location.reload(); });

// espera as fontes, senão o primeiro texto aparece na fonte padrão
const fontes = document.fonts ? Promise.all([document.fonts.load("20px 'Spectral'"), document.fonts.load("bold 20px 'Spectral'"), document.fonts.load("20px 'IM Fell English SC'")]).catch(() => {}) : Promise.resolve();
Promise.race([fontes, new Promise((ok) => setTimeout(ok, 2500))]).then(iniciar);
