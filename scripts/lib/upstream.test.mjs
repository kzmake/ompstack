import assert from "node:assert/strict";
import { test } from "node:test";
import { versionOf } from "./upstream.mjs";

test("the version is the UTC date of the upstream change, with no leading zeros", () => {
  assert.equal(versionOf("2026-12-04T02:00:21.000Z"), "2026.12.4");
  assert.equal(versionOf("2027-01-05T00:00:00.000Z"), "2027.1.5");
  // 20:00 at UTC-6 on December 3 is already December 4 in UTC.
  assert.equal(versionOf("2026-12-03T20:00:21-06:00"), "2026.12.4");
});
