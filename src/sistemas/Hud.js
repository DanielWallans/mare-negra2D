import { HEX, MONO } from "../estilo.js";

export function criarHud(cena) {
  const t = cena.add.text(18, 14, "", { fontFamily: MONO, fontSize: "15px", color: HEX.papel, backgroundColor: "rgba(7,9,11,.6)", padding: { x: 10, y: 6 } })
    .setScrollFactor(0).setDepth(9000);
  const hud = {
    atualizar(cap) {
      t.setText(`${cap.nome}   Vida ${cap.vida}   Ouro ${cap.ouro}`);
    },
  };
  hud.atualizar(cena.registry.get("cap"));
  return hud;
}
