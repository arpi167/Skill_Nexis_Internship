import { Router } from "express";
import mongoose from "mongoose";
import { HttpError } from "../errors/HttpError.js";
import { Task } from "../models/Task.js";

const router = Router();
const allowedFields = new Set(["title", "description", "completed"]);

function readTaskFields(body, partial = false) {
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    throw new HttpError(400, "INVALID_BODY", "Request body must be an object.");
  }

  const keys = Object.keys(body);
  if (keys.some((key) => !allowedFields.has(key))) {
    throw new HttpError(400, "INVALID_FIELD", "Request contains an unsupported field.");
  }
  if (keys.length === 0 || (!partial && !Object.hasOwn(body, "title"))) {
    throw new HttpError(400, "MISSING_FIELDS", "A title is required.");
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
  if (
    Object.hasOwn(body, "completed") &&
    typeof body.completed !== "boolean"
  ) {
    throw new HttpError(400, "INVALID_COMPLETED", "Completed must be a boolean.");
  }

  return Object.fromEntries(keys.map((key) => [key, body[key]]));
}

function readTaskId(id) {
  if (!mongoose.isValidObjectId(id)) {
    throw new HttpError(400, "INVALID_ID", "Task ID is not a valid MongoDB ID.");
  }
}

router.get("/", async (request, response) => {
  const tasks = await Task.find().sort({ createdAt: -1 });
  response.json({ data: tasks });
});

router.post("/", async (request, response) => {
  const task = await Task.create(readTaskFields(request.body));
  response.status(201).json({ data: task });
});

router.get("/:id", async (request, response) => {
  readTaskId(request.params.id);
  const task = await Task.findById(request.params.id);
  if (!task) {
    throw new HttpError(404, "TASK_NOT_FOUND", "Task was not found.");
  }
  response.json({ data: task });
});

router.patch("/:id", async (request, response) => {
  readTaskId(request.params.id);
  const fields = readTaskFields(request.body, true);
  const task = await Task.findByIdAndUpdate(request.params.id, fields, {
    new: true,
    runValidators: true,
  });
  if (!task) {
    throw new HttpError(404, "TASK_NOT_FOUND", "Task was not found.");
  }
  response.json({ data: task });
});

router.delete("/:id", async (request, response) => {
  readTaskId(request.params.id);
  const task = await Task.findByIdAndDelete(request.params.id);
  if (!task) {
    throw new HttpError(404, "TASK_NOT_FOUND", "Task was not found.");
  }
  response.status(204).end();
});

export default router;
