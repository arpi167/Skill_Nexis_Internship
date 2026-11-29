import { Router } from "express";
import mongoose from "mongoose";
import { HttpError } from "../errors/HttpError.js";
import { requireAuth } from "../middleware/requireAuth.js";
import { Note } from "../models/Note.js";

const router = Router();
const allowedFields = new Set(["title", "content"]);

function readNoteFields(body, partial = false) {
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
  if (Object.hasOwn(body, "content") && typeof body.content !== "string") {
    throw new HttpError(400, "INVALID_CONTENT", "Content must be a string.");
  }

  return Object.fromEntries(keys.map((key) => [key, body[key]]));
}

function readNoteId(id) {
  if (!mongoose.isValidObjectId(id)) {
    throw new HttpError(400, "INVALID_ID", "Note ID is not a valid MongoDB ID.");
  }
}

router.use(requireAuth);

router.get("/", async (request, response) => {
  const notes = await Note.find({ owner: request.auth.userId }).sort({
    updatedAt: -1,
  });
  response.json({ data: notes });
});

router.post("/", async (request, response) => {
  const note = await Note.create({
    ...readNoteFields(request.body),
    owner: request.auth.userId,
  });
  response.status(201).json({ data: note });
});

router.get("/:id", async (request, response) => {
  readNoteId(request.params.id);
  const note = await Note.findOne({
    _id: request.params.id,
    owner: request.auth.userId,
  });
  if (!note) {
    throw new HttpError(404, "NOTE_NOT_FOUND", "Note was not found.");
  }
  response.json({ data: note });
});

router.patch("/:id", async (request, response) => {
  readNoteId(request.params.id);
  const note = await Note.findOneAndUpdate(
    { _id: request.params.id, owner: request.auth.userId },
    readNoteFields(request.body, true),
    { new: true, runValidators: true },
  );
  if (!note) {
    throw new HttpError(404, "NOTE_NOT_FOUND", "Note was not found.");
  }
  response.json({ data: note });
});

router.delete("/:id", async (request, response) => {
  readNoteId(request.params.id);
  const note = await Note.findOneAndDelete({
    _id: request.params.id,
    owner: request.auth.userId,
  });
  if (!note) {
    throw new HttpError(404, "NOTE_NOT_FOUND", "Note was not found.");
  }
  response.status(204).end();
});

export default router;
