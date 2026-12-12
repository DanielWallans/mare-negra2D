// Cores e fontes da interface (pixel).
export const COR = {
  fundo: 0x0b0f14,
  painel: 0x2e1b10,
  painelClaro: 0x5e3a22,
  borda: 0xa87245,
  papel: 0xefe6d2,
  ambar: 0xf0c04a,
  sangue: 0xbf4040,
  verde: 0x4a8a56,
  azul: 0x16435c,
};
export const HEX = {
  ambar: "#f0c04a", papel: "#efe6d2", cinza: "#a29d96", sangue: "#e06a52", verde: "#7fc89a", madeira: "#a87245", escuro: "#1c120c",
};
// texto: serifada de livro antigo; títulos: letras gravadas, clima de história de terror do mar
export const FONTE = "'Spectral', Georgia, serif";
export const TITULO = "'IM Fell English SC', Georgia, serif";
export const MONO = "'Spectral', Georgia, serif";

export function texto(cena, x, y, t, tam = 22, cor = HEX.papel, extra = {}) {
  return cena.add.text(x, y, t, { fontFamily: FONTE, fontSize: tam + "px", color: cor, ...extra });
}

// Painel de madeira com borda dupla, estilo pixel.
export function painel(cena, x, y, w, h, depth = 9000) {
  // moldura de madeira e ferro (9-slice: os cantos não esticam)
  if (cena.textures.exists("ui-painel")) {
    const c = Math.floor(Math.min(22, (w + 6) / 2 - 1, (h + 6) / 2 - 1));
    return cena.add.nineslice(x - 3, y - 3, "ui-painel", null, w + 6, h + 6, c, c, c, c).setOrigin(0).setDepth(depth);
  }
  const g = cena.add.graphics().setDepth(depth);
  g.fillStyle(0x1c120c).fillRect(x - 3, y - 3, w + 6, h + 6);
  g.fillStyle(COR.borda).fillRect(x, y, w, h);
  g.fillStyle(0x744a2c).fillRect(x + 3, y + 3, w - 6, h - 6);
  g.fillStyle(COR.painel).fillRect(x + 6, y + 6, w - 12, h - 12);
  g.fillStyle(0x4a2c19).fillRect(x + 6, y + 6, w - 12, 3);
  // pregos nos cantos
  g.fillStyle(0xf0c04a);
  for (const [px, py] of [[x + 1, y + 1], [x + w - 4, y + 1], [x + 1, y + h - 4], [x + w - 4, y + h - 4]]) g.fillRect(px, py, 3, 3);
  return g;
}
