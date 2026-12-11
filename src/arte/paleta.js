// Paleta da Maré Negra: madeira quente, pedra fria, mar escuro.
export const P = {
  contorno: "#1c120c",
  sombra: "rgba(0,0,0,.28)",

  madeira0: "#2e1b10",
  madeira1: "#4a2c19",
  madeira2: "#5e3a22",
  madeira3: "#744a2c",
  madeira4: "#8d5c37",
  madeira5: "#a87245",

  parede0: "#2a1a12",
  parede1: "#3d261a",
  parede2: "#523424",
  parede3: "#664330",

  pedra0: "#55505c",
  pedra1: "#726c7a",
  pedra2: "#8a8494",
  pedra3: "#a8a2b0",
  pedra4: "#c4bfcb",

  agua0: "#174a66",
  agua1: "#215f80",
  agua2: "#2e7a9e",
  agua3: "#4a98bb",
  espuma: "#a9d6e5",

  areia0: "#8a7350",
  areia1: "#a68b5f",
  areia2: "#c2a674",

  pele0: "#9c6446",
  pele1: "#c88a62",
  pele2: "#e8b48a",
  pele3: "#f5cfa8",

  ouro0: "#8a5a14",
  ouro1: "#c98a22",
  ouro2: "#f0c04a",
  ouro3: "#fff0a0",

  vermelho0: "#6e2420",
  vermelho1: "#a33a30",
  vermelho2: "#bf4040",

  azul0: "#1c2a4e",
  azul1: "#2d4378",
  azul2: "#4565a8",

  verde0: "#1d3a26",
  verde1: "#2e5a3a",
  verde2: "#4a8a56",

  cinza0: "#3a3a3a",
  cinza1: "#6e6a66",
  cinza2: "#a29d96",
  cinza3: "#d6d0c6",

  branco: "#efe6d2",
  preto: "#141012",
  vidro: "#9fc4c9",
  luz: "#ffd27a",
};

// Gerador de números com semente: o "acaso" sai igual toda vez, então a arte não muda entre partidas.
export function semente(s) {
  let a = s >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
