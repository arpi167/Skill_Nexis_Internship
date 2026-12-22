import { Router } from "express";
import Task from "../models/Task.js";
import Project from "../models/Project.js";
import Activity from "../models/Activity.js";
import Notification from "../models/Notification.js";
import { requireAuth } from "../middleware/auth.js";
import { canAccessProject } from "../utils/authorization.js";
import { HttpError } from "../errors/HttpError.js";
const router = Router();
router.use(requireAuth);

async function authorizedTask(req) {
  const task = await Task.findById(req.params.id).populate("project");
  if (!task) throw new HttpError(404, "NOT_FOUND", "Task was not found.");
  if (!canAccessProject(req.user, task.project)) throw new HttpError(403, "FORBIDDEN", "You cannot access this task.");
  return task;
}

router.get("/", async (req, res, next) => {
  try {
    const projects = await Project.find({ $or: [{ owner: req.user.id }, { members: req.user.id }] }).select("_id");
    const filter = { project: { $in: projects.map((p) => p.id) } };
    if (req.query.status) filter.status = req.query.status;
    if (req.query.priority) filter.priority = req.query.priority;
    if (req.query.project) filter.project = req.query.project;
    if (req.query.assignee) filter.assignee = req.query.assignee;
    if (req.query.search) filter.title = { $regex: req.query.search, $options: "i" };
    if (req.query.deadline === "overdue") filter.dueDate = { $lt: new Date() };
    const sort = req.query.sort === "created" ? "-createdAt" : "dueDate";
    const tasks = await Task.find(filter).populate("project", "title").populate("assignee", "name email avatarColor").sort(sort);
    res.json({ tasks });
  } catch (error) { next(error); }
});

router.post("/", async (req, res, next) => {
  try {
    const project = await Project.findById(req.body.project);
    if (!project) throw new HttpError(404, "NOT_FOUND", "Project was not found.");
    if (!canAccessProject(req.user, project)) throw new HttpError(403, "FORBIDDEN", "You cannot add tasks to this project.");
    const task = await Task.create(req.body);
    await Activity.create({ user: req.user.id, type: "task_created", message: `created task "${task.title}"`, project: project.id, task: task.id });
    if (task.assignee) await Notification.create({ user: task.assignee, message: `You were assigned task "${task.title}"`, type: "assignment" });
    res.status(201).json({ task: await task.populate(["project", "assignee"]) });
  } catch (error) { next(error); }
});

router.get("/:id", async (req, res, next) => {
  try {
    const task = await authorizedTask(req);
    await task.populate(["project", "assignee"]);
    res.json({ task });
  } catch (error) { next(error); }
});

router.put("/:id", async (req, res, next) => {
  try {
    const task = await authorizedTask(req);
    const previousStatus = task.status;
    Object.assign(task, req.body);
    await task.save();
    const type = task.status === "Completed" && previousStatus !== "Completed" ? "task_completed" : "task_updated";
    await Activity.create({ user: req.user.id, type, message: `${task.status === "Completed" ? "completed" : "updated"} task "${task.title}"`, project: task.project.id || task.project, task: task.id });
    if (req.body.assignee) await Notification.create({ user: req.body.assignee, message: `You were assigned task "${task.title}"`, type: "assignment" });
    res.json({ task: await task.populate(["project", "assignee"]) });
  } catch (error) { next(error); }
});

router.delete("/:id", async (req, res, next) => {
  try {
    const task = await authorizedTask(req);
    await task.deleteOne();
    res.status(204).send();
  } catch (error) { next(error); }
});
export default router;
