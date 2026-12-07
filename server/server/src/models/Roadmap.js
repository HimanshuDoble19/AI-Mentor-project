import mongoose from "mongoose";

const schema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    goal: String,
    steps: [{ _id: false, title: String, description: String, duration: String, resources: [String] }],
  },
  { timestamps: true }
);

export default mongoose.model("Roadmap", schema);
