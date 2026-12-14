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

// Itens que as missões dão. Cada um ajuda na luta.
export const ARPAO = "Arpão do Tomé"; // +2 no ataque
export const AMULETO = "Amuleto de dente de tubarão"; // +2 de astúcia (fugir)

// Bônus total do ataque: o conhecimento do capitão (7) mais o arpão, se tiver.
export function bonusAtaque(cap) {
  return BONUS_CONHECIMENTO + (cap?.bau?.includes(ARPAO) ? 2 : 0);
}

// Coloca um item no baú (sem repetir). O amuleto também aumenta a astúcia.
export function ganharItem(cap, item) {
  if (cap.bau.includes(item)) return { ...cap, bau: [...cap.bau] };
  const novo = { ...cap, bau: [...cap.bau, item] };
  if (item === AMULETO) novo.astucia = cap.astucia + 2;
  return novo;
}

// A sopa da Rosa: +10 de vida, de graça, sem passar do máximo.
export function tomarSopa(cap) {
  return { ...cap, vida: Math.min(VIDA_MAX, cap.vida + 10) };
}

export function ataqueJogador(rng = Math.random, bonus = BONUS_CONHECIMENTO) {
  const d20 = rolar(20, rng);
  const total = d20 + bonus;
  const acertou = total >= 15;
  const dano = acertou ? rolar(8, rng) : 0;
  return { d20, total, acertou, dano };
}

// Os inimigos da Maré Negra. "acerta" é o número que o D20 precisa tirar para acertar o capitão.
export const INIMIGOS = {
  kraken: { nome: "Kraken da Maré Negra", vida: KRAKEN_VIDA, acerta: 10, acertaDefendendo: 14, dano: 6, ouro: 100 },
  tentaculo: { nome: "Tentáculo da Maré", vida: 12, acerta: 11, acertaDefendendo: 15, dano: 4, ouro: 15 },
};

// Ataque de qualquer inimigo: D20 para acertar, depois o dado de dano dele.
export function ataqueInimigo(inimigo, defendeu, rng = Math.random) {
  const d20 = rolar(20, rng);
  const precisa = defendeu ? inimigo.acertaDefendendo : inimigo.acerta;
  const acertou = d20 >= precisa;
  const dano = acertou ? rolar(inimigo.dano, rng) : 0;
  return { d20, precisa, acertou, dano };
}

export function ataqueKraken(defendeu, rng = Math.random) {
  return ataqueInimigo(INIMIGOS.kraken, defendeu, rng);
}

export function tentarFuga(astucia, rng = Math.random) {
  const d20 = rolar(20, rng);
  const total = d20 + astucia;
  return { d20, total, fugiu: total >= 12 };
}
