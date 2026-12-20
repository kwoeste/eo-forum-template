import { describe, it } from "node:test";
import assert from "node:assert";
import { normalizeEqIq } from "../src/lib/eq-iq.js";

describe("normalizeEqIq", () => {
  it("returns EQ for valid EQ values", () => {
    assert.strictEqual(normalizeEqIq("EQ"), "EQ");
    assert.strictEqual(normalizeEqIq("eq"), "EQ");
    assert.strictEqual(normalizeEqIq("Eq"), "EQ");
  });

  it("returns IQ for valid IQ values", () => {
    assert.strictEqual(normalizeEqIq("IQ"), "IQ");
    assert.strictEqual(normalizeEqIq("iq"), "IQ");
    assert.strictEqual(normalizeEqIq("Iq"), "IQ");
  });

  it("returns null for invalid values", () => {
    assert.strictEqual(normalizeEqIq(null), null);
    assert.strictEqual(normalizeEqIq(undefined), null);
    assert.strictEqual(normalizeEqIq(""), null);
    assert.strictEqual(normalizeEqIq("invalid"), null);
    assert.strictEqual(normalizeEqIq("both"), null);
  });
});
