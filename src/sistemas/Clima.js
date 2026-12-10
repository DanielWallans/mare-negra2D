import { COR } from "../estilo.js";

// Escurece as bordas da tela (vinheta), fixa na câmera.
export function vinheta(cena, forca = .85) {
  const W = cena.scale.width, H = cena.scale.height;
  const chave = "vinheta-" + forca;
  if (!cena.textures.exists(chave)) {
    const tex = cena.textures.createCanvas(chave, W, H);
    const ctx = tex.getContext();
    const g = ctx.createRadialGradient(W / 2, H / 2, H * .25, W / 2, H / 2, W * .62);
    g.addColorStop(0, "rgba(0,0,0,0)");
    g.addColorStop(1, `rgba(0,0,0,${forca})`);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);
    tex.refresh();
  }
  return cena.add.image(0, 0, chave).setOrigin(0).setScrollFactor(0).setDepth(8000);
}

// Uma luz de vela/lanterna: brilho âmbar que tremula.
export function luz(cena, x, y, raio = 120, cor = COR.ambar, alpha = .22) {
  const chave = "luz-" + raio;
  if (!cena.textures.exists(chave)) {
    const tex = cena.textures.createCanvas(chave, raio * 2, raio * 2);
    const ctx = tex.getContext();
    const g = ctx.createRadialGradient(raio, raio, 0, raio, raio, raio);
    g.addColorStop(0, "rgba(255,255,255,1)");
    g.addColorStop(1, "rgba(255,255,255,0)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, raio * 2, raio * 2);
    tex.refresh();
  }
  const img = cena.add.image(x, y, chave).setTint(cor).setAlpha(alpha).setBlendMode("ADD").setDepth(7000);
  cena.tweens.add({ targets: img, alpha: alpha * .6, scale: .93, duration: 140 + Math.random() * 160, yoyo: true, repeat: -1, ease: "Sine.inOut", delay: Math.random() * 300 });
  return img;
}
