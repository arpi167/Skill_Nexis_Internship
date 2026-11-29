import jwt from "jsonwebtoken";
import { HttpError } from "../errors/HttpError.js";

const issuer = "skill-nexis-user-auth-api";
const audience = "skill-nexis-api";

export function getJwtSecret() {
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

export function requireAuth(request, response, next) {
  const authorization = request.get("authorization");
  const token = authorization?.match(/^Bearer\s+(\S+)$/i)?.[1];
  if (!token) {
    next(new HttpError(401, "AUTH_REQUIRED", "A Bearer token is required."));
    return;
  }

  const secret = getJwtSecret();
  try {
    const payload = jwt.verify(token, secret, {
      algorithms: ["HS256"],
      issuer,
      audience,
    });
    if (typeof payload === "string" || typeof payload.sub !== "string") {
      throw new Error("Token subject is missing.");
    }

    request.auth = { userId: payload.sub };
    next();
  } catch {
    next(new HttpError(401, "INVALID_TOKEN", "Token is invalid or has expired."));
  }
}
