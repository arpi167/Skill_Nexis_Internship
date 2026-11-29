import jwt from "jsonwebtoken";
import mongoose from "mongoose";
import { HttpError } from "../errors/HttpError.js";
import { User } from "../models/User.js";

const issuer = "skill-nexis-notes-api";
const audience = "skill-nexis-api";

function getJwtSecret() {
  const secret = process.env.JWT_SECRET;
  if (!secret || Buffer.byteLength(secret, "utf8") < 32) {
    throw new Error("JWT_SECRET must contain at least 32 characters.");
  }
  return secret;
}

export function signAccessToken(userId) {
  return jwt.sign({}, getJwtSecret(), {
    algorithm: "HS256",
    subject: userId,
    issuer,
    audience,
    expiresIn: "1h",
  });
}

export async function requireAuth(request, response, next) {
  const authorization = request.get("authorization");
  const token = authorization?.match(/^Bearer\s+(\S+)$/i)?.[1];
  if (!token) {
    next(new HttpError(401, "AUTH_REQUIRED", "A Bearer token is required."));
    return;
  }

  const secret = getJwtSecret();
  let payload;
  try {
    payload = jwt.verify(token, secret, {
      algorithms: ["HS256"],
      issuer,
      audience,
    });
  } catch {
    next(new HttpError(401, "INVALID_TOKEN", "Token is invalid or has expired."));
    return;
  }

  if (
    typeof payload === "string" ||
    typeof payload.sub !== "string" ||
    !mongoose.isValidObjectId(payload.sub)
  ) {
    next(new HttpError(401, "INVALID_TOKEN", "Token is invalid or has expired."));
    return;
  }

  const userExists = await User.exists({ _id: payload.sub });
  if (!userExists) {
    next(new HttpError(401, "INVALID_TOKEN", "Account for this token no longer exists."));
    return;
  }

  request.auth = { userId: payload.sub };
  next();
}
