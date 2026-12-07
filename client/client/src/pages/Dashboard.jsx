import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../api/client";
import { useAuth } from "../context/AuthContext";
import SkillRadar from "../components/SkillRadar";

export default function Dashboard() {
  const { user } = useAuth();
  const [results, setResults] = useState([]);

  useEffect(() => {
    api.get("/results").then((r) => setResults(r.data.results || [])).catch(() => {});
  }, []);

  const latest = results[0];
  const avg = results.length ? Math.round(results.reduce((s, r) => s + r.percentage, 0) / results.length) : null;

  return (
    <>
      <h1>Welcome back, {user.name.split(" ")[0]}</h1>
      <div className="grid">
        <section className="panel">
          <h3>Your skill profile</h3>
          <SkillRadar data={latest?.skillBreakdown} />
        </section>
        <section className="panel">
          <h3>Progress</h3>
          <p className="big">{avg ?? "–"}{avg !== null && "%"}</p>
          <p className="muted">{results.length ? `Average across ${results.length} assessment${results.length > 1 ? "s" : ""}` : "No assessments yet."}</p>
          <div className="actions">
            <Link className="btn" to="/assessment">Take an assessment</Link>
            <Link className="btn ghost" to="/mentor">Ask your mentor</Link>
            <Link className="btn ghost" to="/roadmap">Build a roadmap</Link>
          </div>
        </section>
      </div>
    </>
  );
}
