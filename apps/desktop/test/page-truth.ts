// Whether an expression of the built app's page holds, as the harness asks for
// it (issue #2067): `BuiltApp#until` and `BuiltApp#reload` of
// `apps/desktop/test/built-app.ts`, and `readKeyboard` of
// `apps/desktop/test/keyboard-trail.ts`. A promise is true whatever it settles
// to, so a wait on one ended at its first reading and could never fail. The
// page says that the value is a promise, and the harness fails there. It does
// not await it, since a wait could then stand on one promise past its bound: a
// case that wants a promise's value awaits it with `BuiltApp#evaluate`.

/** What the page answers of an expression: whether it holds, or that its value is a promise. */
export type Truth = boolean | "promise";

/** The page's expression that answers the truth of `expression`. It opens with the expression, since an error of the debugging port that names the call quotes its start. */
export function truthOf(expression: string): string {
  return `[${expression}].map((given) => (typeof given?.then === "function" ? "promise" : Boolean(given)))[0]`;
}

/** Whether the expression held, as the page answered `truthOf` of it. It fails where the value was a promise, naming `what` the case asked for and the expression. */
export function held(truth: Truth, what: string, expression: string): boolean {
  if (truth === "promise") throw new Error(`the page was never asked for ${what}: the expression given is a promise, which is always true: ${expression}`);
  return truth;
}
