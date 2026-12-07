import mongoose from "mongoose";

const schema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    assessment: { type: mongoose.Schema.Types.ObjectId, ref: "Assessment" },
    topic: String,
    difficulty: String,
    score: Number,
    total: Number,
    percentage: Number,
    feedback: String,
    skillBreakdown: [{ _id: false, skill: String, score: Number }],
  },
  { timestamps: true }
);

export default mongoose.model("Result", schema);
