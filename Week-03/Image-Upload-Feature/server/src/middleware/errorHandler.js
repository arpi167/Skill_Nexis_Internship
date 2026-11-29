import multer from "multer";

export function errorHandler(error, request, response, next) {
  if (response.headersSent) {
    next(error);
    return;
  }

  let status = error.status || 500;
  let code = error.code || "INTERNAL_ERROR";
  let message = status === 500 ? "An unexpected server error occurred." : error.message;

  if (error instanceof multer.MulterError) {
    status = error.code === "LIMIT_FILE_SIZE" ? 413 : 400;
    code = error.code;
    message =
      error.code === "LIMIT_FILE_SIZE"
        ? "Image must be 5 MB or smaller."
        : "Upload must contain exactly one image file.";
  } else if (error.type === "entity.parse.failed") {
    status = 400;
    code = "INVALID_JSON";
    message = "Request body must contain valid JSON.";
  }

  if (status === 500) {
    console.error(error);
  }
  response.status(status).json({ error: { code, message } });
}
