import mongoose from "mongoose";
import { after, before } from "node:test";

export function setupApiTest(app, databasePrefix) {
  let server;
  let baseUrl;
  const databaseName = `${databasePrefix}_${process.pid}_${Date.now()}_${Math.random()
    .toString(36)
    .slice(2, 8)}`;

  before(async () => {
    const uri = process.env.MONGODB_URI_TEST || "mongodb://127.0.0.1:27017";
    await mongoose.connect(uri, { dbName: databaseName });
    server = app.listen(0, "127.0.0.1");
    await new Promise((resolve) => server.once("listening", resolve));
    baseUrl = `http://127.0.0.1:${server.address().port}`;
  });

  after(async () => {
    if (server) {
      await new Promise((resolve, reject) => {
        server.close((error) => (error ? reject(error) : resolve()));
      });
    }
    if (mongoose.connection.readyState === 1) {
      await mongoose.connection.dropDatabase();
      await mongoose.disconnect();
    }
  });

  return async function apiRequest(path, { body, token, ...options } = {}) {
    const headers = { ...options.headers };
    const isFormData = typeof FormData !== "undefined" && body instanceof FormData;
    if (body !== undefined && !isFormData) {
      headers["content-type"] = "application/json";
    }
    if (token) {
      headers.authorization = `Bearer ${token}`;
    }

    return fetch(`${baseUrl}${path}`, {
      ...options,
      headers,
      body:
        body === undefined || isFormData
          ? body
          : JSON.stringify(body),
    });
  };
}
