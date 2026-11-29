import { Router } from "express";
import bcrypt from "bcryptjs";
import rateLimit from "express-rate-limit";
import { HttpError } from "../errors/HttpError.js";
import { requireAuth, signAccessToken } from "../middleware/requireAuth.js";
import { User } from "../models/User.js";

const router = Router();
const passwordSaltRounds = 12;

const authRateLimit = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: true,
  legacyHeaders: false,
  handler: (request, response) => {
    response.status(429).json({
      error: { code: "RATE_LIMITED", message: "Too many attempts. Try again later." },
    });
  },
});

function readCredentials(body, includeName = false) {
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    throw new HttpError(400, "INVALID_BODY", "Request body must be an object.");
  }

  const allowedFields = includeName
    ? new Set(["name", "email", "password"])
    : new Set(["email", "password"]);
  if (Object.keys(body).some((key) => !allowedFields.has(key))) {
    throw new HttpError(400, "INVALID_FIELD", "Request contains an unsupported field.");
  }

  const name = typeof body.name === "string" ? body.name.trim() : "";
  const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
  const password = typeof body.password === "string" ? body.password : "";

  if (includeName && (name.length < 1 || name.length > 80)) {
    throw new HttpError(400, "INVALID_NAME", "Name must be between 1 and 80 characters.");
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 254) {
    throw new HttpError(400, "INVALID_EMAIL", "A valid email address is required.");
  }
  if (
    password.length < 8 ||
    Buffer.byteLength(password, "utf8") > 72
  ) {
    throw new HttpError(
      400,
      "INVALID_PASSWORD",
      "Password must be at least 8 characters and no more than 72 UTF-8 bytes.",
    );
  }

  return { name, email, password };
}

function publicUser(user) {
  return { id: user.id, name: user.name, email: user.email };
}

router.post("/register", authRateLimit, async (request, response) => {
  const { name, email, password } = readCredentials(request.body, true);
  const passwordHash = await bcrypt.hash(password, passwordSaltRounds);
  const user = await User.create({ name, email, passwordHash });
  const token = signAccessToken(user.id);

  response.status(201).json({ data: { user: publicUser(user), token } });
});

router.post("/login", authRateLimit, async (request, response) => {
  const { email, password } = readCredentials(request.body);
  const user = await User.findOne({ email }).select("+passwordHash");
  const passwordMatches =
    user && (await bcrypt.compare(password, user.passwordHash));

  if (!passwordMatches) {
    throw new HttpError(401, "INVALID_CREDENTIALS", "Email or password is incorrect.");
  }

  const token = signAccessToken(user.id);
  response.json({ data: { user: publicUser(user), token } });
});

router.get("/me", requireAuth, async (request, response) => {
  const user = await User.findById(request.auth.userId);
  if (!user) {
    throw new HttpError(401, "INVALID_TOKEN", "Account for this token no longer exists.");
  }
  response.json({ data: { user: publicUser(user) } });
});

export default router;
