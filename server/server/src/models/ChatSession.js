import mongoose from "mongoose";

const schema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    messages: [{ _id: false, role: { type: String, enum: ["user", "assistant"] }, content: String }],
  },
  { timestamps: true }
);

export default mongoose.model("ChatSession", schema);
