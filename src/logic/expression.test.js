import { describe, it, expect } from "vitest";
import { parse, equivalent, isExpanded } from "./expression";

const same = (a, b) => equivalent(parse(a), parse(b));

describe("parse and equivalent", () => {
  it.each([
    ["(w-c)/4", "w/4 - c/4"],
    ["n(w − 2)", "nw - 2n"],
    ["√(A/π)", "sqrt(a / pi)"],
    ["x² + 5x + 6", "6 + 5x + x^2"],
    ["2xy", "2*x*y"],
    ["-x^2", "0 - x*x"],
    ["Y + 4", "y+4"],
  ])("%s equals %s", (a, b) => expect(same(a, b)).toBe(true));

  it.each([
    ["y - 5/3", "(y-5)/3"],
    ["x^2 + 5x - 6", "x^2 + 5x + 6"],
    ["√A/π", "√(A/π)"],
    ["cw", "c + w"],
  ])("%s does not equal %s", (a, b) => expect(same(a, b)).toBe(false));

  it.each(["", "2 +", "(x + 1", "x2", "x = 3", "5x & 2", "√", "1..2"])("rejects %j", input => {
    expect(() => parse(input)).toThrow();
  });
});

describe("isExpanded", () => {
  it.each(["6a+12", "x^2+5x+6", "-12a - 2", "18a² + 24a", "5xy - x"])("accepts %s", e => {
    expect(isExpanded(parse(e))).toBe(true);
  });
  it.each(["3(2a+4)", "(x+3)(x+2)", "x^2+2x+3x+6", "2d+12d+8", "x*x+5x+6", "3*2a+12", "-(x-3)", "(x+1)^2"])("rejects %s", e => {
    expect(isExpanded(parse(e))).toBe(false);
  });
});
