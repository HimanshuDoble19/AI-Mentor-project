import { useEffect, useState } from "react";
import api from "../api/client";
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from "recharts";

export default function Results() {
  const [results, setResults] = useState(null);
  useEffect(() => {
    api.get("/results").then((r) => setResults(r.data.results || [])).catch(() => setResults([]));
  }, []);

  if (!results) return <p className="muted">Loading…</p>;
  if (!results.length) return (<><h1>Past results</h1><p className="muted">No results yet. Finish an assessment and it will appear here.</p></>);

  const trend = [...results].reverse().map((r, i) => ({ n: i + 1, score: r.percentage }));
  return (
    <>
      <h1>Past results</h1>
      <div className="panel" style={{ height: 260 }}>
        <ResponsiveContainer>
          <LineChart data={trend}>
            <CartesianGrid stroke="#e3e8e3" />
            <XAxis dataKey="n" />
            <YAxis domain={[0, 100]} />
            <Tooltip />
            <Line dataKey="score" stroke="#1f6f5c" strokeWidth={2} />
          </LineChart>
        </ResponsiveContainer>
      </div>
      <table className="table">
        <thead><tr><th>Topic</th><th>Level</th><th>Score</th><th>Date</th></tr></thead>
        <tbody>
          {results.map((r) => (
            <tr key={r._id}>
              <td>{r.topic}</td><td>{r.difficulty}</td>
              <td>{r.score}/{r.total} ({r.percentage}%)</td>
              <td>{new Date(r.createdAt).toLocaleDateString()}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </>
  );
}
