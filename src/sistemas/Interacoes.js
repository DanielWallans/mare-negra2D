import Phaser from "phaser";
import { HEX, FONTE } from "../estilo.js";
import { Z } from "../tela.js";

// alvos: [{ x, y, raio, rotulo, acao }]. Mostra "E rotulo" sobre o alvo mais perto da frente do capitão.
export function criarInteracoes(cena, capitao, alvos) {
  const aviso = cena.add.text(0, 0, "", { fontFamily: FONTE, fontSize: "17px", color: HEX.ambar, backgroundColor: "#1c120cdd", padding: { x: 8, y: 4 } })
    .setOrigin(.5, 1).setDepth(9100).setVisible(false).setInteractive({ useHandCursor: true });
  let perto = null;
  aviso.on("pointerdown", (_p, _x, _y, ev) => { ev?.stopPropagation(); if (!cena.bloqueado) perto?.acao(); });
  const cam = cena.cameras.main;

  return {
    alvos,
    atualizar(bloqueado) {
      perto = null;
      if (!bloqueado) {
        const f = capitao.frente();
        let melhor = Infinity;
        for (const a of alvos) {
          if (a.ativo === false) continue;
          const dist = Math.min(Phaser.Math.Distance.Between(f.x, f.y, a.x, a.y), Phaser.Math.Distance.Between(capitao.x, capitao.y, a.x, a.y) + 4);
          if (dist < a.raio && dist < melhor) { melhor = dist; perto = a; }
        }
      }
      aviso.setVisible(!!perto);
      if (perto) {
        // posição do alvo convertida para a tela (o aviso fica na câmera da interface)
        const sx = (perto.x - cam.worldView.x) * cam.zoom / Z, sy = (perto.y - (perto.altura ?? 26) - cam.worldView.y) * cam.zoom / Z;
        aviso.setText(`E  ${perto.rotulo}`).setPosition(sx, sy);
      }
    },
    usar() { perto?.acao(); },
  };
}
