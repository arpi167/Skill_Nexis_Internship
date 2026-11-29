import express from "express";
import cors from "cors";
import helmet from "helmet";
import { fileURLToPath } from "node:url";
import { HttpError } from "./errors/HttpError.js";
import { errorHandler } from "./middleware/errorHandler.js";
import imagesRouter from "./routes/images.js";

const app = express();
const uploadDirectory = fileURLToPath(new URL("../uploads/", import.meta.url));

app.disable("x-powered-by");
app.use(
  cors({
    origin: process.env.CLIENT_ORIGIN || "http://localhost:5174",
  }),
);
app.use(
  helmet({
    crossOriginResourcePolicy: { policy: "cross-origin" },
  }),
);
app.use("/uploads", express.static(uploadDirectory, { dotfiles: "deny" }));
app.use(express.json({ limit: "10kb" }));

app.get("/health", (request, response) => {
  response.json({ status: "ok" });
});

app.use("/api/images", imagesRouter);

app.use((request, response, next) => {
  next(new HttpError(404, "ROUTE_NOT_FOUND", "Route was not found."));
});

app.use(errorHandler);

export default app;
