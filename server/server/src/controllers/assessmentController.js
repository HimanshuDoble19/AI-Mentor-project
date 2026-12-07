import Assessment from "../models/Assessment.js";
import Result from "../models/Result.js";
import { generate, parseJson } from "../services/aiService.js";
import { HttpError, asyncHandler } from "../middleware/errorHandler.js";

const LEVELS = ["beginner", "intermediate", "advanced"];

export const generateAssessment = asyncHandler(async (req, res) => {
  const topic = (req.body.topic || "").trim().slice(0, 80);
  const difficulty = LEVELS.includes(req.body.difficulty) ? req.body.difficulty : "intermediate";
  const count = Math.min(Math.max(parseInt(req.body.count) || 5, 3), 10);
  if (!topic) throw new HttpError(400, "Enter a topic for the assessment.");

  const text = await generate(
    [
      { role: "system", content: "You write accurate multiple-choice skill assessments. Reply with JSON only." },
      {
        role: "user",
        content: `Create ${count} ${difficulty}-level multiple-choice questions on "${topic}". Return JSON: {"questions":[{"question":string,"options":[4 strings],"answerIndex":0-3,"skill":"short sub-skill name"}]}. Exactly one option must be correct.`,
      },
    ],
    { json: true }
  );

  const questions = (parseJson(text).questions || []).filter(
    (q) => q.question && Array.isArray(q.options) && q.options.length >= 2 && Number.isInteger(q.answerIndex) && q.answerIndex < q.options.length
  );
  if (questions.length < 3) throw new HttpError(502, "The AI could not produce enough valid questions. Try again.");

  const doc = await Assessment.create({ user: req.user._id, topic, difficulty, questions });
  res.status(201).json({
    assessment: {
      _id: doc._id,
      topic,
      difficulty,
      // answers stay on the server
      questions: doc.questions.map((q) => ({ question: q.question, options: q.options })),
    },
  });
});

export const submitAssessment = asyncHandler(async (req, res) => {
  const doc = await Assessment.findOne({ _id: req.params.id, user: req.user._id });
  if (!doc) throw new HttpError(404, "Assessment not found.");
  if (doc.submitted) throw new HttpError(409, "This assessment was already submitted.");
  const { answers } = req.body;
  if (!Array.isArray(answers) || answers.length !== doc.questions.length) throw new HttpError(400, "Answer every question before submitting.");

  const bySkill = {};
  let score = 0;
  doc.questions.forEach((q, i) => {
    const correct = answers[i] === q.answerIndex;
    if (correct) score++;
    const s = (bySkill[q.skill || doc.topic] ??= { right: 0, n: 0 });
    s.n++;
    if (correct) s.right++;
  });
  const total = doc.questions.length;
  const percentage = Math.round((score / total) * 100);
  const skillBreakdown = Object.entries(bySkill).map(([skill, v]) => ({ skill, score: Math.round((v.right / v.n) * 100) }));

  let feedback = "";
  try {
    feedback = await generate([
      { role: "system", content: "You are a supportive career mentor. Reply in 2-3 plain sentences." },
      { role: "user", content: `A learner scored ${percentage}% on a ${doc.difficulty} ${doc.topic} assessment. Skill scores: ${JSON.stringify(skillBreakdown)}. Name their strongest area, weakest area, and one next step.` },
    ]);
  } catch {
    feedback = ""; // scoring still succeeds without AI feedback
  }

  doc.submitted = true;
  await doc.save();
  const result = await Result.create({ user: req.user._id, assessment: doc._id, topic: doc.topic, difficulty: doc.difficulty, score, total, percentage, feedback, skillBreakdown });
  res.json({ result });
});

export const listResults = asyncHandler(async (req, res) => {
  const results = await Result.find({ user: req.user._id }).sort({ createdAt: -1 }).limit(50);
  res.json({ results });
});
