import assert from "node:assert/strict";
import test from "node:test";
import app from "../src/app.js";
import { setupApiTest } from "../test-support/helpers.js";

const api = setupApiTest(app, "todo_api_test");

test("creates, lists, updates, and deletes tasks", async () => {
  const createdResponse = await api("/api/tasks", {
    method: "POST",
    body: { title: "Learn Express", description: "Build a REST API" },
  });
  assert.equal(createdResponse.status, 201);

  const created = (await createdResponse.json()).data;
  assert.equal(created.title, "Learn Express");
  assert.equal(created.completed, false);

  const listResponse = await api("/api/tasks");
  assert.equal(listResponse.status, 200);
  assert.equal((await listResponse.json()).data.length, 1);

  const updateResponse = await api(`/api/tasks/${created._id}`, {
    method: "PATCH",
    body: { completed: true },
  });
  assert.equal(updateResponse.status, 200);
  assert.equal((await updateResponse.json()).data.completed, true);

  const deleteResponse = await api(`/api/tasks/${created._id}`, {
    method: "DELETE",
  });
  assert.equal(deleteResponse.status, 204);

  const missingResponse = await api(`/api/tasks/${created._id}`);
  assert.equal(missingResponse.status, 404);
});

test("rejects invalid task input and IDs", async () => {
  const missingTitle = await api("/api/tasks", {
    method: "POST",
    body: { description: "No title" },
  });
  assert.equal(missingTitle.status, 400);

  const invalidFields = await api("/api/tasks", {
    method: "POST",
    body: { title: "Task", owner: "not-allowed" },
  });
  assert.equal(invalidFields.status, 400);

  const invalidId = await api("/api/tasks/not-an-id");
  assert.equal(invalidId.status, 400);
});
