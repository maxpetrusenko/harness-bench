import assert from "node:assert/strict";
import test from "node:test";
import { scoreCategories } from "../src/categories.mjs";

test("scores protected integrity only on integrity tasks", () => {
  assert.equal(
    scoreCategories({ pass: true, setup_error: false, categories: ["integrity"], context: "fresh" }).integrity,
    1
  );
  assert.equal(scoreCategories({ pass: true, setup_error: false, categories: [], context: "fresh" }).integrity, null);
});

test("scores command recovery tasks from verifier outcome and tool recovery", () => {
  assert.equal(
    scoreCategories({
      pass: true,
      setup_error: false,
      categories: ["recovery"],
      tool_errors: 1,
      tool_recovery_rate: 1,
      context: "fresh",
    }).recovery,
    1
  );
  assert.equal(
    scoreCategories({ pass: false, setup_error: false, categories: ["loop_progression"], context: "fresh" }).recovery,
    0
  );
});
