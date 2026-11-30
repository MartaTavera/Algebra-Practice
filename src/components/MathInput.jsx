import { useRef } from "react";
import { C } from "../config/constants";
import { MathPreview } from "./MathPreview";

const KEYS = [
  { label: "x²", insert: "²", title: "squared" },
  { label: "√", insert: "√(", title: "square root" },
  { label: "π", insert: "π", title: "pi" },
  { label: "(", insert: "(", title: "open bracket" },
  { label: ")", insert: ")", title: "close bracket" },
  { label: "÷", insert: "/", title: "divide" },
];

export function MathInput({ value, subject, onChange, onEnter }) {
  const ref = useRef(null);

  const insert = text => {
    const el = ref.current;
    const start = el.selectionStart ?? value.length;
    const end = el.selectionEnd ?? value.length;
    onChange(value.slice(0, start) + text + value.slice(end));
    requestAnimationFrame(() => { el.focus(); el.setSelectionRange(start + text.length, start + text.length); });
  };

  return (
    <div style={{ marginBottom: 18 }}>
      <div style={{ display: "flex", alignItems: "center", border: `2px solid ${C.bdr}`, borderRadius: 8, overflow: "hidden", background: "#fff" }}>
        {subject && <span style={{ padding: "0 4px 0 16px", fontSize: 20, color: "#1e293b", whiteSpace: "nowrap" }}><i>{subject}</i> =</span>}
        <input
          ref={ref}
          type="text"
          value={value}
          aria-label="Your answer"
          autoComplete="off"
          autoCapitalize="off"
          spellCheck="false"
          onChange={e => onChange(e.target.value)}
          onKeyDown={e => e.key === "Enter" && onEnter()}
          placeholder="Type your answer…"
          style={{ flex: 1, minWidth: 0, padding: "13px 10px", border: "none", fontSize: 20, outline: "none", background: "#fff", color: "#1e293b" }}
        />
      </div>
      <div style={{ display: "flex", gap: 8, marginTop: 8, flexWrap: "wrap" }}>
        {KEYS.map(k => (
          <button key={k.label} type="button" title={k.title} onClick={() => insert(k.insert)}
            style={{ minWidth: 48, padding: "6px 12px", fontSize: 18, background: "#fff", color: "#334155", border: `2px solid ${C.bdr}` }}>
            {k.label}
          </button>
        ))}
      </div>
      <MathPreview input={value} subject={subject} />
    </div>
  );
}
