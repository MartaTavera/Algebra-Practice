import { useState, useRef } from "react";
import { C, QUIZ_TITLE, SECTIONS } from "./config/constants";
import { questions } from "./data/questions";
import { checkAnswer } from "./logic/answerChecker";
import { canSubmit as isReady, initAnswer, retryAnswer, scoreOf, isScored } from "./logic/quizState";
import { Diagram } from "./components/Diagram";
import { ProgressBar } from "./components/ProgressBar";
import { HintBox } from "./components/HintBox";
import { FeedbackBox } from "./components/FeedbackBox";
import { QuestionInput } from "./components/QuestionInput";
import { ResultsTable } from "./components/ResultsTable";
import { EmailPanel } from "./components/EmailPanel";

const secondary = { padding: "13px 16px", background: "#fff", color: C.neu, border: `2px solid ${C.bdr}`, borderRadius: 8, fontSize: 15, cursor: "pointer" };

export default function Quiz() {
  const [answers, setAnswers] = useState(() => questions.map(initAnswer));
  const [current, setCurrent] = useState(0);
  const [finished, setFinished] = useState(false);
  const [showHint, setShowHint] = useState(false);
  const resultsRef = useRef(null);
  const q = questions[current];
  const a = answers[current];
  const section = SECTIONS[q.sec];
  const sc = section.color;
  const upd = patch => setAnswers(prev => prev.map((x, i) => i === current ? { ...x, ...patch } : x));

  const canSubmit = isReady(q, a);
  const handleSubmit = () => upd({ submitted: true, ...checkAnswer(q, a) });

  const goNext = () => { setShowHint(false); if (current + 1 >= questions.length) setFinished(true); else setCurrent(c => c + 1); };
  const goBack = () => {
    setShowHint(false);
    const prev = current - 1;
    if (answers[prev].skipped) setAnswers(all => all.map((x, i) => i === prev ? retryAnswer(x) : x));
    setCurrent(prev);
  };
  const retry = () => upd(retryAnswer(a));
  const skip = () => { upd({ submitted: true, correct: false, skipped: true, userDisplay: "(skipped)" }); goNext(); };
  const reset = () => { setAnswers(questions.map(initAnswer)); setCurrent(0); setFinished(false); setShowHint(false); };
  const reveal = () => upd({ revealed: true });
  const score = scoreOf(answers);
  const answered = answers.filter(x => x.submitted).length;

  // ── Results screen ──────────────────────────────────────────
  if (finished) {
    const pct = Math.round(score / questions.length * 100);
    return (
      <div style={{ minHeight: "100vh", width: "100%", background: C.bg, padding: "24px 16px", fontFamily: "system-ui,sans-serif" }}>
        <div style={{ maxWidth: 700, margin: "0 auto" }}>
          <div style={{ background: C.card, borderRadius: 16, padding: 32, boxShadow: "0 4px 24px rgba(0,0,0,0.08)", marginBottom: 20 }}>

            <div ref={resultsRef}>
              {/* Score summary */}
              <div style={{ textAlign: "center", paddingBottom: 20, borderBottom: `1px solid ${C.bdr}`, marginBottom: 20 }}>
                <div style={{ fontSize: 48 }}>{pct >= 80 ? "🌟" : pct >= 60 ? "👍" : "📚"}</div>
                <h1 style={{ color: C.pri, margin: "8px 0 4px", fontSize: 24 }}>{QUIZ_TITLE} complete!</h1>
                <div style={{ fontSize: 44, fontWeight: 700, color: pct >= 60 ? C.ok : C.err }}>{pct}%</div>
                <div style={{ color: "#334155", marginBottom: 10, fontSize: 16 }}>{score} / {questions.length} questions correct</div>
                <div style={{ display: "flex", gap: 10, justifyContent: "center", flexWrap: "wrap" }}>
                  {Object.entries(SECTIONS).map(([id, s]) => {
                    const inSection = answers.filter((_, i) => questions[i].sec === id);
                    return (
                      <span key={id} style={{ background: s.tint, color: s.color, padding: "4px 16px", borderRadius: 99, fontSize: 14, fontWeight: 600 }}>
                        {s.title}: {inSection.filter(isScored).length}/{inSection.length}
                      </span>
                    );
                  })}
                </div>
              </div>

              {Object.keys(SECTIONS).map(id => <ResultsTable key={id} questions={questions} answers={answers} sec={id} />)}
            </div>

            <EmailPanel score={score} total={questions.length} answers={answers} questions={questions} resultsRef={resultsRef} />

            <button onClick={reset}
              style={{ width: "100%", background: C.pri, color: "#fff", border: "none", borderRadius: 8, padding: "14px", fontSize: 16, fontWeight: 600, cursor: "pointer" }}>
              Try Again
            </button>
          </div>
        </div>
      </div>
    );
  }

  // ── Question screen ─────────────────────────────────────────
  return (
    <div style={{ minHeight: "100vh", width: "100%", background: C.bg, display: "flex", alignItems: "center", justifyContent: "center", padding: "32px 24px", fontFamily: "system-ui,sans-serif" }}>
      <div style={{ background: C.card, borderRadius: 16, padding: "clamp(20px, 6vw, 56px)", width: 780, maxWidth: "100%", minHeight: 560, boxShadow: "0 4px 24px rgba(0,0,0,0.08)", display: "flex", flexDirection: "column" }}>

        {/* Header */}
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 10, marginBottom: 12 }}>
          <span style={{ fontSize: 13, fontWeight: 700, color: sc, background: section.tint, borderRadius: 99, padding: "4px 12px" }}>
            SECTION {q.sec} – {section.title}
          </span>
          <span style={{ fontSize: 15, color: "#334155", whiteSpace: "nowrap" }}>Q{current + 1} / {questions.length}</span>
        </div>

        <ProgressBar current={current} total={questions.length} color={sc} />

        {/* Marks badge */}
        <div style={{ display: "flex", gap: 8, marginBottom: 14, flexWrap: "wrap" }}>
          <span style={{ background: section.tint, color: sc, borderRadius: 99, padding: "3px 12px", fontSize: 13, fontWeight: 600 }}>{q.marks} mark{q.marks > 1 ? "s" : ""}</span>
          <span style={{ color: "#334155", fontSize: 13, lineHeight: "1.8" }}>Question {q.id} · No calculator</span>
        </div>

        <p style={{ fontSize: 20, fontWeight: 600, color: "#1e293b", lineHeight: 1.5, marginBottom: 18, marginTop: 0, whiteSpace: "pre-line" }}
          dangerouslySetInnerHTML={{ __html: q.text }} />

        {q.diagram && <Diagram {...q.diagram} />}

        {!a.submitted && <HintBox hint={q.hint} show={showHint} onToggle={() => setShowHint(h => !h)} />}

        {!a.submitted && (
          <QuestionInput key={q.id} q={q} a={a} onUpdate={upd} onSubmit={handleSubmit} canSubmit={canSubmit} />
        )}

        {a.submitted && <FeedbackBox correct={a.correct} revealed={a.revealed} feedback={a.feedback} explanation={q.explanation} showExplanation={a.correct || a.revealed} />}

        <div style={{ flex: 1 }} />

        {/* Navigation buttons */}
        <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
          {current > 0 && <button onClick={goBack} style={{ ...secondary, fontWeight: 500 }}>← Back</button>}
          {!a.submitted ? (
            <>
              <button onClick={handleSubmit} disabled={!canSubmit}
                style={{ flex: 1, background: sc, color: "#fff", border: "none", borderRadius: 8, padding: "13px", fontSize: 16, fontWeight: 600, cursor: "pointer", opacity: canSubmit ? 1 : 0.4 }}>
                Submit Answer
              </button>
              <button onClick={skip} style={secondary}>Skip</button>
            </>
          ) : (
            <>
              {!a.correct && (
                <button onClick={retry}
                  style={{ flex: 1, background: "#fff", color: sc, border: `2px solid ${sc}`, borderRadius: 8, padding: "13px", fontSize: 15, fontWeight: 600, cursor: "pointer" }}>
                  Try Again
                </button>
              )}
              <button onClick={goNext}
                style={{ flex: 1, background: sc, color: "#fff", border: "none", borderRadius: 8, padding: "13px", fontSize: 16, fontWeight: 600, cursor: "pointer" }}>
                {current + 1 >= questions.length ? "Finish Quiz →" : "Next →"}
              </button>
            </>
          )}
          {a.submitted && !a.correct && !a.revealed && <button onClick={reveal} style={secondary}>Show Answer</button>}
        </div>

        <div style={{ marginTop: 14, textAlign: "center", fontSize: 13, color: "#334155" }}>
          Score so far: {score} / {answered} answered
        </div>
      </div>
    </div>
  );
}
