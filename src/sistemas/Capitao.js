import Phaser from "phaser";
import { COR } from "../estilo.js";

const VELOCIDADE = 160;

// Placeholder até a arte chegar: um capitão visto de cima (casaco, chapéu, sombra).
function texturaPlaceholder(cena) {
  if (cena.textures.exists("capitao")) return;
  const g = cena.make.graphics({ add: false });
  g.fillStyle(0x000000, .45).fillEllipse(24, 58, 34, 12);       // sombra
  g.fillStyle(0x1a1410).fillRoundedRect(10, 22, 28, 34, 8);     // casaco
  g.fillStyle(COR.ambar).fillRect(22, 26, 4, 26);               // botões
  g.fillStyle(0xc9a27a).fillCircle(24, 18, 9);                  // rosto
  g.fillStyle(0x0c0a08).fillEllipse(24, 11, 30, 10);            // aba do chapéu
  g.fillStyle(0x0c0a08).fillRoundedRect(16, 2, 16, 10, 3);      // copa
  g.generateTexture("capitao", 48, 64);
  g.destroy();
}

export function criarCapitao(cena, x, y) {
  texturaPlaceholder(cena);
  const chave = cena.textures.exists("arte-capitao") ? "arte-capitao" : "capitao";
  const s = cena.physics.add.sprite(x, y, chave).setOrigin(.5, .9);
  if (chave === "arte-capitao") s.setDisplaySize(56, 74);
  // o corpo físico fica só nos pés, para ele poder passar "na frente" das coisas
  s.body.setSize(s.width * .55, s.height * .18).setOffset(s.width * .225, s.height * .74);
  s.setCollideWorldBounds(true);
  s.setDepth(y);

  let passo = 0;
  s.atualizar = (teclas, bloqueado) => {
    let vx = 0, vy = 0;
    if (!bloqueado) {
      if (teclas.A.isDown) vx -= 1;
      if (teclas.D.isDown) vx += 1;
      if (teclas.W.isDown) vy -= 1;
      if (teclas.S.isDown) vy += 1;
    }
    const v = new Phaser.Math.Vector2(vx, vy).normalize().scale(VELOCIDADE);
    s.setVelocity(v.x, v.y);
    if (vx) s.setFlipX(vx < 0);
    const andando = vx || vy;
    passo = andando ? passo + cena.game.loop.delta * .012 : 0;
    s.setAngle(andando ? Math.sin(passo) * 4 : 0);
    s.setDepth(s.y);
  };
  return s;
}

export function criarTeclas(cena) {
  return cena.input.keyboard.addKeys("W,A,S,D,E,SPACE");
}
