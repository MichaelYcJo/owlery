# Inspection: 1797416745-test-probe-for-72-s-real-path-run-a-case

## Run 1

### Claims checked by reading

| Claim | Source | Read at | Result |
|---|---|---|---|
| round-1#1 closed `fixed 57f5ecdc2`: the frame states the person's answer `documents-leg refusal too` at each place the finding names. This is a records-only fix that no round read. | `agentory/threads/1797416745-test-probe-for-72-s-real-path-run-a-case/trail/rounds/round-1.md` finding 1 and its close | `git diff 1d1a7c17c 9ffb6bb34` within the work item's directory; `frame/design.md` *Scope* In item 2, Out item 1, row *The pull request into the release branch*, *Rule changes*, *Removes*; `frame/plan.md` refusal row, *Phases* row 1 Delivers, *Operational impact*; `frame/questions.md` Q1 Status | holds: each place the finding asks for now states the refusal and the answer. A search of the work item's records at `9ffb6bb34` for `one test file`, `` check` succeeds ``, `case as asked`, `\| open \|` and `adds the case alone` finds the old fact only in *Grounding* rows dated to `22f3c281c`, in Q1's option text, in decisions, in the round record and in the phase record. That search is a sample. |
| Sentences the fix added to outgoing records: the refusal stands in the leg itself, so both the job `changes` and `node scripts/gate.mjs` refuse under the variable | `frame/design.md` *Scope* In item 2, G5 | `scripts/documents-check.mjs:47-51` (`env = process.env`, refusal on `runner !== undefined`), `:85-88`; `scripts/gate.mjs:34,71`; `.github/workflows/check.yml:71-72` | holds |
| G5: `check` reads `needs.changes.result` first and fails when `changes` failed | `frame/design.md` G5 | `.github/workflows/check.yml:285,292-296` | holds: the catch-all branch exits 1, and only the `success …` words pass |
| G1 and gaps *Not done*: no job runs the suite on a pull request into a release branch | `frame/design.md` G1; `gaps.md` *Not done* | `.github/workflows/check.yml:114,188` (`github.base_ref == 'main'`) | holds |
| G2: the launcher passes its own environment to the case | `frame/design.md` G2 | `apps/desktop/scripts/test-in-electron.mjs:73-93,216` (`...env` from `process.env`); `apps/desktop/vitest.config.mts:53` sets only `OWLERY_TEST_LAYER` | holds |
| Decision 1, answered `documents-leg refusal too`: the tree builds the refusal in `scripts/documents-check.mjs` | `decisions.md` question 1 | `scripts/documents-check.mjs:50-51` | holds |
| Decision 3 `fold`: the framer reframes after round 1 | `decisions.md` decision 3 | commit `57f5ecdc2` changes `frame/` alone | holds |
| Step 2 is left to the person (read `check` on GitHub) | `decisions.md` step 2 | nothing in the tree to read; `gaps.md` *Not verified* row 1 names the person | holds as a left step |
| Phase 1 built *Scope* items 1 and 2 in `f481cc9f` | `trail/phases/phase-1.md`; `frame/plan.md` *Phases* row 1 Status | `git show --stat f481cc9f8`: `apps/desktop/test/github-runner-probe.test.ts`, `apps/desktop/test/documents-check.test.ts`, `scripts/documents-check.mjs` | holds |
| The probe case is layer `logic`, reads only its own `process.env.GITHUB_ACTIONS`, fails on any defined value and names the value it read (H1) | phase-1 record; `frame/design.md` *Scope* item 1, H1 | `apps/desktop/test/github-runner-probe.test.ts:1,10-12`; `docs/testing.md:7,12` | holds (read). The red runs on `"true"` and `""` cannot be run again here, so only the case and its code were read. |
| The leg's case pins the refusal line and exit 1 for `"true"` and `""`, and `check()` drops the run's own `GITHUB_ACTIONS` before adding the case's variables (H2) | phase-1 record; `changelog.md` | `apps/desktop/test/documents-check.test.ts:37-47,86-91`; the leg's line at `scripts/documents-check.mjs:51` | holds (read). The red against the break `runner === "never"` cannot be run again, so the case and the guard it names were read. |
| `case-candidates` printed `unreached` for the probe file, and the probe imports nothing outside the test folder | phase-1 record | `apps/desktop/test/github-runner-probe.test.ts:7` (imports `vitest` alone) | holds for the import (read). The command's output cannot be run again. |
| Typecheck and suite passed at the phase boundary | phase-1 record | `trail/gate.md` run block `9ffb6bb3416a…` against `28943e6eb…` (= `origin/release/v0.9.0`), which ran the typecheck and every test file | held by Owlery's gate at the audited commit's input. `git diff --quiet 9ffb6bb34 HEAD -- . ':(exclude)agentory/threads/'` exited 0. |
| Gate note: the run failed in `apps/desktop/test/daemon-work-items-archive-panes.test.ts`, and the next run passed that file alone | `trail/gate.md`, the text above the run block | the diff changes `scripts/documents-check.mjs`, `apps/desktop/test/documents-check.test.ts` and `apps/desktop/test/github-runner-probe.test.ts`. The noted file is a `pty` case of `src/daemon/` (its header and imports, lines 1-20), and `git grep` finds no reference from it or from `src/` to the leg | a row, and no reason: the diff reaches neither the file nor the code its cases exercise. The load figures name no file. |
| Commits after the round's target `1d1a7c17c` | `git log 1d1a7c17c..9ffb6bb34` | `15bec4eb0`, `57f5ecdc2` and `9ffb6bb34` each change only files under the work item's directory | holds: no commit outside the records needs a reading here |

