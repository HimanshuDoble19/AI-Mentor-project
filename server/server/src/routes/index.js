import { Router } from "express";
import rateLimit from "express-rate-limit";
import { protect } from "../middleware/auth.js";
import { register, login, me } from "../controllers/authController.js";
import { generateAssessment, submitAssessment, listResults } from "../controllers/assessmentController.js";
import { chat } from "../controllers/mentorController.js";
import { generateRoadmap, latestRoadmap } from "../controllers/roadmapController.js";

const router = Router();
const authLimit = rateLimit({ windowMs: 15 * 60 * 1000, limit: 30, message: { message: "Too many attempts. Try again later." } });
const aiLimit = rateLimit({ windowMs: 60 * 1000, limit: 15, message: { message: "Slow down a little and try again in a minute." } });

router.post("/auth/register", authLimit, register);
router.post("/auth/login", authLimit, login);
router.get("/auth/me", protect, me);

router.post("/assessments/generate", protect, aiLimit, generateAssessment);
router.post("/assessments/:id/submit", protect, aiLimit, submitAssessment);
router.get("/results", protect, listResults);

router.post("/mentor/chat", protect, aiLimit, chat);

router.post("/roadmap/generate", protect, aiLimit, generateRoadmap);
router.get("/roadmap/latest", protect, latestRoadmap);

export default router;
