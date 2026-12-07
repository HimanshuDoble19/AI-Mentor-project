import jwt from "jsonwebtoken";
import User from "../models/User.js";
import { HttpError, asyncHandler } from "../middleware/errorHandler.js";

const sign = (user) => jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: "7d" });
const publicUser = (u) => ({ id: u._id, name: u.name, email: u.email });

export const register = asyncHandler(async (req, res) => {
  const { name, email, password } = req.body;
  if (!name || !email || !password) throw new HttpError(400, "Name, email and password are required.");
  const user = await User.create({ name, email, password });
  res.status(201).json({ token: sign(user), user: publicUser(user) });
});

export const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  const user = await User.findOne({ email: (email || "").toLowerCase() }).select("+password");
  if (!user || !(await user.matchPassword(password || ""))) throw new HttpError(401, "Email or password is incorrect.");
  res.json({ token: sign(user), user: publicUser(user) });
});

export const me = (req, res) => res.json({ user: publicUser(req.user) });
