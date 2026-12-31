import { expect, test } from "vitest";

import { cleanedNumber, numbersOf } from "../../src/core";

test("each language is written and read its own way", () => {
  const turkish = numbersOf("tr");
  expect(turkish.format(1250.5)).toBe("1.250,5");
  expect(turkish.plain(1250.5)).toBe("1250,5");
  expect(turkish.parse("1.250,5")).toBe(1250.5);
  expect(numbersOf("en").parse("1,250.5")).toBe(1250.5);
  const arabic = numbersOf("ar-EG");
  expect(arabic.parse(arabic.format(1250.5))).toBe(1250.5);
});

test("a point is a decimal sign unless it can only part thousands", () => {
  const { parse } = numbersOf("tr");
  expect(parse("1.5")).toBe(1.5);
  expect(parse("1.250")).toBe(1250);
  expect(parse("1.250.000")).toBe(1250000);
  expect(numbersOf("en").parse("1.250,50 TL")).toBe(1250.5);
  expect(numbersOf("en").parse("1.250")).toBe(1.25);
});

test("empty is null, and half a number is not one yet", () => {
  const { parse } = numbersOf("en");
  expect(parse("")).toBeNull();
  expect(parse("-")).toBeUndefined();
  expect(parse(".")).toBeUndefined();
  expect(parse("-5")).toBe(-5);
  expect(parse("−.5")).toBe(-0.5);
  expect(parse("12.")).toBe(12);
});

test("what is held is what is shown", () => {
  const money = numbersOf("tr", { currency: "TRY", style: "currency" });
  expect(money.format(1250.5)).toBe("₺1.250,50");
  expect(money.parse("12,349")).toBe(12.35);
  expect(money.parse("1,005")).toBe(1.01);
  const percent = numbersOf("en", { style: "percent" });
  expect(percent.format(0.29)).toBe("29%");
  expect(percent.plain(0.29)).toBe("29");
  expect(percent.parse("29%")).toBe(0.29);
  expect(numbersOf("en", { maximumFractionDigits: 0 }).parse("1.6")).toBe(2);
});

test("pasted text loses its unit and keeps its sign", () => {
  expect(cleanedNumber("₺ -1.250,50 TL")).toBe("-1.250,50");
  expect(cleanedNumber("10-20")).toBe("1020");
});
