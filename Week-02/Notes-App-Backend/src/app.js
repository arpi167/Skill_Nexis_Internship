import express from "express";
import helmet from "helmet";
import { HttpError } from "./errors/HttpError.js";
import { errorHandler } from "./middleware/errorHandler.js";
import authRouter from "./routes/auth.js";
import notesRouter from "./routes/notes.js";

const app = express();

app.disable("x-powered-by");
app.use(helmet());
app.use(express.json({ limit: "16kb" }));

app.get("/health", (request, response) => {
  response.json({ status: "ok" });
});

app.use("/api/auth", authRouter);
app.use("/api/notes", notesRouter);

app.use((request, response, next) => {
  next(new HttpError(404, "ROUTE_NOT_FOUND", "Route was not found."));
});

app.use(errorHandler);

export default app;
