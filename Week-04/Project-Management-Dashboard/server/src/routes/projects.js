import { Router } from "express";
import Project from "../models/Project.js";
import Task from "../models/Task.js";
import Activity from "../models/Activity.js";
import { requireAuth } from "../middleware/auth.js";
import { canAccessProject } from "../utils/authorization.js";
import { HttpError } from "../errors/HttpError.js";
const router = Router();
router.use(requireAuth);

router.get("/", async (req, res, next) => {
  try {
    const filter = req.user.role === "Admin"
      ? { $or: [{ owner: req.user.id }, { members: req.user.id }] }
      : { $or: [{ owner: req.user.id }, { members: req.user.id }] };
    if (req.query.status) filter.status = req.query.status;
    if (req.query.priority) filter.priority = req.query.priority;
    if (req.query.search) filter.title = { $regex: req.query.search, $options: "i" };
    const projects = await Project.find(filter).populate("owner members", "name email avatarColor").sort("-updatedAt");
    res.json({ projects });
  } catch (error) { next(error); }
});

router.post("/", async (req, res, next) => {
  try {
    const project = await Project.create({ ...req.body, owner: req.user.id });
    await Activity.create({ user: req.user.id, type: "project_created", message: `created project "${project.title}"`, project: project.id });
    res.status(201).json({ project: await project.populate("owner members", "name email avatarColor") });
  } catch (error) { next(error); }
});

router.get("/:id", async (req, res, next) => {
  try {
    const project = await Project.findById(req.params.id).populate("owner members", "name email avatarColor title");
    if (!project) throw new HttpError(404, "NOT_FOUND", "Project was not found.");
    if (!canAccessProject(req.user, project)) throw new HttpError(403, "FORBIDDEN", "You cannot access this project.");
    const tasks = await Task.find({ project: project.id }).populate("assignee", "name email avatarColor").sort("-updatedAt");
    res.json({ project, tasks });
  } catch (error) { next(error); }
});

router.put("/:id", async (req, res, next) => {
  try {
    const project = await Project.findById(req.params.id);
    if (!project) throw new HttpError(404, "NOT_FOUND", "Project was not found.");
    if (!canAccessProject(req.user, project)) throw new HttpError(403, "FORBIDDEN", "You cannot update this project.");
    Object.assign(project, req.body);
    await project.save();
    await Activity.create({ user: req.user.id, type: "project_updated", message: `updated project "${project.title}"`, project: project.id });
    res.json({ project: await project.populate("owner members", "name email avatarColor") });
  } catch (error) { next(error); }
});

router.delete("/:id", async (req, res, next) => {
  try {
    const project = await Project.findById(req.params.id);
    if (!project) throw new HttpError(404, "NOT_FOUND", "Project was not found.");
    if (project.owner.toString() !== req.user.id && req.user.role !== "Admin") throw new HttpError(403, "FORBIDDEN", "Only the project owner or an admin can delete it.");
    await Task.deleteMany({ project: project.id });
    await project.deleteOne();
    res.status(204).send();
  } catch (error) { next(error); }
});
export default router;
