import Phaser from "phaser";
import { HEX, MONO } from "../estilo.js";

// alvos: [{ x, y, raio, rotulo, acao }]. Mostra "[E] rotulo" no alvo mais perto.
export function criarInteracoes(cena, capitao, alvos) {
  const aviso = cena.add.text(0, 0, "", { fontFamily: MONO, fontSize: "14px", color: HEX.ambar, backgroundColor: "rgba(7,9,11,.75)", padding: { x: 8, y: 4 } })
    .setOrigin(.5, 1).setDepth(9000).setVisible(false);
  let perto = null;

  return {
    atualizar(bloqueado) {
      perto = null;
      if (!bloqueado) {
        let melhor = Infinity;
        for (const a of alvos) {
          const dist = Phaser.Math.Distance.Between(capitao.x, capitao.y, a.x, a.y);
          if (dist < a.raio && dist < melhor) { melhor = dist; perto = a; }
        }
      }
      aviso.setVisible(!!perto);
      if (perto) aviso.setText(`[E] ${perto.rotulo}`).setPosition(perto.x, perto.y - 40);
    },
    usar() { perto?.acao(); },
  };
}
