import assert from "node:assert/strict";
import { test } from "node:test";
import { greet } from "../src/greeting.mjs";

test("greets the name given", () => {
  assert.equal(greet("Ada"), "Hello, Ada.");
});
