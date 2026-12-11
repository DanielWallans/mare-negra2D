// Duas câmeras: o mundo (com zoom de pixel) e a interface (sem zoom).
// Tudo com depth >= 9000 é interface; o resto é mundo.
export const UI = 9000;

export function criarCamadas(cena, zoom = 3) {
  const mundo = cena.cameras.main.setZoom(zoom).setRoundPixels(true);
  const ui = cena.cameras.add(0, 0, cena.scale.width, cena.scale.height);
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
