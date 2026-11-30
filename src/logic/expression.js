// Small parser for the algebra pupils type, e.g. "(w - c)/4", "2x² + 11x + 12", "√(A/π)".
// Variables are single letters and are case-insensitive. "pi" and "π" mean π.

const REPLACEMENTS = [[/[−–]/g, "-"], [/×/g, "*"], [/÷/g, "/"], [/²/g, "^2"], [/³/g, "^3"], [/sqrt/gi, "√"], [/pi/gi, "π"]];

function tokenize(text) {
  const src = REPLACEMENTS.reduce((s, [from, to]) => s.replace(from, to), String(text));
  const tokens = [];
  const pattern = /\s*(?:(\d+(?:\.\d+)?|\.\d+)|([a-zA-Z])|([-+*/^()√π]))/y;
  const end = src.trimEnd().length;
  while (pattern.lastIndex < end) {
    const m = pattern.exec(src);
    if (!m) throw new Error("That contains a symbol I don't understand.");
    if (m[1]) tokens.push({ type: "num", value: Number(m[1]) });
    else if (m[2]) tokens.push({ type: "var", name: m[2].toLowerCase(), label: m[2] });
    else if (m[3] === "π") tokens.push({ type: "pi" });
    else tokens.push({ type: m[3] });
  }
  return tokens;
}

export function parse(text) {
  const tokens = tokenize(text);
  let pos = 0;
  const peek = () => tokens[pos]?.type;
  const next = () => tokens[pos++];
  const fail = () => { throw new Error("That expression isn't complete yet."); };

  function expr() {
    let node = term();
    while (peek() === "+" || peek() === "-") node = { type: next().type, left: node, right: term() };
    return node;
  }
  function term() {
    let node = unary();
    for (;;) {
      if (peek() === "*" || peek() === "/") node = { type: next().type, left: node, right: unary() };
      // implicit multiplication: 2x, ab, 3(x+1). A number may not follow, so "x2" is rejected.
      else if (["var", "pi", "(", "√"].includes(peek())) node = { type: "*", left: node, right: power() };
      else return node;
    }
  }
  function unary() {
    if (peek() === "-") { next(); return { type: "neg", arg: unary() }; }
    if (peek() === "+") { next(); return unary(); }
    return power();
  }
  function power() {
    const base = primary();
    if (peek() !== "^") return base;
    next();
    return { type: "^", left: base, right: unary() };
  }
  function primary() {
    const t = next();
    if (!t) fail();
    if (t.type === "num" || t.type === "var" || t.type === "pi") return t;
    if (t.type === "√") return { type: "√", arg: power() };
    if (t.type === "(") {
      const inner = expr();
      if (next()?.type !== ")") fail();
      return inner;
    }
    return fail();
  }

  const tree = expr();
  if (pos !== tokens.length) fail();
  return tree;
}

export function evaluate(node, values) {
  switch (node.type) {
    case "num": return node.value;
    case "pi": return Math.PI;
    case "var": return values[node.name];
    case "neg": return -evaluate(node.arg, values);
    case "√": return Math.sqrt(evaluate(node.arg, values));
    default: {
      const l = evaluate(node.left, values);
      const r = evaluate(node.right, values);
      if (node.type === "+") return l + r;
      if (node.type === "-") return l - r;
      if (node.type === "*") return l * r;
      if (node.type === "/") return l / r;
      return l ** r;
    }
  }
}

export function variablesOf(node, found = new Set()) {
  if (node.type === "var") found.add(node.name);
  for (const child of [node.arg, node.left, node.right]) if (child) variablesOf(child, found);
  return found;
}

// Compares two expression trees at many positive sample values (questions state letters are positive).
export function equivalent(given, expected) {
  const names = [...new Set([...variablesOf(given), ...variablesOf(expected)])];
  let seed = 7;
  const random = () => { seed = (seed * 48271) % 2147483647; return 0.5 + (seed / 2147483647) * 30; };
  let compared = 0;
  for (let i = 0; i < 200 && compared < 12; i++) {
    const values = Object.fromEntries(names.map(n => [n, random()]));
    const want = evaluate(expected, values);
    if (!Number.isFinite(want)) continue;
    const got = evaluate(given, values);
    if (!Number.isFinite(got) || Math.abs(got - want) > 1e-7 * Math.max(1, Math.abs(want))) return false;
    compared++;
  }
  return compared >= 6;
}

// A single term such as -8x or 18a². Returns its letters and powers, or null if it is not one simple term.
function monomialKey(node) {
  const powers = {};
  let numbers = 0;
  function walk(n) {
    if (n.type === "neg") return walk(n.arg);
    if (n.type === "*") return walk(n.left) && walk(n.right);
    if (n.type === "num") return ++numbers === 1;
    const isPower = n.type === "^" && n.left.type === "var" && n.right.type === "num";
    const name = isPower ? n.left.name : n.type === "var" ? n.name : null;
    if (!name || name in powers) return false;
    powers[name] = isPower ? n.right.value : 1;
    return true;
  }
  return walk(node) ? Object.keys(powers).sort().map(k => `${k}^${powers[k]}`).join(" ") : null;
}

// True when there are no brackets left to multiply out and all like terms are collected.
export function isExpanded(tree) {
  const terms = [];
  (function split(n) {
    if (n.type === "+" || n.type === "-") { split(n.left); split(n.right); }
    else terms.push(n);
  })(tree);
  const keys = terms.map(monomialKey);
  return keys.every(k => k !== null) && new Set(keys).size === keys.length;
}
