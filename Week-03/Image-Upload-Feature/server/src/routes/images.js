import { randomUUID } from "node:crypto";
import { mkdir, unlink } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { Router } from "express";
import multer from "multer";
import { fileTypeFromFile } from "file-type";
import { HttpError } from "../errors/HttpError.js";
import { Image } from "../models/Image.js";

const router = Router();
const uploadDirectory = fileURLToPath(new URL("../../uploads/", import.meta.url));
const extensionsByMime = new Map([
  ["image/jpeg", ".jpg"],
  ["image/png", ".png"],
  ["image/webp", ".webp"],
]);

await mkdir(uploadDirectory, { recursive: true });

const upload = multer({
  storage: multer.diskStorage({
    destination: uploadDirectory,
    filename(request, file, callback) {
      const extension = extensionsByMime.get(file.mimetype);
      callback(null, `${randomUUID()}${extension || ""}`);
    },
  }),
  limits: {
    fileSize: 5 * 1024 * 1024,
    files: 1,
  },
  fileFilter(request, file, callback) {
    if (!extensionsByMime.has(file.mimetype)) {
      callback(
        new HttpError(
          415,
          "UNSUPPORTED_IMAGE_TYPE",
          "Choose a JPG, PNG, or WebP image.",
        ),
      );
      return;
    }
    callback(null, true);
  },
});

router.get("/", async (request, response) => {
  const images = await Image.find().sort({ createdAt: -1 }).limit(60);
  response.json({ data: images });
});

router.post("/", upload.single("image"), async (request, response) => {
  if (!request.file) {
    throw new HttpError(400, "IMAGE_REQUIRED", "Choose an image to upload.");
  }

  const file = request.file;
  let image;
  try {
    const detectedType = await fileTypeFromFile(file.path);
    if (
      !detectedType ||
      detectedType.mime !== file.mimetype ||
      !extensionsByMime.has(detectedType.mime)
    ) {
      throw new HttpError(
        415,
        "INVALID_IMAGE_CONTENT",
        "The uploaded file does not contain a supported image.",
      );
    }

    image = await Image.create({
      filename: file.filename,
      url: `/uploads/${file.filename}`,
      mimeType: detectedType.mime,
      size: file.size,
    });
  } catch (error) {
    try {
      await unlink(file.path);
    } catch (cleanupError) {
      if (cleanupError.code !== "ENOENT") {
        console.error("Could not remove a rejected upload:", cleanupError);
      }
    }
    throw error;
  }

  response.status(201).json({ data: image });
});

export default router;
