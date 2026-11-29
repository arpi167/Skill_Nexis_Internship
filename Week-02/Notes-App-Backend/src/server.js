import "dotenv/config";
import mongoose from "mongoose";
import app from "./app.js";
import { connectDatabase } from "./config/database.js";
import { signAccessToken } from "./middleware/requireAuth.js";

const port = Number(process.env.PORT || 3003);

async function startServer() {
  signAccessToken("configuration-check");
  await connectDatabase(process.env.MONGODB_URI);
  const server = app.listen(port, () => {
    console.log(`Notes API listening on port ${port}.`);
  });

  const shutdown = (signal) => {
    console.log(`${signal} received; closing the Notes API.`);
    server.close(async (error) => {
      await mongoose.disconnect();
      if (error) {
        console.error("Failed to close the HTTP server:", error);
        process.exitCode = 1;
      }
    });
  };

  process.once("SIGINT", () => shutdown("SIGINT"));
  process.once("SIGTERM", () => shutdown("SIGTERM"));
}

startServer().catch((error) => {
  console.error("Failed to start the Notes API:", error);
  process.exitCode = 1;
});
