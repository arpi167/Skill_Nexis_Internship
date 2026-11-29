import assert from "node:assert/strict";
import { unlink } from "node:fs/promises";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { after, test } from "node:test";
import app from "../src/app.js";
import { setupApiTest } from "../test-support/helpers.js";

const api = setupApiTest(app, "week3_image_upload_test");
const uploadDirectory = fileURLToPath(new URL("../uploads/", import.meta.url));
const createdFiles = [];

after(async () => {
  await Promise.all(
    createdFiles.map((filename) => unlink(join(uploadDirectory, filename))),
  );
});

test("validates uploaded image content and serves saved gallery images", async () => {
  const invalidImageForm = new FormData();
  invalidImageForm.append(
    "image",
    new Blob(["not an image"], { type: "image/png" }),
    "not-an-image.png",
  );
  const invalidImage = await api("/api/images", {
    method: "POST",
    body: invalidImageForm,
  });
  assert.equal(invalidImage.status, 415);

  const pngBytes = Buffer.from(
    "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=",
    "base64",
  );
  const validImageForm = new FormData();
  validImageForm.append(
    "image",
    new Blob([pngBytes], { type: "image/png" }),
    "pixel.png",
  );

  const uploadResponse = await api("/api/images", {
    method: "POST",
    body: validImageForm,
  });
  assert.equal(uploadResponse.status, 201);
  const image = (await uploadResponse.json()).data;
  createdFiles.push(image.filename);
  assert.equal(image.mimeType, "image/png");

  const gallery = await api("/api/images");
  assert.equal((await gallery.json()).data.length, 1);

  const imageResponse = await api(image.url);
  assert.equal(imageResponse.status, 200);
  assert.match(imageResponse.headers.get("content-type"), /image\/png/);
});
