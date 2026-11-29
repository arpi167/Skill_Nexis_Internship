export function errorHandler(error, request, response, next) {
  if (response.headersSent) {
    next(error);
    return;
  }

  let status = error.status || 500;
  let code = error.code || "INTERNAL_ERROR";
  let message = status === 500 ? "An unexpected server error occurred." : error.message;

  if (error.code === 11000) {
    status = 409;
    code = "EMAIL_ALREADY_REGISTERED";
    message = "An account with this email already exists.";
  } else if (error.name === "ValidationError" || error.name === "CastError") {
    status = 400;
    code = "VALIDATION_ERROR";
    message = error.message;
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
