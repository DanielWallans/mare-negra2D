import Phaser from "phaser";
import { COR } from "./estilo.js";
import Titulo from "./cenas/Titulo.js";
import { Prologo, Final } from "./cenas/Narracao.js";
import Taverna from "./cenas/Taverna.js";
import Cais from "./cenas/Cais.js";
import Luta from "./cenas/Luta.js";
import AntesDepois from "./cenas/AntesDepois.js";
import Galeria from "./cenas/Galeria.js";

const iniciar = () => {
  const jogo = new Phaser.Game({
    type: Phaser.AUTO,
    parent: "jogo",
    width: 960,
    height: 540,
    backgroundColor: COR.fundo,
    dom: { createContainer: true },
    // ?teste: roda com timer em vez de requestAnimationFrame (para testar com a janela escondida)
    fps: { forceSetTimeOut: location.search.includes("teste"), target: 60 },
    pixelArt: true,
    physics: { default: "arcade", arcade: { debug: false } },
    scale: { mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.CENTER_BOTH },
    scene: import.meta.env.DEV && location.search.includes("galeria") ? [Galeria] : [Titulo, Prologo, Taverna, Cais, Luta, Final, AntesDepois],
  });
  if (import.meta.env.DEV) window.jogo = jogo; // só para testar no navegador
};

// espera as fontes, senão o primeiro texto aparece na fonte padrão
const fontes = document.fonts ? Promise.all([document.fonts.load("20px 'Pixelify Sans'"), document.fonts.load("bold 20px 'Pixelify Sans'")]).catch(() => {}) : Promise.resolve();
Promise.race([fontes, new Promise((ok) => setTimeout(ok, 2500))]).then(iniciar);
