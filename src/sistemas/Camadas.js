// Duas câmeras: o mundo (com zoom de pixel) e a interface (sem zoom).
// Tudo com depth >= 9000 é interface; o resto é mundo.
import { Z, cameraDeTela } from "../tela.js";

export const UI = 9000;

export function criarCamadas(cena, zoom = 3) {
  // o mundo aumenta junto com a tela; arredonda para o pixel art ficar por igual
  const mundo = cena.cameras.main.setZoom(Math.max(zoom, Math.round(zoom * Z))).setRoundPixels(true);
  const ui = cameraDeTela(cena.cameras.add(0, 0, cena.scale.width, cena.scale.height));
  const separar = () => {
    for (const o of cena.children.list) {
      o.cameraFilter = o.depth >= UI ? mundo.id : ui.id;
    }
  };
  cena.events.on("postupdate", separar);
  separar();
  cena.events.once("shutdown", () => cena.events.off("postupdate", separar));
  return { mundo, ui, separar };
}
