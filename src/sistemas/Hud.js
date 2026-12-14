import { HEX, FONTE, painel } from "../estilo.js";
import { VIDA_MAX } from "../regras.js";
import { objetivos } from "./Missoes.js";
import { tela } from "../tela.js";
import { textoHora } from "./DiaNoite.js";

// Canto de cima: vida (corações), ouro e relógio.
export function criarHud(cena) {
  const { W } = tela();
  const D = 9000;
  painel(cena, 14, 12, 250, 62, D);
  const nome = cena.add.text(30, 22, "", { fontFamily: FONTE, fontSize: "18px", color: HEX.ambar }).setDepth(D + 1);
  const vida = cena.add.text(30, 46, "", { fontFamily: FONTE, fontSize: "16px", color: HEX.papel }).setDepth(D + 1);
  const barra = cena.add.graphics().setDepth(D + 1);
  const lista = cena.add.text(22, 82, "", { fontFamily: FONTE, fontSize: "15px", color: HEX.ambar, stroke: "#0a0806", strokeThickness: 4, lineSpacing: 4 }).setDepth(D + 1);
  painel(cena, W - 180, 12, 166, 62, D);
  const relogio = cena.add.text(W - 97, 22, "", { fontFamily: FONTE, fontSize: "18px", color: HEX.papel }).setOrigin(.5, 0).setDepth(D + 1);
  const ouro = cena.add.text(W - 97, 46, "", { fontFamily: FONTE, fontSize: "16px", color: HEX.ambar }).setOrigin(.5, 0).setDepth(D + 1);

  const hud = {
    atualizar(cap = cena.registry.get("cap")) {
      nome.setText(cap.nome);
      vida.setText(`Vida ${cap.vida}/${VIDA_MAX}`);
      barra.clear();
      const frac = Math.max(0, Math.min(1, cap.vida / VIDA_MAX));
      barra.fillStyle(0x1c120c).fillRect(134, 49, 116, 12);
      barra.fillStyle(0x3a1414).fillRect(136, 51, 112, 8);
      barra.fillStyle(0xbf4040).fillRect(136, 51, Math.max(2, 112 * frac), 8);
      barra.fillStyle(0xe06a52).fillRect(136, 51, Math.max(2, 112 * frac), 2);
      ouro.setText(`Ouro ${cap.ouro}`);
    },
    // missões em andamento, embaixo do painel da vida
    objetivos() {
      const l = objetivos(cena.registry.get("flags") ?? {});
      lista.setText(l.map((o) => "• " + o).join("\n"));
    },
    relogio() {
      relogio.setText(textoHora(cena.registry));
    },
  };
  hud.atualizar();
  hud.objetivos();
  hud.relogio();
  return hud;
}
