import express from "express";
import cors from "cors";
import helmet from "helmet";
import { HttpError } from "./errors/HttpError.js";
import { errorHandler } from "./middleware/errorHandler.js";
import authRouter from "./routes/auth.js";
import tasksRouter from "./routes/tasks.js";

const app = express();

app.disable("x-powered-by");
app.use(
  cors({
    origin: process.env.CLIENT_ORIGIN || "http://localhost:5175",
  }),
);
app.use(helmet());
app.use(express.json({ limit: "10kb" }));

app.get("/health", (request, response) => {
  response.json({ status: "ok" });
});

app.use("/api/auth", authRouter);
app.use("/api/tasks", tasksRouter);

app.use((request, response, next) => {
  next(new HttpError(404, "ROUTE_NOT_FOUND", "Route was not found."));
});

app.use(errorHandler);

export default app;
