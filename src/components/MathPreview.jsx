import { parse } from "../logic/expression";
import { stripSubject } from "../logic/answerChecker";

// Renders a parsed expression as maths. Pupil input is only ever rendered through React, never as HTML.
const PRECEDENCE = { "+": 1, "-": 1, neg: 2, "*": 3 };

function render(node, minimum = 0) {
  const body = (() => {
    switch (node.type) {
      case "num": return node.value;
      case "var": return <i>{node.label}</i>;
      case "pi": return "π";
      case "neg": return <>−{render(node.arg, 3)}</>;
      case "√": return <>√<span style={{ borderTop: "1.5px solid currentColor", padding: "0 2px" }}>{render(node.arg)}</span></>;
      case "^": return <>{render(node.left, 4)}<sup>{render(node.right)}</sup></>;
      case "/": return <span className="frac"><span className="num">{render(node.left)}</span><span className="denom">{render(node.right)}</span></span>;
      case "*": return <>{render(node.left, 3)}{node.right.type === "num" ? " × " : ""}{render(node.right, 3)}</>;
      default: return <>{render(node.left, 1)} {node.type === "-" ? "−" : "+"} {render(node.right, 2)}</>;
    }
  })();
  return (PRECEDENCE[node.type] ?? 9) < minimum ? <>({body})</> : body;
}

export function MathPreview({ input, subject }) {
  const text = stripSubject(input, subject);
  if (!text) return null;
  let tree = null;
  let error = "";
  try { tree = parse(text); } catch (e) { error = e.message; }
  const content = tree
    ? <>{subject && <><i>{subject}</i> = </>}{render(tree)}</>
    : <span style={{ fontSize: 14, color: "#b45309" }}>{error}</span>;
  return <div aria-live="polite" style={{ marginTop: 10, fontSize: 22, color: "#1e293b", minHeight: 34 }}>{content}</div>;
}
