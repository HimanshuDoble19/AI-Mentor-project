# Client (React + Vite)

```bash
cd client
npm install
npm run dev      # http://localhost:5173, proxies /api -> http://localhost:5000
```

## API contract the client expects
| Method | Path | Body | Response |
|---|---|---|---|
| POST | /api/auth/register | name, email, password | { token, user } |
| POST | /api/auth/login | email, password | { token, user } |
| GET | /api/auth/me | – | { user } |
| POST | /api/assessments/generate | topic, difficulty, count | { assessment: { _id, topic, questions: [{ question, options[] }] } } |
| POST | /api/assessments/:id/submit | answers: number[] | { result: { score, total, percentage, feedback, skillBreakdown: [{ skill, score }] } } |
| GET | /api/results | – | { results: [{ _id, topic, difficulty, score, total, percentage, skillBreakdown, createdAt }] } (newest first) |
| POST | /api/mentor/chat | sessionId?, message | { sessionId, reply } |
| POST | /api/roadmap/generate | goal | { roadmap: { goal, steps: [{ title, description, duration, resources[] }] } } |
| GET | /api/roadmap/latest | – | { roadmap } |
