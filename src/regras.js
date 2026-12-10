// Regras de mesa da Maré Negra. Os números vêm da Forja (o jogo de texto em Java).
// Nada aqui conhece o Phaser: dá para testar sozinho.

export const KRAKEN_VIDA = 30;
export const VIDA_MAX = 100;
const PRECO_RUM = 5;
const BONUS_CONHECIMENTO = 7;

export function rolar(lados, rng = Math.random) {
  return Math.floor(rng() * lados) + 1;
}

export function novoCapitao(nome) {
  const limpo = (nome ?? "").trim();
  return { nome: limpo || "Capitão", vida: 20, ouro: 50, astucia: 3, bau: [] };
}

export function beberRum(cap) {
  if (cap.vida >= VIDA_MAX) {
    return { cap: { ...cap }, msg: "Você já está inteiro, marujo. Guarde o ouro." };
  }
  if (cap.ouro < PRECO_RUM) {
    return { cap: { ...cap }, msg: "Que pena, marujo. Sem ouro, sem rum!" };
  }
  const vida = Math.min(VIDA_MAX, cap.vida + 5);
  return { cap: { ...cap, ouro: cap.ouro - PRECO_RUM, vida }, msg: "O rum desce queimando. Vida +5." };
}

export function ataqueJogador(rng = Math.random) {
  const d20 = rolar(20, rng);
  const total = d20 + BONUS_CONHECIMENTO;
  const acertou = total >= 15;
  const dano = acertou ? rolar(8, rng) : 0;
  return { d20, total, acertou, dano };
}

export function ataqueKraken(defendeu, rng = Math.random) {
  const d20 = rolar(20, rng);
  const acertou = d20 >= (defendeu ? 14 : 10);
  const dano = acertou ? rolar(6, rng) : 0;
  return { d20, acertou, dano };
}

export function tentarFuga(astucia, rng = Math.random) {
  const d20 = rolar(20, rng);
  const total = d20 + astucia;
  return { d20, total, fugiu: total >= 12 };
}
