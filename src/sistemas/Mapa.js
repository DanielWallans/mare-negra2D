import { T, SOLIDOS } from "../arte/tiles.js";
import { ehHD, HD } from "../arte/hd.js";

// linhas: array de strings; legenda: { caractere: índice do tile }
export function criarMapa(cena, linhas, legenda) {
  // um caractere pode valer uma lista de tiles: escolhe um "ao acaso", mas sempre o mesmo para aquela posição
  const dados = linhas.map((l, y) => [...l].map((c, x) => {
    const v = legenda[c] ?? 0;
    if (!Array.isArray(v)) return v;
    const h = Math.abs(Math.sin(x * 12.9898 + y * 78.233) * 43758.5453) % 1;
    return v[Math.floor(h * v.length)];
  }));
  const e = ehHD("tiles") ? HD : 1, t = T * e;
  const mapa = cena.make.tilemap({ data: dados, tileWidth: t, tileHeight: t });
  const ts = mapa.addTilesetImage("tiles", "tiles", t, t, 0, 0, 0);
  const camada = mapa.createLayer(0, ts, 0, 0).setDepth(-100).setScale(1 / e);
  camada.setCollision(SOLIDOS);
  return { mapa, camada, largura: mapa.widthInPixels / e, altura: mapa.heightInPixels / e };
}

// Objeto do cenário com sombra de colisão só na base (para o capitão passar "atrás").
export function objeto(cena, solidos, nome, x, y, opcoes = {}) {
  const img = cena.add.image(x, y, "obj-" + nome).setOrigin(.5, 1);
  img.setDepth(opcoes.depth ?? y);
  if (opcoes.flip) img.setFlipX(true);
  if (opcoes.base !== false && solidos) {
    const [bw, bh] = opcoes.base ?? [img.width * .8, Math.min(8, img.height * .4)];
    const z = cena.add.zone(x, y - bh / 2 - (opcoes.ergue ?? 0), bw, bh);
    solidos.add(z);
  }
  return img;
}
