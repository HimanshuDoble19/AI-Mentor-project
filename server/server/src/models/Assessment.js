import mongoose from "mongoose";

const schema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    topic: String,
    difficulty: String,
    submitted: { type: Boolean, default: false },
    questions: [{ question: String, options: [String], answerIndex: Number, skill: String }],
  },
  { timestamps: true }
);

export default mongoose.model("Assessment", schema);
