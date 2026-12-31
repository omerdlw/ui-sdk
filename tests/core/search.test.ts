import { expect, test } from "vitest";

import { matching } from "../../src/core/search";

const found = (texts: readonly string[], query: string) => {
  const on = matching(texts, query);
  return texts.filter((_, at) => on[at]);
};

test("nothing typed, or only spaces, finds everything", () => {
  expect(matching(["a", "b"], "")).toEqual([true, true]);
  expect(matching(["a", "b"], "  ")).toEqual([true, true]);
});

test("every word has to be there, in any order", () => {
  const texts = ["United Kingdom", "United States", "Kingdom"];
  expect(found(texts, "king uni")).toEqual(["United Kingdom"]);
});

test("case, accents and the Turkish i do not matter, either way", () => {
  for (const query of ["istanbul", "İSTANBUL", "ıstanbul", "Istanbul"])
    expect(found(["İstanbul", "Ankara"], query)).toEqual(["İstanbul"]);
  expect(found(["Isparta"], "ısparta")).toEqual(["Isparta"]);
  expect(found(["Şişli", "Müller"], "sis")).toEqual(["Şişli"]);
  expect(found(["Muller"], "mü")).toEqual(["Muller"]);
});
