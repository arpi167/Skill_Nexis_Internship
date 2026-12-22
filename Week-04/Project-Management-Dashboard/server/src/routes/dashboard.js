import { Router } from "express";
import Project from "../models/Project.js";
import Task from "../models/Task.js";
import Activity from "../models/Activity.js";
import { requireAuth } from "../middleware/auth.js";
const router = Router();
router.use(requireAuth);

router.get("/stats", async (req, res, next) => {
  try {
    const projects = await Project.find({ $or: [{ owner: req.user.id }, { members: req.user.id }] }).select("_id");
    const ids = projects.map((p) => p.id);
    const tasks = await Task.find({ project: { $in: ids } });
    const now = new Date();
    const completed = tasks.filter((task) => task.status === "Completed").length;
    const stats = {
      totalProjects: ids.length,
      totalTasks: tasks.length,
      completedTasks: completed,
      pendingTasks: tasks.filter((task) => task.status === "To Do").length,
      inProgressTasks: tasks.filter((task) => task.status === "In Progress").length,
      overdueTasks: tasks.filter((task) => task.status !== "Completed" && task.dueDate < now).length,
      completionPercentage: tasks.length ? Math.round(completed / tasks.length * 100) : 0
    };
    res.json({ stats });
  } catch (error) { next(error); }
});

router.get("/activities", async (req, res, next) => {
  try {
    const projects = await Project.find({ $or: [{ owner: req.user.id }, { members: req.user.id }] }).select("_id");
    const activities = await Activity.find({ project: { $in: projects.map((p) => p.id) } }).populate("user", "name avatarColor").sort("-createdAt").limit(20);
    res.json({ activities });
  } catch (error) { next(error); }
});
export default router;
