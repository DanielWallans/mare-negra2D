import Phaser from "phaser";

// Chão andável de um cenário pintado: um polígono (o chão) menos obstáculos (círculos).
// Coordenadas na imagem original; k é a escala imagem -> mundo.
export function criarArea(poligono, obstaculos, k) {
  const poly = new Phaser.Geom.Polygon(poligono.flat().map((v) => v * k));
  const obs = obstaculos.map(([x, y, r]) => new Phaser.Geom.Circle(x * k, y * k, r * k));
  return {
    pode(x, y) {
      return Phaser.Geom.Polygon.Contains(poly, x, y) && !obs.some((c) => c.contains(x, y));
    },
  };
}

// Depois da física andar, se os pés saíram do chão, volta (tenta deslizar em um eixo).
export function prenderNaArea(sprite, area) {
  const ant = sprite.posAnterior ?? { x: sprite.x, y: sprite.y };
  if (!area.pode(sprite.x, sprite.y)) {
    if (area.pode(sprite.x, ant.y)) sprite.y = ant.y;
    else if (area.pode(ant.x, sprite.y)) sprite.x = ant.x;
    else { sprite.x = ant.x; sprite.y = ant.y; }
  }
  sprite.posAnterior = { x: sprite.x, y: sprite.y };
}
