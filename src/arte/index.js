import { criarTileset } from "./tiles.js";
import { criarPersonagem, criarRetrato, ELENCO } from "./personagens.js";
import { criarObjetos } from "./objetos.js";
import { criarKraken } from "./kraken.js";

// Desenha toda a arte do jogo uma vez, direto em texturas.
export function gerarArte(cena) {
  if (cena.textures.exists("tiles")) return;
  criarTileset(cena);
  for (const [nome, p] of Object.entries(ELENCO)) {
    criarPersonagem(cena, nome, p);
    criarRetrato(cena, "retrato-" + nome, p);
  }
  criarObjetos(cena);
  criarKraken(cena);
}
