import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const schema = JSON.parse(await readFile(
  new URL("../specs/plugin-manifest-v1.schema.json", import.meta.url),
  "utf8"
));

test("schema declares the v1 object contract and rejects unknown top-level fields", () => {
  assert.equal(schema.$schema, "https://json-schema.org/draft/2020-12/schema");
  assert.equal(schema.type, "object");
  assert.equal(schema.additionalProperties, false);
  assert.deepEqual(schema.required, ["schema", "pluginId", "version", "packageDigest", "permissions"]);
  assert.equal(schema.properties.schema.const, 1);
});

test("all declared regular-expression patterns compile and match canonical examples", () => {
  const p = schema.properties;
  const pluginId = new RegExp(p.pluginId.pattern);
  const semver = new RegExp(p.version.pattern);
  const digest = new RegExp(p.packageDigest.pattern);
  const permission = new RegExp(p.permissions.items.pattern);
  const actionId = new RegExp(p.actions.items.properties.id.pattern);
  const name = new RegExp(p.name.pattern);

  assert.equal(pluginId.test("com.example.katia.weather"), true);
  assert.equal(pluginId.test("../bad"), false);
  assert.equal(semver.test("1.2.3-alpha.1+build.7"), true);
  assert.equal(semver.test("01.2.3"), false);
  assert.equal(digest.test("sha256:" + "a".repeat(64)), true);
  assert.equal(permission.test("katia.weather.read"), true);
  assert.equal(permission.test("../bad"), false);
  assert.equal(actionId.test("forecast.read"), true);
  assert.equal(actionId.test("../unsafe"), false);
  assert.equal(name.test("Weather"), true);
  assert.equal(name.test("  "), false);
  assert.equal(name.test("Line one\nLine two"), true);
});

test("permission and action arrays retain explicit bounds and uniqueness", () => {
  const p = schema.properties;
  assert.equal(p.permissions.minItems, 1);
  assert.equal(p.permissions.maxItems, 32);
  assert.equal(p.permissions.uniqueItems, true);
  assert.equal(p.actions.maxItems, 64);
  assert.equal(p.actions.items.additionalProperties, false);
  assert.deepEqual(p.actions.items.required, ["id", "requiredPermissions"]);
  assert.equal(p.actions.items.properties.requiredPermissions.maxItems, 32);
  assert.equal(p.actions.items.properties.requiredPermissions.uniqueItems, true);
});

test("optional display metadata keeps documented size limits", () => {
  assert.equal(schema.properties.name.maxLength, 80);
  assert.equal(schema.properties.description.maxLength, 500);
});
