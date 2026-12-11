    import { useState } from "react";
import { buildQuiz } from "../../data/quizBank.js";

export default function QuizView() {
  const [questions, setQuestions] = useState(() => buildQuiz());
  const [idx, setIdx] = useState(0);
  const [picked, setPicked] = useState(null);
  const [score, setScore] = useState(0);
  const [finished, setFinished] = useState(false);

  const q = questions[idx];
  const answered = picked !== null;

  function choose(i) {
    if (answered) return;
    setPicked(i);
    if (i === q.correct) setScore((s) => s + 1);
  }

  function next() {
    if (idx + 1 >= questions.length) setFinished(true);
    else {
      setIdx(idx + 1);
      setPicked(null);
    }
  }

  function restart() {
    setQuestions(buildQuiz());
    setIdx(0);
    setPicked(null);
    setScore(0);
    setFinished(false);
  }

  if (finished) {
    const pct = Math.round((score / questions.length) * 100);
    const verdict = pct >= 80 ? "Excellent. You really know your algorithms." : pct >= 50 ? "Good effort. Review the explanations and try again." : "Keep practising. Try the labs again, then retake the quiz.";
    return (
      <div className="bg-panel border border-border rounded-xl p-8 text-center max-w-xl mx-auto fade-in">
        <p className="text-xs font-bold tracking-wide text-muted mb-2">QUIZ COMPLETE</p>
        <p className="text-5xl font-bold text-white mb-2">
          {score}
          <span className="text-muted text-2xl"> / {questions.length}</span>
        </p>
        <p className="text-amber font-semibold mb-1">{pct}%</p>
        <p className="text-sm text-slate-200 mb-6">{verdict}</p>
        <button onClick={restart} className="px-5 py-2 rounded-lg bg-indigo text-white text-sm font-bold">
          ↻ New quiz
        </button>
        <p className="text-xs text-muted mt-3">Predict-the-step questions are generated from fresh algorithm runs, so every quiz is different.</p>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto space-y-4 fade-in" key={idx}>
      <div className="flex items-center justify-between text-xs text-muted">
        <span>
          Question {idx + 1} of {questions.length}
        </span>
        <span>
          Score: <b className="text-white">{score}</b>
        </span>
      </div>
      <div className="h-1.5 rounded-full bg-panel2 overflow-hidden">
        <div className="h-full bg-indigo transition-all" style={{ width: `${(idx / questions.length) * 100}%` }} />
      </div>

      <div className="bg-panel border border-border rounded-xl p-5">
        <span className="inline-block px-2 py-0.5 rounded-full bg-violet/20 border border-violet/50 text-violet text-[10px] font-bold mb-3">{q.tag}</span>
        <p className="text-white font-semibold leading-relaxed">{q.prompt}</p>

        {q.kind === "predict" && (
          <div className="flex gap-2 my-5">
            {q.array.map((v, i) => {
              const hot = q.highlight.includes(i);
              return (
                <div
                  key={i}
                  className={"w-12 h-12 rounded-lg border-2 flex items-center justify-center font-bold text-lg " + (hot ? "border-amber bg-amber/20 text-amber" : "border-indigo bg-panel2 text-white")}
                >
                  {v}
                </div>
              );
            })}
          </div>
        )}

        <div className="space-y-2 mt-4">
          {q.options.map((opt, i) => {
            let style = "border-border bg-panel2 text-slate-200 hover:border-indigo";
            if (answered && i === q.correct) style = "border-green bg-green/20 text-green";
            else if (answered && i === picked) style = "border-red bg-red/20 text-red";
            else if (answered) style = "border-border bg-panel2 text-muted";
            return (
              <button
                key={i}
                onClick={() => choose(i)}
                disabled={answered}
                className={"w-full text-left px-4 py-2.5 rounded-lg border text-sm transition-colors flex items-center gap-3 " + style}
              >
                <span className="w-6 h-6 shrink-0 rounded-full border border-current flex items-center justify-center text-[11px] font-bold">{"ABCD"[i]}</span>
                {opt}
              </button>
            );
          })}
        </div>

        {answered && (
          <div className={"mt-4 rounded-lg border p-3 text-sm leading-relaxed " + (picked === q.correct ? "border-green/50 bg-green/10 text-green" : "border-red/50 bg-red/10 text-red")}>
            <b>{picked === q.correct ? "Correct! " : "Not quite. "}</b>
            <span className="text-slate-200">{q.explanation}</span>
          </div>
        )}
      </div>

      {answered && (
        <div className="flex justify-end">
          <button onClick={next} className="px-5 py-2 rounded-lg bg-indigo text-white text-sm font-bold">
            {idx + 1 >= questions.length ? "See my score" : "Next question →"}
          </button>
        </div>
      )}
    </div>
  );
}