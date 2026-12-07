import { useEffect, useState } from "react";
import api, { errorMessage } from "../api/client";

export default function Roadmap() {
  const [goal, setGoal] = useState("");
  const [roadmap, setRoadmap] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    api.get("/roadmap/latest").then((r) => setRoadmap(r.data.roadmap)).catch(() => {});
  }, []);

  const generate = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      const { data } = await api.post("/roadmap/generate", { goal });
      setRoadmap(data.roadmap);
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <h1>Learning roadmap</h1>
      <form className="panel composer" onSubmit={generate}>
        <input required value={goal} onChange={(e) => setGoal(e.target.value)} placeholder="Your target role, e.g. Full-stack developer" aria-label="Career goal" />
        <button className="btn" disabled={busy}>{busy ? "Building…" : "Build roadmap"}</button>
      </form>
      {error && <p className="error">{error}</p>}
      {roadmap && (
        <>
          <h2>Path to {roadmap.goal}</h2>
          <ol className="steps">
            {roadmap.steps.map((s, i) => (
              <li key={i} className="panel">
                <div className="row"><h3>{s.title}</h3>{s.duration && <span className="tag">{s.duration}</span>}</div>
                <p className="prose">{s.description}</p>
                {s.resources?.length > 0 && (
                  <ul>{s.resources.map((r, j) => <li key={j}>{r}</li>)}</ul>
                )}
              </li>
            ))}
          </ol>
        </>
      )}
    </>
  );
}
