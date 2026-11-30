import { useState } from "react";
import html2canvas from "html2canvas";
import { C, QUIZ_TITLE } from "../config/constants";
import { isScored } from "../logic/quizState";

export function EmailPanel({ score, total, answers, questions, resultsRef }) {
  const [name, setName]           = useState("");
  const [sent, setSent]           = useState(false);
  const [sending, setSending]     = useState(false);
  const [statusMsg, setStatusMsg] = useState("Submit");
  const [err, setErr]             = useState("");

  const stripHtml = str => String(str).replace(/<[^>]+>/g, "");

  const send = async () => {
    if (!name.trim()) { setErr("Please enter your name."); return; }
    setSending(true); setErr(""); setStatusMsg("Capturing results…");

    const rows = questions.map((q, i) => {
      const a = answers[i];
      return `${q.id.padEnd(4)} | ${isScored(a) ? "✓" : "✗"} | ${stripHtml(q.text).slice(0, 55).padEnd(55)} | Your: ${(a.userDisplay || "—").padEnd(12)} | Answer: ${q.answerText}`;
    }).join("\n");

    const results = `${QUIZ_TITLE}\nName: ${name.trim()}\nScore: ${score}/${total} (${Math.round(score / total * 100)}%)\n\n${"─".repeat(100)}\n${rows}`;

    let nameHeader = null;

    try {
      const formData = new FormData();
      formData.append("name", name.trim());
      formData.append("results", results);

      if (resultsRef?.current) {
        // Temporarily insert a name heading so it's captured in the screenshot
        nameHeader = document.createElement("div");
        nameHeader.textContent = `Name: ${name.trim()}`;
        nameHeader.style.cssText = "text-align:center;font-size:20px;font-weight:700;color:#1e293b;margin-bottom:14px;";
        resultsRef.current.insertBefore(nameHeader, resultsRef.current.firstChild);

        const canvas = await html2canvas(resultsRef.current, { backgroundColor: "#ffffff", scale: 3 });
        const blob = await new Promise(resolve => canvas.toBlob(resolve, "image/png"));
        if (blob) formData.append("attachment", blob, "results.png");
      }

      formData.append("_captcha", "false");
      setStatusMsg("Sending…");

      const res = await fetch("https://formsubmit.co/martatavera@gmail.com", {
        method: "POST",
        body: formData,
      });
      if (res.ok) setSent(true);
      else { setErr(`Send failed (${res.status}). Please try again.`); }
    } catch {
      setErr("Network error. Please try again.");
    } finally {
      if (nameHeader) nameHeader.remove();   // always clean up, success or failure
    }

    setSending(false);
    setStatusMsg("Submit");
  };

  return (
    <div style={{ background: "#f8fafc", borderRadius: 10, padding: 18, marginBottom: 18, border: `1px solid ${C.bdr}` }}>
      <h3 style={{ margin: "0 0 8px", fontSize: 16 }}>📧 Send your results</h3>
      {sent ? (
        <p style={{ color: C.ok, fontWeight: 600, margin: 0 }}>✓ Results sent successfully!</p>
      ) : (
        <>
          <p style={{ fontSize: 13, color: C.neu, margin: "0 0 10px" }}>Enter your name and click Submit to send your results.</p>
          <div style={{ display: "flex", gap: 8 }}>
            <input
              type="text"
              placeholder="Your name…"
              value={name}
              onChange={e => setName(e.target.value)}
              onKeyDown={e => e.key === "Enter" && send()}
              style={{ flex: 1, padding: "10px 14px", border: `2px solid ${C.bdr}`, borderRadius: 7, fontSize: 15, outline: "none" }}
            />
            <button onClick={send} disabled={sending}
              style={{ background: C.pri, color: "#fff", border: "none", borderRadius: 7, padding: "10px 20px", fontWeight: 600, fontSize: 15, cursor: "pointer", opacity: sending ? 0.6 : 1, whiteSpace: "nowrap" }}>
              {sending ? statusMsg : "Submit"}
            </button>
          </div>
          {err && <p style={{ color: C.err, fontSize: 13, margin: "6px 0 0" }}>{err}</p>}
        </>
      )}
    </div>
  );
}