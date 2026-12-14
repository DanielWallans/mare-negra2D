import { describe, it, expect } from "vitest";
import { rolar, novoCapitao, beberRum, ataqueJogador, ataqueKraken, tentarFuga, KRAKEN_VIDA, bonusAtaque, ganharItem, tomarSopa, ARPAO, AMULETO, INIMIGOS, ataqueInimigo } from "../src/regras.js";

// rng que devolve, em ordem, os valores que fazem o dado cair nos números pedidos
const dados = (lados, ...faces) => {
  const fila = faces.map((f, i) => (f - 1) / (Array.isArray(lados) ? lados[i] : lados));
  return () => fila.shift();
};

describe("rolar", () => {
  it("vai de 1 até o número de lados", () => {
    expect(rolar(20, () => 0)).toBe(1);
    expect(rolar(20, () => 0.999)).toBe(20);
  });
});

describe("novoCapitao", () => {
  it("começa com os números da Forja", () => {
    const c = novoCapitao("Daniel");
    expect(c).toMatchObject({ nome: "Daniel", vida: 20, ouro: 50, astucia: 3, bau: [] });
  });
  it("nome vazio vira Capitão", () => {
    expect(novoCapitao("   ").nome).toBe("Capitão");
  });
});

describe("beberRum", () => {
  it("cura 5, cobra 5 e para no 100", () => {
    const { cap } = beberRum({ vida: 98, ouro: 10 });
    expect(cap).toMatchObject({ vida: 100, ouro: 5 });
  });
  it("recusa sem cobrar quem já está inteiro", () => {
    const { cap } = beberRum({ vida: 100, ouro: 10 });
    expect(cap).toMatchObject({ vida: 100, ouro: 10 });
  });
  it("sem ouro, nada muda", () => {
    const { cap } = beberRum({ vida: 50, ouro: 4 });
    expect(cap).toMatchObject({ vida: 50, ouro: 4 });
  });
  it("não altera o objeto original", () => {
    const antes = { vida: 50, ouro: 10 };
    beberRum(antes);
    expect(antes).toEqual({ vida: 50, ouro: 10 });
  });
});

describe("ataqueJogador", () => {
  it("D20 8 + 7 = 15 acerta e rola D8", () => {
    const r = ataqueJogador(dados([20, 8], 8, 6));
    expect(r).toMatchObject({ d20: 8, total: 15, acertou: true, dano: 6 });
  });
  it("D20 7 erra", () => {
    const r = ataqueJogador(dados(20, 7));
    expect(r).toMatchObject({ d20: 7, acertou: false, dano: 0 });
  });
});

describe("ataqueKraken", () => {
  it("sem defesa, 10 acerta", () => {
    expect(ataqueKraken(false, dados([20, 6], 10, 4))).toMatchObject({ acertou: true, dano: 4 });
  });
  it("defendendo, 13 erra e 14 acerta", () => {
    expect(ataqueKraken(true, dados(20, 13)).acertou).toBe(false);
    expect(ataqueKraken(true, dados([20, 6], 14, 2)).acertou).toBe(true);
  });
});

describe("tentarFuga", () => {
  it("D20 + astúcia >= 12 foge", () => {
    expect(tentarFuga(3, dados(20, 9)).fugiu).toBe(true);
    expect(tentarFuga(3, dados(20, 8)).fugiu).toBe(false);
  });
});

it("Kraken tem 30 de vida", () => {
  expect(KRAKEN_VIDA).toBe(30);
});

describe("itens das missões", () => {
  it("sem arpão o bônus é 7, com arpão é 9", () => {
    expect(bonusAtaque(novoCapitao("A"))).toBe(7);
    expect(bonusAtaque(ganharItem(novoCapitao("A"), ARPAO))).toBe(9);
  });
  it("com o arpão, D20 6 já acerta (6 + 9 = 15)", () => {
    expect(ataqueJogador(dados([20, 8], 6, 3), 9)).toMatchObject({ total: 15, acertou: true });
  });
  it("o amuleto dá +2 de astúcia uma vez só", () => {
    const c = ganharItem(ganharItem(novoCapitao("A"), AMULETO), AMULETO);
    expect(c.astucia).toBe(5);
    expect(c.bau).toEqual([AMULETO]);
  });
  it("a sopa cura 10 sem passar de 100", () => {
    expect(tomarSopa({ vida: 20 }).vida).toBe(30);
    expect(tomarSopa({ vida: 95 }).vida).toBe(100);
  });
});

describe("tentáculo (a luta menor)", () => {
  const tent = INIMIGOS.tentaculo;
  it("é mais fraco que o Kraken", () => {
    expect(tent.vida).toBeLessThan(INIMIGOS.kraken.vida);
    expect(tent.dano).toBeLessThan(INIMIGOS.kraken.dano);
  });
  it("sem defesa precisa de 8, defendendo precisa de 13", () => {
    expect(ataqueInimigo(tent, false, dados(20, 7)).acertou).toBe(false);
    expect(ataqueInimigo(tent, false, dados([20, 4], 8, 3))).toMatchObject({ acertou: true, dano: 3 });
    expect(ataqueInimigo(tent, true, dados(20, 12)).acertou).toBe(false);
    expect(ataqueInimigo(tent, true, dados([20, 4], 13, 1)).acertou).toBe(true);
  });
});
