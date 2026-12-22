import { Router } from "express";
import jwt from "jsonwebtoken";
import User from "../models/User.js";
import { requireAuth } from "../middleware/auth.js";
import { HttpError } from "../errors/HttpError.js";
const router = Router();
const sign = (user) => jwt.sign({ sub: user.id, role: user.role }, process.env.JWT_SECRET, { expiresIn: "7d" });

router.post("/register", async (req, res, next) => {
  try {
    const { name, email, password, confirmPassword } = req.body;
    if (!name || !email || !password || !confirmPassword) throw new HttpError(400, "VALIDATION_ERROR", "All fields are required.");
    if (password !== confirmPassword) throw new HttpError(400, "VALIDATION_ERROR", "Passwords do not match.");
    if (password.length < 8) throw new HttpError(400, "VALIDATION_ERROR", "Password must be at least 8 characters.");
    const exists = await User.findOne({ email: email.toLowerCase().trim() });
    if (exists) throw new HttpError(409, "EMAIL_EXISTS", "An account with this email already exists.");
    const user = await User.create({ name, email, password, role: "Member" });
    res.status(201).json({ token: sign(user), user });
  } catch (error) { next(error); }
});

router.post("/login", async (req, res, next) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) throw new HttpError(400, "VALIDATION_ERROR", "Email and password are required.");
    const user = await User.findOne({ email: email.toLowerCase().trim() }).select("+password");
    if (!user || !(await user.comparePassword(password))) throw new HttpError(401, "INVALID_CREDENTIALS", "Invalid email or password.");
    res.json({ token: sign(user), user });
  } catch (error) { next(error); }
});
router.get("/me", requireAuth, (req, res) => res.json({ user: req.user }));
export default router;
