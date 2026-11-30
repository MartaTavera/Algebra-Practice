import { parse } from "./expression";
import { stripSubject } from "./answerChecker";

export const initAnswer = () => ({ input: "", input2: "", selected: null, skipped: false, submitted: false, correct: false, revealed: false, userDisplay: "", feedback: "" });

// A fresh attempt. "revealed" is deliberately kept: once the answer has been shown, the question cannot score.
export const retryAnswer = previous => ({ ...initAnswer(), revealed: previous.revealed });

export const isScored = a => a.correct && !a.revealed;

export const scoreOf = answers => answers.filter(isScored).length;

const filled = v => String(v ?? "").trim() !== "";

export function canSubmit(q, a) {
  switch (q.type) {
    case "expression":
      try { parse(stripSubject(a.input, q.subject)); return true; } catch { return false; }
    case "number": return filled(a.input);
    case "twonumber": return filled(a.input) && filled(a.input2);
    case "choice": return !!a.selected;
    default: return false;
  }
}
