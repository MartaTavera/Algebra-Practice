import { C } from "../config/constants";

export function FeedbackBox({ correct, revealed, feedback, explanation, showExplanation }) {
  return (
    <div role="status" style={{ background: correct ? "#f0fdf4" : "#fef2f2", border: `2px solid ${correct ? "#86efac" : "#fca5a5"}`, borderRadius: 10, padding: 16, marginBottom: 18 }}>
      <div style={{ fontSize: 20, fontWeight: 700, color: correct ? C.ok : C.err, marginBottom: 6 }}>
        {correct ? "✓ Correct!" : "✗ Not quite"}
      </div>
      {feedback && <p style={{ margin: "0 0 6px", color: "#334155", fontSize: 15 }}>{feedback}</p>}
      {revealed && <p style={{ margin: "0 0 6px", color: C.neu, fontSize: 14 }}>The answer was shown, so this question does not score.</p>}
      {showExplanation && (
        <p style={{ margin: 0, color: "#334155", fontSize: 16, lineHeight: 1.65, whiteSpace: "pre-line" }}
          dangerouslySetInnerHTML={{ __html: explanation }} />
      )}
    </div>
  );
}
