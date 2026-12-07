import { RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar, ResponsiveContainer } from "recharts";

// data: [{ skill: "React", score: 72 }]
export default function SkillRadar({ data }) {
  if (!data?.length) return <p className="muted">Complete an assessment to see your skill profile.</p>;
  return (
    <div style={{ width: "100%", height: 300 }}>
      <ResponsiveContainer>
        <RadarChart data={data}>
          <PolarGrid stroke="#d3d9d3" />
          <PolarAngleAxis dataKey="skill" tick={{ fill: "#172033", fontSize: 12 }} />
          <PolarRadiusAxis domain={[0, 100]} tick={false} axisLine={false} />
          <Radar dataKey="score" stroke="#1f6f5c" fill="#1f6f5c" fillOpacity={0.35} />
        </RadarChart>
      </ResponsiveContainer>
    </div>
  );
}
