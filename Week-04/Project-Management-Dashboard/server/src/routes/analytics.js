import { Router } from "express";
import Project from "../models/Project.js";
import Task from "../models/Task.js";
import { requireAuth } from "../middleware/auth.js";
const router = Router();
router.use(requireAuth);

router.get("/overview", async (req, res, next) => {
  try {
    const projects = await Project.find({ $or: [{ owner: req.user.id }, { members: req.user.id }] });
    const ids = projects.map((p) => p.id);
    const tasks = await Task.find({ project: { $in: ids } }).populate("assignee", "name");
    const status = ["To Do", "In Progress", "Completed"].map((name) => ({ name, value: tasks.filter((t) => t.status === name).length }));
    const priority = ["Low", "Medium", "High"].map((name) => ({ name, value: tasks.filter((t) => t.priority === name).length }));
    const projectProgress = await Promise.all(projects.map(async (project) => {
      const projectTasks = tasks.filter((task) => task.project.toString() === project.id);
      const completed = projectTasks.filter((task) => task.status === "Completed").length;
      return { name: project.title, value: projectTasks.length ? Math.round(completed / projectTasks.length * 100) : 0 };
    }));
    const monthly = {};
    tasks.filter((task) => task.status === "Completed").forEach((task) => {
      const key = task.updatedAt.toISOString().slice(0, 7);
      monthly[key] = (monthly[key] || 0) + 1;
    });
    const monthlyTrend = Object.entries(monthly).sort(([a], [b]) => a.localeCompare(b)).slice(-6).map(([month, completed]) => ({ month, completed }));
    const productivityMap = {};
    tasks.forEach((task) => {
      const name = task.assignee?.name || "Unassigned";
      productivityMap[name] ||= { name, completed: 0, assigned: 0 };
      productivityMap[name].assigned += 1;
      if (task.status === "Completed") productivityMap[name].completed += 1;
    });
    res.json({ status, priority, projectProgress, monthlyTrend, productivity: Object.values(productivityMap) });
  } catch (error) { next(error); }
});
export default router;
