import assert from "node:assert/strict";
import test from "node:test";
import app from "../src/app.js";
import { setupApiTest } from "../test-support/helpers.js";

if (!process.env.JWT_SECRET) {
  process.env.JWT_SECRET = "test-only-secret-with-at-least-32-characters";
}

const api = setupApiTest(app, "notes_app_test");

async function register(name, email) {
  const response = await api("/api/auth/register", {
    method: "POST",
    body: { name, email, password: "a-secure-password" },
  });
  assert.equal(response.status, 201);
  return (await response.json()).data.token;
}

test("protects note CRUD and isolates notes by user", async () => {
  const firstUserToken = await register("First User", "first@example.com");
  const secondUserToken = await register("Second User", "second@example.com");

  const unauthorized = await api("/api/notes");
  assert.equal(unauthorized.status, 401);

  const createdResponse = await api("/api/notes", {
    method: "POST",
    token: firstUserToken,
    body: { title: "First note", content: "Private content" },
  });
  assert.equal(createdResponse.status, 201);
  const note = (await createdResponse.json()).data;

  const ownNotes = await api("/api/notes", { token: firstUserToken });
  assert.equal((await ownNotes.json()).data.length, 1);

  const otherNotes = await api("/api/notes", { token: secondUserToken });
  assert.equal((await otherNotes.json()).data.length, 0);

  const hiddenNote = await api(`/api/notes/${note._id}`, {
    token: secondUserToken,
  });
  assert.equal(hiddenNote.status, 404);

  const updatedResponse = await api(`/api/notes/${note._id}`, {
    method: "PATCH",
    token: firstUserToken,
    body: { content: "Updated private content" },
  });
  assert.equal(updatedResponse.status, 200);
  assert.equal(
    (await updatedResponse.json()).data.content,
    "Updated private content",
  );

  const deletedResponse = await api(`/api/notes/${note._id}`, {
    method: "DELETE",
    token: firstUserToken,
  });
  assert.equal(deletedResponse.status, 204);

  const missingNote = await api(`/api/notes/${note._id}`, {
    token: firstUserToken,
  });
  assert.equal(missingNote.status, 404);
});
