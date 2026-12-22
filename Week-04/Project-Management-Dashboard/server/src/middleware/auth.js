import jwt from "jsonwebtoken";
import User from "../models/User.js";
import { HttpError } from "../errors/HttpError.js";

export async function requireAuth(request, response, next) {
  try {
    const header = request.headers.authorization || "";
    const token = header.startsWith("Bearer ") ? header.slice(7) : null;
    if (!token) throw new HttpError(401, "UNAUTHORIZED", "Authentication is required.");
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(payload.sub);
    if (!user) throw new HttpError(401, "UNAUTHORIZED", "User no longer exists.");
    request.user = user;
    next();
  } catch (error) {
    next(error?.name === "JsonWebTokenError" || error?.name === "TokenExpiredError"
      ? new HttpError(401, "UNAUTHORIZED", "Your session is invalid or has expired.")
      : error);
  }
}
