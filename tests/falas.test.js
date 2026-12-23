import { describe, it, expect } from "vitest";
import { conversasDoMomento, sortearFala } from "../src/sistemas/Falas.js";
import { FALAS } from "../src/historia.js";

const falas = { comeco: ["c1", "c2"], favor: ["f1"], tentaculo: ["t1"], derrota: ["d1"] };

describe("conversasDoMomento", () => {
  it("no começo usa as falas de sempre", () => {
    expect(conversasDoMomento(falas, {})).toEqual(["c1", "c2"]);
  });
  it("vencer o tentáculo ou perder troca as falas", () => {
    expect(conversasDoMomento(falas, { tentaculo: true })).toEqual(["t1"]);
    expect(conversasDoMomento(falas, { derrota: true })).toEqual(["d1"]);
  });
  it("quem venceu o tentáculo e perdeu para o Kraken ouve sobre os dois", () => {
    expect(conversasDoMomento(falas, { tentaculo: true, derrota: true })).toEqual(["d1", "t1"]);
  });
  it("quem recebeu ajuda também se lembra do favor", () => {
    expect(conversasDoMomento(falas, {}, true)).toEqual(["c1", "c2", "f1"]);
    expect(conversasDoMomento(falas, { tentaculo: true }, true)).toEqual(["t1", "f1"]);
  });
});

describe("sortearFala", () => {
  it("não repete a mesma conversa duas vezes seguidas", () => {
    const primeira = sortearFala(falas, {}, false, () => 0);
    expect(sortearFala(falas, {}, false, () => 0)).not.toBe(primeira);
  });
  it("repete quando só existe uma conversa", () => {
    const so = { comeco: ["x"] };
    expect([sortearFala(so, {}), sortearFala(so, {})]).toEqual(["x", "x"]);
  });
});

describe("falas da historia.js", () => {
  it.each(["garcom", "bebado", "pescador", "vigia", "anneDepois", "barbacinzaDepois"])("%s tem falas completas em todos os momentos", (quem) => {
    for (const momento of ["comeco", "tentaculo", "derrota"]) {
      expect(FALAS[quem][momento].length).toBeGreaterThan(0);
      for (const conversa of FALAS[quem][momento]) for (const fala of conversa) {
        expect(fala.quem && fala.retrato && fala.texto).toBeTruthy();
      }
    }
  });
});
