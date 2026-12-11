// Pincel de pixel: desenha num canvas 2D, um quadradinho por vez.
export function pincel(ctx, ox = 0, oy = 0) {
  const r = (x, y, w, h, cor) => {
    if (!cor) return;
    ctx.fillStyle = cor;
    ctx.fillRect(ox + x, oy + y, w, h);
  };
  const p = (x, y, cor) => r(x, y, 1, 1, cor);
  // linha horizontal / vertical
  const lh = (x, y, w, cor) => r(x, y, w, 1, cor);
  const lv = (x, y, h, cor) => r(x, y, 1, h, cor);
  // elipse cheia (pixel a pixel, sem anti-serrilhado)
  const elipse = (cx, cy, rx, ry, cor) => {
    for (let y = -ry; y <= ry; y++) {
      const w = Math.round(rx * Math.sqrt(Math.max(0, 1 - (y * y) / (ry * ry))));
      r(cx - w, cy + y, w * 2 + 1, 1, cor);
    }
  };
  // desenha a partir de linhas de texto: cada caractere é uma cor do mapa (". " = vazio)
  const mapa = (x, y, linhas, cores) => {
    linhas.forEach((linha, j) => {
      for (let i = 0; i < linha.length; i++) {
        const c = cores[linha[i]];
        if (c) p(x + i, y + j, c);
      }
    });
  };
  return { r, p, lh, lv, elipse, mapa, ctx };
}

// Cria (ou recria) uma textura de canvas no Phaser e devolve o contexto.
export function novaTextura(cena, chave, w, h) {
  if (cena.textures.exists(chave)) cena.textures.remove(chave);
  const tex = cena.textures.createCanvas(chave, w, h);
  const ctx = tex.getContext();
  ctx.imageSmoothingEnabled = false;
  return { tex, ctx };
}
