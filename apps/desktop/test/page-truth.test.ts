// layer: logic
// How the harness of the built app asks its page whether an expression holds (`page-truth.ts`, issue #2067). The calls of the app itself stand in `built-app-failures.test.ts`.
import { runInNewContext } from "node:vm";
import { expect, it } from "vitest";
import { held, type Truth, truthOf } from "./page-truth";

/** What the harness reads of an expression, in a page of its own. */
const read = (expression: string): boolean => held(runInNewContext(truthOf(expression)) as Truth, "a state", expression);

it.each([
  ["1 === 1", true],
  ["'words'", true],
  ["({})", true],
  ["null", false],
  ["undefined", false],
  ["''", false],
  ["0", false],
  ["({ then: true })", true],
  // An act before the condition, as a case that acts at each look writes it.
  ["(globalThis.acted = true, globalThis.acted === false)", false],
  ["(() => { const box = null; return box !== null && box.width > 0; })()", false],
])("reads %s as %s", (expression, holds) => {
  expect(read(expression)).toBe(holds);
});

it.each(["Promise.resolve(false)", "(async () => false)()", "true && Promise.resolve(true)"])("fails at %s, naming what the case asked for and the expression", (expression) => {
  expect(() => read(expression)).toThrow(`the page was never asked for a state: the expression given is a promise, which is always true: ${expression}`);
});

it("lets an expression that throws fail as it failed", () => {
  expect(() => read("missing.part")).toThrow("missing is not defined");
});
