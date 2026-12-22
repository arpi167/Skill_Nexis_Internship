import { Router } from "express";
import Task from "../models/Task.js";
import Project from "../models/Project.js";
import { requireAuth } from "../middleware/auth.js";
const router = Router();
router.use(requireAuth);

router.get("/", async (req, res, next) => {
  try {
    const projects = await Project.find({ $or: [{ owner: req.user.id }, { members: req.user.id }] }).select("_id");
    const tasks = await Task.find({ project: { $in: projects.map((p) => p.id) } }).populate("project assignee", "title name");
    res.json({ events: tasks.map((task) => ({
      id: task.id, title: task.title, date: task.dueDate, status: task.status, priority: task.priority,
      project: task.project?.title, assignee: task.assignee?.name
    })) });
  } catch (error) { next(error); }
});
export default router;
