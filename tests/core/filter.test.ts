import { expect, test } from "vitest";

import { allows, cleaned } from "../../src/core/filter/filter";

test("a decimal holds one point or comma and nothing else", () => {
  for (const text of ["", "12", "12,", ",5", "12.50"])
    expect(allows("decimal", text)).toBe(true);
  for (const text of ["a", "1,2,3", "1.2,3", "-1", "1e5", " 1"])
    expect(allows("decimal", text)).toBe(false);
});

test("pasted text loses its unit, spaces and thousands", () => {
  expect(cleaned("decimal", " 1.250,50 TL")).toBe("1250,50");
  expect(cleaned("decimal", "$1,250.50")).toBe("1250.50");
  expect(cleaned("decimal", "12,5 kg")).toBe("12,5");
  expect(cleaned("digits", "+90 (212) 000")).toBe("90212000");
  expect(cleaned(/^[A-Z]*$/, " AB ")).toBe("AB");
});
