import assert from "node:assert/strict";
import test from "node:test";
import app from "../src/app.js";
import { setupApiTest } from "../test-support/helpers.js";

if (!process.env.JWT_SECRET) {
  process.env.JWT_SECRET = "test-only-secret-with-at-least-32-characters";
}

const api = setupApiTest(app, "user_auth_api_test");

test("registers users, verifies passwords, and protects the profile route", async () => {
  const registration = await api("/api/auth/register", {
    method: "POST",
    body: {
      name: "Test User",
      email: "Test.User@example.com",
      password: "a-secure-password",
    },
  });
  assert.equal(registration.status, 201);

  const registrationData = (await registration.json()).data;
  assert.equal(registrationData.user.email, "test.user@example.com");
  assert.equal("passwordHash" in registrationData.user, false);
  assert.ok(registrationData.token);

  const duplicate = await api("/api/auth/register", {
    method: "POST",
    body: {
      name: "Test User",
      email: "test.user@example.com",
      password: "a-secure-password",
    },
  });
  assert.equal(duplicate.status, 409);

  const rejectedLogin = await api("/api/auth/login", {
    method: "POST",
    body: { email: "test.user@example.com", password: "wrong-password" },
  });
  assert.equal(rejectedLogin.status, 401);

  const login = await api("/api/auth/login", {
    method: "POST",
    body: {
      email: "test.user@example.com",
      password: "a-secure-password",
    },
  });
  assert.equal(login.status, 200);
  const loginData = (await login.json()).data;

  const profile = await api("/api/auth/me", { token: loginData.token });
  assert.equal(profile.status, 200);
  assert.equal((await profile.json()).data.user.name, "Test User");

  const unauthorized = await api("/api/auth/me");
  assert.equal(unauthorized.status, 401);
});

test("rejects invalid registration input", async () => {
  const response = await api("/api/auth/register", {
    method: "POST",
    body: { name: "", email: "not-an-email", password: "short" },
  });
  assert.equal(response.status, 400);
});
