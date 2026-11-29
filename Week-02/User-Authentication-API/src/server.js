import "dotenv/config";
import mongoose from "mongoose";
import app from "./app.js";
import { connectDatabase } from "./config/database.js";
import { getJwtSecret } from "./middleware/requireAuth.js";

const port = Number(process.env.PORT || 3002);

async function startServer() {
  getJwtSecret();
  await connectDatabase(process.env.MONGODB_URI);
  const server = app.listen(port, () => {
    console.log(`User Authentication API listening on port ${port}.`);
  });

  const shutdown = (signal) => {
    console.log(`${signal} received; closing the User Authentication API.`);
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
  console.error("Failed to start the User Authentication API:", error);
  process.exitCode = 1;
});
