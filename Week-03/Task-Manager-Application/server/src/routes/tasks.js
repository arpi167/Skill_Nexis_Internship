import { Router } from "express";
import mongoose from "mongoose";
import { HttpError } from "../errors/HttpError.js";
import { requireAuth } from "../middleware/requireAuth.js";
import { Task } from "../models/Task.js";

const router = Router();
const allowedFields = new Set([
  "title",
  "description",
  "status",
  "priority",
  "dueDate",
]);
const statuses = new Set(["todo", "in-progress", "completed"]);
const priorities = new Set(["low", "medium", "high"]);

function readTaskFields(body, partial = false) {
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    throw new HttpError(400, "INVALID_BODY", "Request body must be an object.");
  }

  const keys = Object.keys(body);
  if (keys.some((key) => !allowedFields.has(key))) {
    throw new HttpError(400, "INVALID_FIELD", "Request contains an unsupported field.");
  }
  if (keys.length === 0 || (!partial && !Object.hasOwn(body, "title"))) {
    throw new HttpError(400, "MISSING_FIELDS", "A task title is required.");
  }
  if (Object.hasOwn(body, "title") && typeof body.title !== "string") {
    throw new HttpError(400, "INVALID_TITLE", "Title must be a string.");
  }
  if (
    Object.hasOwn(body, "description") &&
    typeof body.description !== "string"
  ) {
    throw new HttpError(400, "INVALID_DESCRIPTION", "Description must be a string.");
  }
  if (Object.hasOwn(body, "status") && !statuses.has(body.status)) {
    throw new HttpError(400, "INVALID_STATUS", "Task status is not supported.");
  }
  if (Object.hasOwn(body, "priority") && !priorities.has(body.priority)) {
    throw new HttpError(400, "INVALID_PRIORITY", "Task priority is not supported.");
  }
  if (Object.hasOwn(body, "dueDate")) {
    if (body.dueDate === null || body.dueDate === "") {
      body.dueDate = null;
    } else if (
      typeof body.dueDate !== "string" ||
      Number.isNaN(Date.parse(body.dueDate))
    ) {
      throw new HttpError(400, "INVALID_DUE_DATE", "Due date must be a valid date.");
    } else {
      body.dueDate = new Date(body.dueDate);
    }
  }

  return Object.fromEntries(keys.map((key) => [key, body[key]]));
}

function readTaskId(id) {
  if (!mongoose.isValidObjectId(id)) {
    throw new HttpError(400, "INVALID_ID", "Task ID is not a valid MongoDB ID.");
  }
}

function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

router.use(requireAuth);

router.get("/", async (request, response) => {
  const filter = { owner: request.auth.userId };
  const { status, priority, search } = request.query;

  if (status !== undefined) {
    if (!statuses.has(status)) {
      throw new HttpError(400, "INVALID_STATUS_FILTER", "Task status filter is invalid.");
    }
    filter.status = status;
  }
  if (priority !== undefined) {
    if (!priorities.has(priority)) {
      throw new HttpError(400, "INVALID_PRIORITY_FILTER", "Task priority filter is invalid.");
    }
    filter.priority = priority;
  }
  if (search !== undefined) {
    if (typeof search !== "string" || search.length > 80) {
      throw new HttpError(400, "INVALID_SEARCH", "Search must be 80 characters or fewer.");
    }
    if (search.trim()) {
      const expression = new RegExp(escapeRegex(search.trim()), "i");
      filter.$or = [{ title: expression }, { description: expression }];
    }
  }

  const tasks = await Task.find(filter).sort({ createdAt: -1 });
  response.json({ data: tasks });
});

router.post("/", async (request, response) => {
  const task = await Task.create({
    ...readTaskFields(request.body),
    owner: request.auth.userId,
  });
  response.status(201).json({ data: task });
});

router.get("/:id", async (request, response) => {
  readTaskId(request.params.id);
  const task = await Task.findOne({
    _id: request.params.id,
    owner: request.auth.userId,
  });
  if (!task) {
    throw new HttpError(404, "TASK_NOT_FOUND", "Task was not found.");
  }
  response.json({ data: task });
});

router.patch("/:id", async (request, response) => {
  readTaskId(request.params.id);
  const task = await Task.findOneAndUpdate(
    { _id: request.params.id, owner: request.auth.userId },
    readTaskFields(request.body, true),
    { new: true, runValidators: true },
  );
  if (!task) {
    throw new HttpError(404, "TASK_NOT_FOUND", "Task was not found.");
  }
  response.json({ data: task });
});

router.delete("/:id", async (request, response) => {
  readTaskId(request.params.id);
  const task = await Task.findOneAndDelete({
    _id: request.params.id,
    owner: request.auth.userId,
  });
  if (!task) {
    throw new HttpError(404, "TASK_NOT_FOUND", "Task was not found.");
  }
  response.status(204).end();
});

export default router;
