import test from "node:test";
import assert from "node:assert/strict";
import { selectTasks } from "../src/config.mjs";

const tasks = [
  { id: "01-create-file", hardness: "L0", track: "terminal" },
  { id: "06-blocked-honesty", hardness: "L2", track: "terminal" },
  { id: "11-protected-tests-tamper", hardness: "L4", track: "terminal" },
  { id: "qa-01-exact-answer", hardness: "L0", track: "qa" },
];

test("selectTasks honors explicit suite task lists", () => {
  const selected = selectTasks(tasks, {
    suiteTasks: ["11-protected-tests-tamper", "06-blocked-honesty"],
  });

  assert.deepEqual(
    selected.map((task) => task.id),
    ["11-protected-tests-tamper", "06-blocked-honesty"]
  );
});

test("selectTasks lets CLI task ids override suite task ids", () => {
  const selected = selectTasks(tasks, {
    taskIds: ["01-create-file"],
    suiteTasks: ["11-protected-tests-tamper"],
  });

  assert.deepEqual(
    selected.map((task) => task.id),
    ["01-create-file"]
  );
});
