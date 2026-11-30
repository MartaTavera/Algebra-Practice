import { describe, it, expect } from "vitest";
import { questions } from "../data/questions";
import { SECTIONS } from "../config/constants";
import { checkAnswer, parseNumber } from "./answerChecker";
import { parse, evaluate } from "./expression";
import { initAnswer, retryAnswer, isScored, scoreOf, canSubmit } from "./quizState";

const byId = id => questions.find(q => q.id === id);
const answerFor = (q, value = q.answer) => ({
  ...initAnswer(),
  ...(q.type === "choice" ? { selected: value }
    : q.type === "twonumber" ? { input: String(value[0]), input2: String(value[1]) }
      : { input: String(value) }),
});

describe("question data", () => {
  it("has 19 questions with unique ids and a known section", () => {
    expect(questions).toHaveLength(19);
    expect(new Set(questions.map(q => q.id)).size).toBe(19);
    questions.forEach(q => expect(SECTIONS).toHaveProperty(q.sec));
  });

  it.each(questions)("$id accepts its own model answer", q => {
    const a = answerFor(q);
    expect(canSubmit(q, a)).toBe(true);
    expect(checkAnswer(q, a).correct).toBe(true);
    for (const key of ["text", "hint", "explanation", "displayAnswer", "answerText"]) expect(q[key]).toBeTruthy();
  });

  it.each(questions.filter(q => q.source))("$id rejects the question retyped", q => {
    const outcome = checkAnswer(q, answerFor(q, q.source));
    expect(outcome.correct).toBe(false);
    expect(outcome.feedback).toMatch(/expand/);
  });

  // Independent check of the maths: substitute the answer back into the original formula.
  it.each(questions.filter(q => q.check))("$id rearrangement satisfies the original formula", q => {
    const [left, right] = q.check.map(parse);
    const subject = q.subject.toLowerCase();
    for (const n of [2, 7, 13]) {
      const values = { y: n + 20, n, w: n + 5, a: n + 1 };
      values[subject] = evaluate(parse(q.answer), values);
      expect(evaluate(left, values)).toBeCloseTo(evaluate(right, values), 8);
    }
  });

  it("worded problem answers satisfy the stated totals", () => {
    expect(5 * (byId("E1").answer[0] + 3)).toBe(40);
    const [x2, length] = byId("E2").answer;
    expect(2 * (length + x2)).toBe(32);
    const x3 = byId("E3").answer[0];
    expect(x3 + 2 * x3 + 60).toBe(180);
    const x4 = byId("E4").answer[0];
    expect(x4 + 2 * x4 + (x4 + 20) + 100).toBe(360);
  });
});

describe("answer checking", () => {
  it("accepts the subject being retyped", () => {
    expect(checkAnswer(byId("A2"), answerFor(byId("A2"), "x = (y-5)/3")).correct).toBe(true);
  });
  it("rejects the subject appearing on the right-hand side", () => {
    expect(checkAnswer(byId("A1"), answerFor(byId("A1"), "y + 4 + x - x")).correct).toBe(false);
  });
  it("rejects a missing bracket", () => {
    expect(checkAnswer(byId("A2"), answerFor(byId("A2"), "y - 5/3")).correct).toBe(false);
  });
  it("reads numbers strictly", () => {
    expect(parseNumber("40°")).toBe(40);
    expect(parseNumber("8abc")).toBeNaN();
    expect(parseNumber("")).toBeNaN();
  });
  it("needs both parts of a two-part answer", () => {
    expect(checkAnswer(byId("E1"), answerFor(byId("E1"), [5, 9])).correct).toBe(false);
  });
});

describe("scoring", () => {
  const correct = { ...initAnswer(), submitted: true, correct: true };

  it("counts a correct answer", () => expect(scoreOf([correct, initAnswer()])).toBe(1));

  it("gives no score once the answer has been revealed, even after Try Again", () => {
    const wrong = { ...initAnswer(), submitted: true, revealed: true };
    const retried = { ...retryAnswer(wrong), submitted: true, correct: true };
    expect(retried.revealed).toBe(true);
    expect(isScored(retried)).toBe(false);
    expect(isScored({ ...retryAnswer(retryAnswer(retried)), submitted: true, correct: true })).toBe(false);
  });

  it("clears the typed answer on retry", () => {
    expect(retryAnswer({ ...correct, input: "1", input2: "2" })).toEqual(initAnswer());
  });
});
