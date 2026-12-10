// Paleta e fontes do jogo: escuro, azul-petróleo e âmbar.
export const COR = {
  fundo: 0x07090b,
  petroleo: 0x123036,
  petroleoClaro: 0x1f4a50,
  madeira: 0x2b1d12,
  madeiraClara: 0x4a3220,
  ambar: 0xe0a94a,
  papel: 0xf1e6cc,
  sangue: 0x9c2c18,
  verde: 0x5fae7f,
};
export const HEX = {
  ambar: "#e0a94a", papel: "#f1e6cc", cinza: "#9a8d74", sangue: "#e06a52", verde: "#7fc89a",
};
export const FONTE = "'IM Fell English', serif";
export const MONO = "'JetBrains Mono', monospace";

export function texto(cena, x, y, t, tam = 22, cor = HEX.papel, extra = {}) {
  return cena.add.text(x, y, t, { fontFamily: FONTE, fontSize: tam + "px", color: cor, ...extra });
}
