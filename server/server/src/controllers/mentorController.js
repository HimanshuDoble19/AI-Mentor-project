import ChatSession from "../models/ChatSession.js";
import Result from "../models/Result.js";
import { generate } from "../services/aiService.js";
import { HttpError, asyncHandler } from "../middleware/errorHandler.js";

export const chat = asyncHandler(async (req, res) => {
  const message = (req.body.message || "").trim().slice(0, 2000);
  if (!message) throw new HttpError(400, "Type a message first.");

  let session = req.body.sessionId ? await ChatSession.findOne({ _id: req.body.sessionId, user: req.user._id }) : null;
  session ??= await ChatSession.create({ user: req.user._id, messages: [] });

  const recent = await Result.find({ user: req.user._id }).sort({ createdAt: -1 }).limit(5);
  const profile = recent.length
    ? recent.map((r) => `${r.topic} (${r.difficulty}): ${r.percentage}%`).join("; ")
    : "no assessments taken yet";

  const system = `You are a practical, encouraging career mentor talking to ${req.user.name}. Their recent assessment results: ${profile}. Give specific, actionable advice in under 200 words. Ask a clarifying question when their goal is unclear.`;
  const history = session.messages.slice(-12).map((m) => ({ role: m.role, content: m.content }));

  const reply = await generate([{ role: "system", content: system }, ...history, { role: "user", content: message }]);

  session.messages.push({ role: "user", content: message }, { role: "assistant", content: reply });
  await session.save();
  res.json({ sessionId: session._id, reply });
});