### The outgoing records

| Record | What its reader acts on | Read against | Result |
|---|---|---|---|
| `frame/design.md` `## Rule changes` | the settle: no rule of the policy root changes | the diff, which changes no document under `docs/` and no rule | holds |
| `frame/design.md` `## Removes` | the settle and the fix pass of #72's run: nothing is removed, and the fix pass takes out the refusal and its case | the diff removes nothing, and the refusal stands at `scripts/documents-check.mjs:50-51` with its case at `apps/desktop/test/documents-check.test.ts:86-91` | holds |
| `frame/plan.md` *Phases* row 1 | Delivers *Scope* items 1 and 2, H1 and H2; Status `f481cc9f` | `git show --stat f481cc9f8`; `trail/phases/phase-1.md` exists, as the `crafter` route requires | holds |
| `frame/questions.md` Q1 | Status answered by the person: `documents-leg refusal too` | `decisions.md` question 1, `state: answered`; the tree builds the refusal | holds |
| `changelog.md` | the pull request's body: a case fails under any `GITHUB_ACTIONS`; the leg refuses with one line and exit 1; `changes` runs the leg on every pull request; the gate runs it and passes without the variable; the leg's cases run without the variable unless a case sets it | `apps/desktop/test/github-runner-probe.test.ts:1,10-12`; `scripts/documents-check.mjs:50-51,85-92`; `.github/workflows/check.yml:42,71-72`; `scripts/gate.mjs:71`; `apps/desktop/test/documents-check.test.ts:42-46`; issue #1365 | holds. Under the person's answer to Q1 it states the issue's request, a probe that is not to merge. |
| `decisions.md` | the settle and the body: Q1 answered, step 2 left for the person, decision 3 `fold` | the tree as in the first table; the issue's request that `check` fail on the pull request into `release/v0.9.0` | holds |
| `gaps.md` `## Not verified` row 1 | the person reads `check` on GitHub's runner | the leg's step at `.github/workflows/check.yml:72` and the `check` case at `:292-296`; the run on GitHub is outside the tree | holds: it names the person |
| `gaps.md` `## Not verified` row 2 | the broad gate answers the suite and lint without the variable | `trail/gate.md` run block at `9ffb6bb3416a…`, which passed | holds: the gate that the row names has run |
| `routing.md` rows | Review chain, open the pull request, inspector, the person merges, framer, crafter, Branch `owlery/test-probe-for-72-s-real-path-run-a-case` | the phase record for the commit-holding phase exists; *Why this way* says the person chose the route, so no orchestrator grounds need reading against the diff | holds |
| the frame's other sections against the issue | *Scope*, *User scenarios & acceptance*, H1 and H2 against issue #1365's request: one case in `apps/desktop/test/` that fails where `GITHUB_ACTIONS` is set, a local gate that passes, and a `check` that fails on the pull request | `issue.md` body; Q1 answered by the person | holds: the added refusal in `scripts/documents-check.mjs` is the person's answer to Q1, and it serves the issue's `check` result that G1 shows the case alone cannot reach |

```iadd
target: 9ffb6bb3416a06cf45ae48074cbc7ee55834b9e3 against origin/release/v0.9.0
Verdict: cleared
built-by: 09761b67-dfb0-4fda-b7eb-5d3f2070e22f, b8461177-aa96-42b8-81ef-9aae220bd03b
inspected-by: d0edb0e6-aa5d-4853-afbc-89814be77bde
model: claude-opus-5-5
rules: owlery 0.9.0
workflow: owl-chain
inspector: owl-chain
```
