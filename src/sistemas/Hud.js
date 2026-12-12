import { HEX, FONTE, painel } from "../estilo.js";
import { tela } from "../tela.js";
import { textoHora, diaAtual, ehNoite } from "./DiaNoite.js";

// Canto de cima: vida (corações), ouro e relógio.
export function criarHud(cena) {
  const { W } = tela();
  const D = 9000;
  painel(cena, 14, 12, 250, 62, D);
  const nome = cena.add.text(30, 22, "", { fontFamily: FONTE, fontSize: "18px", color: HEX.ambar }).setDepth(D + 1);
  const vida = cena.add.text(30, 46, "", { fontFamily: FONTE, fontSize: "16px", color: HEX.papel }).setDepth(D + 1);
  const barra = cena.add.graphics().setDepth(D + 1);
  painel(cena, W - 180, 12, 166, 62, D);
  const relogio = cena.add.text(W - 97, 22, "", { fontFamily: FONTE, fontSize: "18px", color: HEX.papel }).setOrigin(.5, 0).setDepth(D + 1);
  const ouro = cena.add.text(W - 97, 46, "", { fontFamily: FONTE, fontSize: "16px", color: HEX.ambar }).setOrigin(.5, 0).setDepth(D + 1);

  const hud = {
    atualizar(cap = cena.registry.get("cap")) {
      nome.setText(cap.nome);
      vida.setText(`Vida ${cap.vida}`);
      barra.clear();
      const frac = Math.min(1, cap.vida / 100);
      barra.fillStyle(0x1c120c).fillRect(120, 49, 128, 12);
      barra.fillStyle(0x5a1818).fillRect(122, 51, 124, 8);
      barra.fillStyle(0xbf4040).fillRect(122, 51, Math.max(2, 124 * frac), 8);
      barra.fillStyle(0xe06a52).fillRect(122, 51, Math.max(2, 124 * frac), 2);
      ouro.setText(`Ouro ${cap.ouro}`);
    },
    relogio() {
      relogio.setText(`${ehNoite(cena.registry) ? "Noite" : "Dia"} ${diaAtual(cena.registry)}  ${textoHora(cena.registry)}`);
    },
  };
  hud.atualizar();
  hud.relogio();
  return hud;
}
