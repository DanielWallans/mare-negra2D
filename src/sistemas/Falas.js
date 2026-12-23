// Escolhe o que cada personagem diz, conforme o que já aconteceu na história.
// Não conhece o Phaser: são funções puras, testadas em tests/falas.test.js.
//
// Cada personagem tem listas de conversas em historia.js:
//   comeco     antes de acontecer algo importante
//   favor      depois que você ajudou essa pessoa (só Rosa e Tomé)
//   tentaculo  depois de vencer o tentáculo do píer
//   derrota    depois de perder uma luta (vale até vencer o tentáculo)

// Junta as conversas que combinam com o momento (f são as flags do jogo).
export function conversasDoMomento(falas, f = {}, ajudou = false) {
  const lista = [];
  if (f.derrota) lista.push(...(falas.derrota ?? []));
  if (f.tentaculo) lista.push(...(falas.tentaculo ?? []));
  if (!lista.length) lista.push(...falas.comeco);
  if (ajudou) lista.push(...(falas.favor ?? []));
  return lista;
}

// Guarda a última conversa de cada personagem, para não repetir duas vezes seguidas.
const ultima = new Map();

export function sortearFala(falas, f, ajudou = false, rng = Math.random) {
  const todas = conversasDoMomento(falas, f, ajudou);
  const novas = todas.filter((c) => c !== ultima.get(falas));
  const lista = novas.length ? novas : todas;
  const escolhida = lista[Math.floor(rng() * lista.length)];
  ultima.set(falas, escolhida);
  return escolhida;
}
