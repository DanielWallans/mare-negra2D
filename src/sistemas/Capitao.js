import Phaser from "phaser";
import { ehHD, HD } from "../arte/hd.js";

const VELOCIDADE = 72; // pixels do mundo por segundo

export function criarCapitao(cena, x, y, chave = "capitao") {
  const s = cena.physics.add.sprite(x, y, chave, 0).setOrigin(.5, 1);
  const e = ehHD(chave) ? HD : 1;
  s.setScale(1 / e);
  s.body.setSize(10 * e, 5 * e).setOffset(3 * e, 19 * e);
  s.setCollideWorldBounds(true);
  s.direcao = "baixo";
  s.play(`${chave}-parado-baixo`);

  s.atualizar = (teclas, bloqueado) => {
    let vx = 0, vy = 0;
    if (!bloqueado) {
      if (teclas.A.isDown || teclas.ESQ?.isDown) vx -= 1;
      if (teclas.D.isDown || teclas.DIR?.isDown) vx += 1;
      if (teclas.W.isDown || teclas.CIMA?.isDown) vy -= 1;
      if (teclas.S.isDown || teclas.BAIXO?.isDown) vy += 1;
    }
    const v = new Phaser.Math.Vector2(vx, vy).normalize().scale(VELOCIDADE * (teclas.SHIFT?.isDown ? 1.6 : 1));
    s.setVelocity(v.x, v.y);
    if (vx || vy) {
      s.direcao = Math.abs(vx) > 0 && !vy ? "lado" : vy < 0 ? "cima" : vy > 0 ? "baixo" : "lado";
      if (vx && vy) s.direcao = "lado";
      if (vx) s.setFlipX(vx < 0);
      else s.setFlipX(false);
      s.play(`${chave}-andar-${s.direcao}`, true);
      s.anims.timeScale = teclas.SHIFT?.isDown ? 1.6 : 1;
    } else {
      s.play(`${chave}-parado-${s.direcao}`, true);
    }
    s.setDepth(s.y);
  };
  // ponto à frente do capitão (para interagir com o que ele olha)
  s.frente = () => {
    const d = { baixo: [0, 8], cima: [0, -14], lado: [s.flipX ? -10 : 10, -4] }[s.direcao];
    return { x: s.x + d[0], y: s.y + d[1] };
  };
  return s;
}

export function criarNpc(cena, chave, x, y, solidos) {
  const n = cena.add.sprite(x, y, chave, 0).setOrigin(.5, 1).setDepth(y);
  n.play(`${chave}-parado-baixo`);
  if (solidos) solidos.add(cena.add.zone(x, y - 3, 12, 6));
  // respira: sobe e desce 1 pixel
  cena.tweens.add({ targets: n, scaleY: n.scaleY * 1.03, duration: 900 + Math.random() * 400, yoyo: true, repeat: -1, ease: "Sine.inOut" });
  n.olharPara = (alvo) => {
    const dx = alvo.x - n.x, dy = alvo.y - n.y;
    if (Math.abs(dx) > Math.abs(dy)) { n.play(`${chave}-parado-lado`); n.setFlipX(dx < 0); }
    else { n.play(`${chave}-parado-${dy < 0 ? "cima" : "baixo"}`); n.setFlipX(false); }
  };
  return n;
}

export function criarTeclas(cena) {
  return cena.input.keyboard.addKeys({
    W: "W", A: "A", S: "S", D: "D", E: "E", SPACE: "SPACE", SHIFT: "SHIFT", ESC: "ESC",
    CIMA: "UP", BAIXO: "DOWN", ESQ: "LEFT", DIR: "RIGHT", ENTER: "ENTER",
  });
}
