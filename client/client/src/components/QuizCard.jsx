export default function QuizCard({ index, total, question, selected, onSelect }) {
  return (
    <div className="panel">
      <p className="muted">Question {index + 1} of {total}</p>
      <h2 className="q">{question.question}</h2>
      <div className="options" role="radiogroup">
        {question.options.map((opt, i) => (
          <button
            key={i}
            role="radio"
            aria-checked={selected === i}
            className={`opt ${selected === i ? "chosen" : ""}`}
            onClick={() => onSelect(i)}
          >
            {opt}
          </button>
        ))}
      </div>
    </div>
  );
}
