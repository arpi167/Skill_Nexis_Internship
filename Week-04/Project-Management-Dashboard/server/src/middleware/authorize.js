import { HttpError } from "../errors/HttpError.js";
export function requireAdmin(request, response, next) {
  if (request.user.role !== "Admin") return next(new HttpError(403, "FORBIDDEN", "Admin access is required."));
  next();
}
