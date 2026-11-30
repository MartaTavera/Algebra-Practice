import { parse, equivalent, isExpanded, variablesOf } from "./expression";

const result = (correct, userDisplay, feedback = "") => ({ correct, userDisplay, feedback });

export function parseNumber(value) {
  const cleaned = String(value ?? "").replace(/[£°\s]/g, "").replace(/−/g, "-");
  return /^-?(\d+(\.\d+)?|\.\d+)$/.test(cleaned) ? Number(cleaned) : NaN;
}

const sameNumber = (value, expected) => Math.abs(parseNumber(value) - expected) < 1e-9;

// Allows the pupil to retype the subject, e.g. "x = y - 7".
export function stripSubject(input, subject) {
  const text = String(input ?? "").trim();
  return subject ? text.replace(new RegExp(`^${subject}\\s*=`, "i"), "").trim() : text;
}

function checkExpression(q, a) {
  const text = stripSubject(a.input, q.subject);
  const shown = q.subject ? `${q.subject} = ${text}` : text;
  let tree;
  try { tree = parse(text); } catch (e) { return result(false, shown, e.message); }
  if (q.subject && variablesOf(tree).has(q.subject.toLowerCase()))
    return result(false, shown, `${q.subject} should only appear on the left-hand side.`);
  if (!equivalent(tree, parse(q.answer))) return result(false, shown);
  if (q.form === "expanded" && !isExpanded(tree))
    return result(false, shown, "That has the right value, but expand all brackets and collect the like terms.");
  return result(true, shown);
}

export function checkAnswer(q, a) {
  switch (q.type) {
    case "expression":
      return checkExpression(q, a);
    case "number":
      return result(sameNumber(a.input, q.answer), String(a.input).trim());
    case "twonumber":
      return result(
        sameNumber(a.input, q.answer[0]) && sameNumber(a.input2, q.answer[1]),
        `${String(a.input).trim()}, ${String(a.input2).trim()}`,
      );
    case "choice":
      return result(a.selected === q.answer, a.selected ?? "");
    default:
      throw new Error(`Unknown question type: ${q.type}`);
  }
}
