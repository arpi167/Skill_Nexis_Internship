import { HttpError } from "../errors/HttpError.js";

export function errorHandler(error, request, response, next) {
  if (error instanceof HttpError) {
    return response.status(error.status).json({ error: { code: error.code, message: error.message } });
  }
  if (error?.name === "ValidationError") {
    return response.status(400).json({ error: { code: "VALIDATION_ERROR", message: error.message } });
  }
  if (error?.code === 11000) {
    return response.status(409).json({ error: { code: "DUPLICATE_ENTRY", message: "This resource already exists." } });
  }
  console.error(error);
  return response.status(500).json({ error: { code: "INTERNAL_ERROR", message: "An unexpected error occurred." } });
}
