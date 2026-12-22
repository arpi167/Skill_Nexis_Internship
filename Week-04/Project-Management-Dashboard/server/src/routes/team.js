import { Router } from "express";
import User from "../models/User.js";
import Task from "../models/Task.js";
import { requireAuth } from "../middleware/auth.js";
import { requireAdmin } from "../middleware/authorize.js";
const router = Router();
router.use(requireAuth);

router.get("/", async (req, res, next) => {
  try {
    const users = await User.find().select("name email role avatarColor title createdAt");
    res.json({ users });
  } catch (error) { next(error); }
});
router.get("/:id", async (req, res, next) => {
  try {
    const member = await User.findById(req.params.id).select("name email role avatarColor title createdAt");
    if (!member) return res.status(404).json({ error: { code: "NOT_FOUND", message: "Team member was not found." } });
    const tasks = await Task.find({ assignee: member.id }).populate("project", "title");
    res.json({ member, tasks });
  } catch (error) { next(error); }
});
router.patch("/:id/role", requireAdmin, async (req, res, next) => {
  try {
    if (!["Admin", "Member"].includes(req.body.role)) return res.status(400).json({ error: { code: "VALIDATION_ERROR", message: "Role must be Admin or Member." } });
    const member = await User.findByIdAndUpdate(req.params.id, { role: req.body.role }, { new: true, runValidators: true });
    res.json({ member });
  } catch (error) { next(error); }
});
export default router;
