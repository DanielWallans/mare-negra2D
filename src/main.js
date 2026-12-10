import Phaser from "phaser";
import { COR } from "./estilo.js";
import Titulo from "./cenas/Titulo.js";
import Taverna from "./cenas/Taverna.js";
import Cais from "./cenas/Cais.js";
import Luta from "./cenas/Luta.js";
import AntesDepois from "./cenas/AntesDepois.js";

const iniciar = () => { const jogo = new Phaser.Game({
  type: Phaser.AUTO,
  parent: "jogo",
  width: 960,
  height: 540,
  backgroundColor: COR.fundo,
  dom: { createContainer: true },
  // ?teste: roda com timer em vez de requestAnimationFrame (para testar com a janela escondida)
  fps: { forceSetTimeOut: location.search.includes("teste"), target: 60 },
  physics: { default: "arcade", arcade: { debug: false } },
  scale: { mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.CENTER_BOTH },
  scene: [Titulo, Taverna, Cais, Luta, AntesDepois],
});
  if (import.meta.env.DEV) window.jogo = jogo;   // só para testar no navegador
};

// espera as fontes, senão o primeiro texto aparece na fonte padrão
(document.fonts?.ready ?? Promise.resolve()).then(iniciar);
