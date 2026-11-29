import assert from "node:assert/strict";
import test from "node:test";
import app from "../src/app.js";
import { setupApiTest } from "../test-support/helpers.js";

if (!process.env.JWT_SECRET) {
  process.env.JWT_SECRET = "test-only-secret-with-at-least-32-characters";
}

const api = setupApiTest(app, "week3_task_manager_test");

async function register(email, name) {
  const response = await api("/api/auth/register", {
    method: "POST",
    body: { name, email, password: "a-secure-password" },
  });
  assert.equal(response.status, 201);
  return (await response.json()).data.token;
}

test("supports authenticated task CRUD, filtering, and owner isolation", async () => {
  const ownerToken = await register("owner@example.com", "Owner");
  const otherToken = await register("other@example.com", "Other");

  const create = await api("/api/tasks", {
    method: "POST",
    token: ownerToken,
    body: {
      title: "Prepare project demo",
      description: "Review the upload flow",
      priority: "high",
      dueDate: "2027-01-15",
    },
  });
  assert.equal(create.status, 201);
  const task = (await create.json()).data;
  assert.equal(task.status, "todo");
  assert.equal(task.priority, "high");

  const filtered = await api("/api/tasks?status=todo&priority=high&search=upload", {
    token: ownerToken,
  });
  assert.equal((await filtered.json()).data.length, 1);

  const invalidFilter = await api("/api/tasks?status=unknown", {
    token: ownerToken,
  });
  assert.equal(invalidFilter.status, 400);

  const update = await api(`/api/tasks/${task._id}`, {
    method: "PATCH",
    token: ownerToken,
    body: { status: "in-progress", priority: "medium" },
  });
  const updatedTask = (await update.json()).data;
  assert.equal(updatedTask.status, "in-progress");
  assert.equal(updatedTask.priority, "medium");

  const otherUserTasks = await api("/api/tasks", { token: otherToken });
  assert.equal((await otherUserTasks.json()).data.length, 0);

  const remove = await api(`/api/tasks/${task._id}`, {
    method: "DELETE",
    token: ownerToken,
  });
  assert.equal(remove.status, 204);
});
