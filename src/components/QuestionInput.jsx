import { C, SECTIONS } from "../config/constants";
import { MathInput } from "./MathInput";

const field = { width: "100%", padding: "13px 16px", border: `2px solid ${C.bdr}`, borderRadius: 8, fontSize: 20, outline: "none", background: "#fff", color: "#1e293b" };

export function QuestionInput({ q, a, onUpdate, onSubmit, canSubmit }) {
  const enter = () => canSubmit && onSubmit();

  if (q.type === "expression") {
    return <MathInput value={a.input} subject={q.subject} onChange={input => onUpdate({ input })} onEnter={enter} />;
  }

  if (q.type === "number" || q.type === "twonumber") {
    const fields = q.type === "number"
      ? [{ key: "input", label: q.label, suffix: q.suffix }]
      : q.labels.map((label, i) => ({ key: i === 0 ? "input" : "input2", label, suffix: q.suffixes?.[i] }));
    return (
      <div style={{ display: "flex", flexDirection: "column", gap: 12, marginBottom: 18 }}>
        {fields.map(({ key, label, suffix }) => (
          <label key={key} style={{ display: "block", fontSize: 18, fontWeight: 600, color: "#334155" }}>
            {label}
            <span style={{ display: "flex", alignItems: "center", gap: 10, marginTop: 4 }}>
              <input type="text" inputMode="decimal" autoComplete="off" value={a[key]}
                onChange={e => onUpdate({ [key]: e.target.value })}
                onKeyDown={e => e.key === "Enter" && enter()}
                placeholder="Enter your answer…" style={field} />
              {suffix && <span>{suffix}</span>}
            </span>
          </label>
        ))}
      </div>
    );
  }

  if (q.type === "choice") {
    const { color, tint } = SECTIONS[q.sec];
    return (
      <div style={{ display: "flex", flexDirection: "column", gap: 10, marginBottom: 18 }}>
        <p style={{ margin: 0, fontSize: 18, fontWeight: 700, color }}>Choose the correct answer:</p>
        {q.options.map((opt, i) => {
          const chosen = a.selected === opt;
          return (
            <button key={opt} type="button" aria-pressed={chosen} onClick={() => onUpdate({ selected: opt })}
              style={{ padding: "12px 16px", textAlign: "left", fontSize: 17, border: `2px solid ${chosen ? color : C.bdr}`, background: chosen ? tint : "#fff", color: chosen ? color : "#334155", fontWeight: chosen ? 600 : 400 }}>
              {String.fromCharCode(97 + i)}) {opt}
            </button>
          );
        })}
      </div>
    );
  }



  return null;
}
