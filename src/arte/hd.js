import Phaser from "phaser";
import lista from "../../public/arte/hd/lista.json";

// Arte em alta resolução: cada textura HD tem 2 pixels para cada pixel do mundo.
// As cenas continuam usando as mesmas chaves e medidas de antes; aqui a gente
// troca a textura e põe a imagem na escala certa.
export const HD = 2;
const CHAVES = ["tiles", ...Object.keys(lista)];
const hd = new Set();

export function carregarHD(cena) {
  for (const k of CHAVES) cena.load.image("hd:" + k, `arte/hd/${k}.png`);
  cena.load.image("ui-painel", "arte/hd/ui-painel.png");
}

// troca as texturas desenhadas em código pelas HD (uma vez só)
export function aplicarHD(cena) {
  for (const k of CHAVES) {
    if (hd.has(k) || !cena.textures.exists("hd:" + k)) continue;
    if (cena.textures.exists(k)) cena.textures.remove(k);
    const tex = cena.textures.addImage(k, cena.textures.get("hd:" + k).getSourceImage());
    // folhas com quadros (personagens): fatias numeradas 0, 1, 2...
    const q = lista[k]?.[2];
    if (q) {
      const qw = q * HD, qh = lista[k][3] * HD, n = Math.floor(tex.source[0].width / qw);
      for (let i = 0; i < n; i++) tex.add(i, 0, i * qw, 0, qw, qh);
    }
    hd.add(k);
    refazerAnimacoes(cena, k);
  }
}

// as animações guardam os quadros da textura antiga: monta de novo com a nova
function refazerAnimacoes(cena, k) {
  for (const a of [...cena.anims.anims.values()]) {
    if (a.frames[0]?.textureKey !== k) continue;
    const cfg = { key: a.key, frames: a.frames.map((f) => ({ key: k, frame: f.textureFrame })), frameRate: a.frameRate, repeat: a.repeat };
    cena.anims.remove(a.key);
    cena.anims.create(cfg);
  }
}

export const ehHD = (k) => hd.has(k);

// toda imagem/sprite criada com textura HD já nasce na escala do mundo
const F = Phaser.GameObjects.GameObjectFactory.prototype;
for (const tipo of ["image", "sprite"]) {
  const original = F[tipo];
  F[tipo] = function (x, y, chave, quadro) {
    const o = original.call(this, x, y, chave, quadro);
    if (hd.has(chave)) o.setScale(1 / HD);
    return o;
  };
}
