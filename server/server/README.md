# Server (Node + Express + MongoDB)

```bash
cd server
npm install
cp .env.example .env     # fill in MONGO_URI, JWT_SECRET and one AI key
npm run dev              # http://localhost:5000
```

Switch AI provider with `AI_PROVIDER=openai` or `AI_PROVIDER=gemini` in `.env`.
Health check: GET /api/health
