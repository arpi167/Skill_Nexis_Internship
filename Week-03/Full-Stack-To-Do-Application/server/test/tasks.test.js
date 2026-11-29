import assert from "node:assert/strict";
import test from "node:test";
import app from "../src/app.js";
import { setupApiTest } from "../test-support/helpers.js";

if (!process.env.JWT_SECRET) {
  process.env.JWT_SECRET = "test-only-secret-with-at-least-32-characters";
}

const api = setupApiTest(app, "week3_todo_test");

async function register(email, name) {
  const response = await api("/api/auth/register", {
    method: "POST",
    body: { name, email, password: "a-secure-password" },
  });
  assert.equal(response.status, 201);
  return (await response.json()).data.token;
}

test("authenticates users and limits task CRUD to each owner", async () => {
  const firstUserToken = await register("first@example.com", "First User");
  const secondUserToken = await register("second@example.com", "Second User");

  const unauthorized = await api("/api/tasks");
  assert.equal(unauthorized.status, 401);

  const create = await api("/api/tasks", {
    method: "POST",
    token: firstUserToken,
    body: { title: "Finish the React form", description: "Validate required fields" },
  });
  assert.equal(create.status, 201);
  const task = (await create.json()).data;

  const anotherUsersTasks = await api("/api/tasks", { token: secondUserToken });
  assert.equal((await anotherUsersTasks.json()).data.length, 0);

  const filteredTasks = await api("/api/tasks?completed=false", {
    token: firstUserToken,
  });
  assert.equal((await filteredTasks.json()).data.length, 1);

  const update = await api(`/api/tasks/${task._id}`, {
    method: "PATCH",
    token: firstUserToken,
    body: { completed: true },
  });
  assert.equal((await update.json()).data.completed, true);

  const completedTasks = await api("/api/tasks?completed=true", {
    token: firstUserToken,
  });
  assert.equal((await completedTasks.json()).data.length, 1);

  const otherOwnerRead = await api(`/api/tasks/${task._id}`, {
    token: secondUserToken,
  });
  assert.equal(otherOwnerRead.status, 404);

  const deleteTask = await api(`/api/tasks/${task._id}`, {
    method: "DELETE",
    token: firstUserToken,
  });
  assert.equal(deleteTask.status, 204);
});
