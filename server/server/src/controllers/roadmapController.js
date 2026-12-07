import Roadmap from "../models/Roadmap.js";
import Result from "../models/Result.js";
import { generate, parseJson } from "../services/aiService.js";
import { HttpError, asyncHandler } from "../middleware/errorHandler.js";

export const generateRoadmap = asyncHandler(async (req, res) => {
  const goal = (req.body.goal || "").trim().slice(0, 120);
  if (!goal) throw new HttpError(400, "Enter your target role.");

  const recent = await Result.find({ user: req.user._id }).sort({ createdAt: -1 }).limit(5);
  const skills = recent.length
    ? recent.map((r) => `${r.topic}: ${r.percentage}% (${r.skillBreakdown.map((s) => `${s.skill} ${s.score}%`).join(", ")})`).join("; ")
    : "no assessment data";

  const text = await generate(
    [
      { role: "system", content: "You are a career planner. Reply with JSON only." },
      { role: "user", content: `Goal: ${goal}. Current skills: ${skills}. Build a skill-gap roadmap of 5-7 ordered steps that focuses on weak areas first. Return JSON: {"steps":[{"title":string,"description":string,"duration":"e.g. 2 weeks","resources":[2-3 specific, real resource names]}]}` },
    ],
    { json: true }
  );
  const steps = parseJson(text).steps;
  if (!Array.isArray(steps) || !steps.length) throw new HttpError(502, "The AI returned no roadmap. Try again.");

  const roadmap = await Roadmap.create({ user: req.user._id, goal, steps });
  res.status(201).json({ roadmap });
});

export const latestRoadmap = asyncHandler(async (req, res) => {
  const roadmap = await Roadmap.findOne({ user: req.user._id }).sort({ createdAt: -1 });
  res.json({ roadmap });
});
