import { useState } from "react";
import { Link } from "react-router-dom";
import api, { errorMessage } from "../api/client";
import QuizCard from "../components/QuizCard";

export default function Assessment() {
  const [setup, setSetup] = useState({ topic: "", difficulty: "intermediate", count: 5 });
  const [quiz, setQuiz] = useState(null);
  const [answers, setAnswers] = useState([]);
  const [step, setStep] = useState(0);
  const [result, setResult] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const run = async (fn) => {
    setBusy(true);
    setError("");
    try { await fn(); } catch (e) { setError(errorMessage(e)); } finally { setBusy(false); }
  };

  const start = (e) => {
    e.preventDefault();
    run(async () => {
      const { data } = await api.post("/assessments/generate", { ...setup, count: Number(setup.count) });
      setQuiz(data.assessment);
      setAnswers(Array(data.assessment.questions.length).fill(null));
      setStep(0);
      setResult(null);
    });
  };

  const submit = () =>
    run(async () => {
      const { data } = await api.post(`/assessments/${quiz._id}/submit`, { answers });
      setResult(data.result);
    });

  if (result)
    return (
      <>
        <h1>Your score</h1>
        <div className="panel">
          <p className="big">{result.percentage}%</p>
          <p className="muted">{result.score} of {result.total} correct on {quiz.topic}</p>
          {result.feedback && <p className="prose">{result.feedback}</p>}
          <div className="actions">
            <Link className="btn" to="/roadmap">Build a roadmap from this</Link>
            <button className="btn ghost" onClick={() => setQuiz(null)}>Take another</button>
          </div>
        </div>
      </>
    );

  if (quiz) {
    const last = step === quiz.questions.length - 1;
    return (
      <>
        <h1>{quiz.topic}</h1>
        <QuizCard
          index={step}
          total={quiz.questions.length}
          question={quiz.questions[step]}
          selected={answers[step]}
          onSelect={(i) => setAnswers(answers.map((a, idx) => (idx === step ? i : a)))}
        />
        {error && <p className="error">{error}</p>}
        <div className="actions">
          <button className="btn ghost" disabled={step === 0} onClick={() => setStep(step - 1)}>Back</button>
          {last ? (
            <button className="btn" disabled={busy || answers.includes(null)} onClick={submit}>
              {busy ? "Scoring…" : "Submit answers"}
            </button>
          ) : (
            <button className="btn" disabled={answers[step] === null} onClick={() => setStep(step + 1)}>Next</button>
          )}
        </div>
      </>
    );
  }

  return (
    <>
      <h1>Take an assessment</h1>
      <form className="panel form" onSubmit={start}>
        <label>Topic or skill
          <input required placeholder="e.g. React, SQL, product management" value={setup.topic} onChange={(e) => setSetup({ ...setup, topic: e.target.value })} />
        </label>
        <label>Difficulty
          <select value={setup.difficulty} onChange={(e) => setSetup({ ...setup, difficulty: e.target.value })}>
            <option value="beginner">Beginner</option>
            <option value="intermediate">Intermediate</option>
            <option value="advanced">Advanced</option>
          </select>
        </label>
        <label>Number of questions
          <select value={setup.count} onChange={(e) => setSetup({ ...setup, count: e.target.value })}>
            {[5, 8, 10].map((n) => <option key={n}>{n}</option>)}
          </select>
        </label>
        {error && <p className="error">{error}</p>}
        <button className="btn" disabled={busy}>{busy ? "Generating questions…" : "Start assessment"}</button>
      </form>
    </>
  );
}
