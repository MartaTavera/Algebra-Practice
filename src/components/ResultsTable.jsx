import { C, SECTIONS } from "../config/constants";
import { isScored } from "../logic/quizState";

const cell = { padding: "8px 10px", border: `1px solid ${C.bdr}` };

export function ResultsTable({ questions, answers, sec }) {
  const { title, color } = SECTIONS[sec];

  return (
    <div style={{ marginBottom: 24 }}>
      <h3 style={{ color, margin: "0 0 10px", fontSize: 16 }}>Section {sec} — {title}</h3>
      <div style={{ overflowX: "auto" }}>
        <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 14, minWidth: 400, background: "#fff", color: "#334155" }}>
          <thead>
            <tr style={{ background: "#f1f5f9" }}>
              {["Q", "✓/✗", "Your Answer", "Correct Answer"].map(h => (
                <th key={h} style={{ ...cell, textAlign: "left", fontSize: 13, whiteSpace: "nowrap" }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {questions.map((q, i) => {
              if (q.sec !== sec) return null;
              const a = answers[i];
              const scored = isScored(a);
              const attempted = a.userDisplay && !a.skipped;
              return (
                <tr key={q.id} style={{ background: scored ? "#f0fdf4" : attempted ? "#fef2f2" : "#fff" }}>
                  <td style={{ ...cell, fontWeight: 700, color }}>{q.id}</td>
                  <td style={{ ...cell, fontWeight: 700, color: scored ? C.ok : C.err, textAlign: "center" }}>{scored ? "✓" : "✗"}</td>
                  <td style={{ ...cell, color: attempted ? "#334155" : C.neu }}>
                    {a.userDisplay || "—"}
                    {a.revealed && <div style={{ fontSize: 12, color: C.neu }}>answer shown</div>}
                  </td>
                  <td style={{ ...cell, color: C.ok, fontWeight: 600 }} dangerouslySetInnerHTML={{ __html: q.displayAnswer }} />
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
