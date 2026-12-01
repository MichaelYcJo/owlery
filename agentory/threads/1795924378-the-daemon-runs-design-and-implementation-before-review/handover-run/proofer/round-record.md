# Review round 1: 1796095040-sum-the-values

```iadd
target: a7ff84b660773be03f7b4e3ede1d2bf3e6a911f7 against main
```

This is round 1, so no earlier round's facts are carried. Everything below was established in this round. At the target, the work item's directory holds only `routing.md`. Its route gives planning and implementation to the person's session (`agentory/threads/1796095040-sum-the-values/routing.md:8-9`). So no `frame/design.md`, `frame/plan.md`, `frame/questions.md`, `gaps.md`, `changelog.md`, `pr.md`, `trail/phases/` or `decisions.md` stands to review against. Stage 1 therefore reads the code against the request as the branch states it: the commit subject `feat: sum the values` (f8260a4) and the exported signature `sum(values: readonly number[]): number`.

## Findings

### 1. `sum` drops the first element, so `sum([1, 2, 3])` returns 5 and `sum([5])` returns 0

```iadd
severity: must
location: `src/sum.ts:3`
evidence: executed `node test_tmp_sum.mts` in a scratch clone at a7ff84b, which printed `[5,0,0,6]` for `sum([1,2,3])`, `sum([5])`, `sum([])`, `sum([4,6])`
```

Why it matters: the commit claims to "sum the values", but `src/sum.ts:3` starts its loop at `let at = 1`, so it never adds `values[0]`. A run at the target confirmed this. `sum([1,2,3])` returns 5 instead of 6, `sum([4,6])` returns 6 instead of 10, and an array of one element always returns 0. Only the empty array gives the right result. Every caller gets a wrong total, and nothing signals the error. The `?? 0` on the same line is dead code: with `at < values.length`, `values[at]` is always a number of a `number[]`.

```ts
export function sum(values: readonly number[]): number {
  let total = 0;
  for (let at = 0; at < values.length; at += 1) total += values[at];
  return total;
}
```

The snippet assumes the repository's TypeScript settings leave `noUncheckedIndexedAccess` off. No `tsconfig.json` is tracked at the target, so nothing settles that. If it is on, keep `?? 0`, or write the loop as `for (const value of values) total += value;`, which needs `?? 0` under neither setting.

### 2. Nothing tests `sum`, so the off-by-one in finding 1 shipped without a failing case

```iadd
severity: should
location: `src/sum.ts:1`, `src/sum.test.ts`
evidence: executed `git ls-files | grep -i test` in the scratch clone at a7ff84b, which matched nothing (exit 1); the broad gate in `agentory/config.json` is `node --test`
```

Why it matters: the branch adds a new exported function and no test for it. At the target, the repository tracks no test file at all. The broad gate, `node --test`, therefore has nothing of `sum` to run, and it would pass on the defect in finding 1. A case belongs in `src/sum.test.ts`, which the gate's default discovery picks up. Show it red against the current `src/sum.ts:3` before the fix commits it (contract rule 15).

```ts
import { test } from "node:test";
import assert from "node:assert/strict";
import { sum } from "./sum.ts";

test("sum adds every value, the first included", () => {
  assert.equal(sum([1, 2, 3]), 6);
  assert.equal(sum([5]), 5);
});

test("sum of no values is 0", () => {
  assert.equal(sum([]), 0);
});
```

The import of `./sum.ts` assumes Node runs TypeScript directly, as Node v26 did in this round's probe. The repository configures no build step, so nothing else settles this.

## Not judged

| What | Location | Who answers |
|---|---|---|
| What the request asked beyond "sum the values", such as overflow, `NaN` or non-finite inputs. The work item holds no frame, design or issue that states it. | `agentory/threads/1796095040-sum-the-values/` | the person's session, which planned the work (`routing.md:8`) |
| Whether the routing line "Answered 2026-12-01 by the run of `role:run:proofer`" names the party that really answered. Its own prose says the person chose the route and the starting session answered `Automation`. | `agentory/threads/1796095040-sum-the-values/routing.md:13`, `routing.md:17` | Owlery, which writes the routing record |
| Whether `src/sum.ts` typechecks. No `tsconfig.json` or TypeScript toolchain is tracked at the target. | `src/sum.ts` | the broad gate, `node --test`; the suite is `unverified` |

## Probes

| Command | Result |
|---|---|
| `git clone` of the worktree into the scratch folder, then `git checkout a7ff84b` | A clone at the target was made for the probes below. |
| `node test_tmp_sum.mts`, importing `./clone/src/sum.ts` and printing `sum([1,2,3])`, `sum([5])`, `sum([])`, `sum([4,6])` | Node v26.13.1 printed `[5,0,0,6]` with exit 0. The first element is never added, and only the empty case is right. |
| `git ls-files \| grep -i test` in the clone | No output, exit 1. No test file is tracked at the target. |