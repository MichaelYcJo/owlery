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

## Run 2

### Claims checked by reading

| Claim | Source | Read at | Result |
|---|---|---|---|
| Run 1 cleared `9ffb6bb34`. This run stands on that section for every claim whose coordinate no commit since `9ffb6bb34` touched: G1, G2 and G5 against the workflow and the gate, decisions 1 and 3, phase 1's record, and the probe case's layer and import | `agentory/threads/1797416745-test-probe-for-72-s-real-path-run-a-case/inspection.md` *Run 1* | `git log 9ffb6bb34..b61c80d4e` lists `f24f208ac`, `e1da281ac`, `fc3d63e55`, `74199ea87`, `1f3ecc6f3`, `0e57bbe2b`, `63e19e701`, `c5b8d1c9b`, `98afe049c` and `b61c80d4e`. `74199ea87` is the only one of them that changes a path outside the work item's directory: `scripts/documents-check.mjs` and `apps/desktop/test/documents-check.test.ts`. `git diff --quiet 9ffb6bb34 b61c80d4e -- .github scripts/gate.mjs` exited 0 | stands on run 1 for those claims |
| batch-1 comment 1, closed `fixed 74199ea87`: the fix takes the refusal and its case out, and puts both files back to their text before the probe | `trail/comments/batch-1.md` comment 1 and its close | `git diff --quiet f481cc9f8^ b61c80d4e -- scripts apps/desktop/test/documents-check.test.ts` exited 0. `scripts/documents-check.mjs:41` is `documentsCheck(root)`, and nothing in the file reads `env` or `GITHUB_ACTIONS`. Its only callers are `:78` and `scripts/gate.mjs:71`. `git diff --stat origin/release/v0.9.0...b61c80d4e` outside the work item's directory lists `apps/desktop/test/github-runner-probe.test.ts` alone | holds. Round 2 also read this fix in its range `1d1a7c17c..1f3ecc6f3` |
| round-2#1, closed `fixed 98afe049c`, is a records-only fix that no round read: the frame no longer states the refusal in the present tense at the places the finding names | `trail/rounds/round-2.md` finding 1 and its close | `98afe049c` and `b61c80d4e` change only `frame/` and `round-2.md`. At `b61c80d4e`, these places bound the refusal to `f481cc9f8` until `74199ea87`, or state the end without it: `frame/design.md:24` (In item 2), `:28` (Out item 1), `:40` and `:41` (acceptance rows), `:48` (H2), and `:53` and `:58` (the `why:` lines). So do `frame/plan.md:10`, `:21`, `:22`, `:23`, `:25`, `:32` and `:44`, and `frame/questions.md:8` | holds: each place says what the finding asked |
| Other statements of the refusal's fact in the outgoing records | the same close | I searched `git grep -n -e refus -e 'exit 1' -e 'exits 1' -e 'fails with' -e H2 -e GITHUB_ACTIONS b61c80d4e` over `frame/`, `changelog.md`, `gaps.md`, `routing.md` and `decisions.md`. Besides the places above, it found the *Grounding* rows dated to `22f3c281c`, the option text of Q1 and question 1, the grounds of decisions 3 and 5, step 2, and `changelog.md:6` | holds. None of these states the refusal as present at the audited commit. This search is a sample under rule 12 |
| Decision 4 `route`: every `location:` of round-2#1 is in the frame, so the finding is located in the records alone | `decisions.md` decision 4 | `round-2.md` finding 1's `location:` line: every path is under the work item's `frame/` | holds |
| Decision 5 `fold`: the framer reframes after round 2 | `decisions.md` decision 5 | commit `98afe049c` changes `frame/design.md`, `frame/plan.md` and `frame/questions.md` alone | holds |
| The refusal stood at the head where `check` failed | `gaps.md:7`; `trail/comments/batch-1.md` (the person's finding at head `e1da281ac`) | `git merge-base --is-ancestor f481cc9f8 e1da281ac` exited 0, and `74199ea87` is not an ancestor of `e1da281ac`. `git show e1da281ac:scripts/documents-check.mjs` holds the refusal at `:50-51` | holds (read). The log of run 49780201536 is outside the tree |
| The broad gate's newest run holds at the audited commit's input | `trail/gate.md`, run block `b61c80d4e73b…` against `28943e6eb…` | `origin/release/v0.9.0` is `28943e6eb`, which is also the merge base. HEAD `1fa312b44` follows `b61c80d4e` and changes `trail/gate.md` alone | holds, by Owlery's gate |
| Gate note: the text above the newest broad-gate block says the gate at `b61c80d4e73b` ran the typecheck and 9 test files since its run at `9ffb6bb3416a` and passed, and it gives the load figures | `trail/gate.md`, the text between the `9ffb6bb34` block and the `b61c80d4e` block | the diff | a row, and no reason: the note names no file the gate passed over. The note about `daemon-work-items-archive-panes.test.ts` sits above the older block and gives no reason |

### The outgoing records

| Record | What its reader acts on | Read against | Result |
|---|---|---|---|
| `frame/design.md` `## Rule changes` | the settle: no rule of the policy root changes, and the refusal was added at `f481cc9f8` and taken out at `74199ea87` | the diff since the base changes no document and no rule; the revert is shown in the first table | holds |
| `frame/design.md` `## Removes` | the settle: at its end the work adds one test file and removes nothing, and the fix pass kept the test file | outside the work item's directory, the net diff is `apps/desktop/test/github-runner-probe.test.ts` alone, with 14 lines added; `gaps.md` *Not done* item 2 gives the grounds | holds |
| `frame/plan.md` *Phases* row 1 | Delivers *Scope* item 1 and H1, and item 2 and H2 for the probe's commits only. Verified by: at the head, the leg exits 0 with or without the variable. Status `f481cc9f` | `scripts/documents-check.mjs:41,78,88` reads no variable. `check()` in `apps/desktop/test/documents-check.test.ts` passes `process.env` and has no case on the variable. `trail/phases/phase-1.md` exists, as the `crafter` route requires | holds (read). I ran nothing again |
| `frame/questions.md` Q1 and the line at `:8` | Q1 is answered `documents-leg refusal too`, and the refusal reached the gate's run of the leg while it stood | `decisions.md` question 1 `state: answered`; `scripts/gate.mjs:71` calls `runDocumentsCheck` | holds |
| `changelog.md` | the pull request's body. Bullet 1: the probe case fails under any value of the variable and names the value. Bullet 2: the leg reads the documents alone again; the refusal failed `changes` on the pull request; the fix pass took the refusal and its case out, back to their text before the probe | `apps/desktop/test/github-runner-probe.test.ts:1,10-12`; the revert check in the first table; the person's batch-1 finding that `changes` failed at `e1da281ac`; issue #1365 | holds |
| `decisions.md` | the settle and the body: question 1 answered, step 2 left, decisions 3, 4 and 5 | the first table. Step 2 asks the person to confirm that `changes` failed at the probe's head. Nothing at the audited commit contradicts that, and the person's batch-1 finding reports the failure. Round 2 noted it only as a nit | holds. `state: left` is the person's to change and misleads no act |
| `gaps.md` `## Not verified` row 1 (closed) | the failure of `changes` at `e1da281ac` on run 49780201536 | the refusal stands at `e1da281ac` (first table); the person's batch-1 record names the same head and run | holds as far as the tree reaches. The run's log is outside it |
| `gaps.md` `## Not verified` row 2 | the person reads `check` succeeding at a head that holds `74199ea87` | the leg holds no refusal at `b61c80d4e`. The workflow is unchanged since run 1 read G1 and the `check` case (`git diff --quiet` on `.github` exited 0) | holds: it names the person |
| `gaps.md` `## Not verified` row 3 | the broad gate answers the suite and the lint | `trail/gate.md` run block at `b61c80d4e`, passed | holds |
| `routing.md` rows | Review chain, open the pull request, inspector, the person merges, framer, crafter, Branch `owlery/test-probe-for-72-s-real-path-run-a-case` | the one commit-holding phase has its record. *Why this way* says the person chose the route | holds |
| the frame's other sections against the issue | *Scope*, the acceptance rows, H1 and H2 against issue #1365: one case in `apps/desktop/test/` that fails where `GITHUB_ACTIONS` is set, a `check` that fails on the pull request, and the way back to a cleared inspection | `issue.md` body; the person's answer to Q1 | holds: the case stays as asked. The refusal served the failing `check`, and taking it out is the way back the issue describes |

```iadd
target: b61c80d4e73b41e0d45b87e62a7adb91b589e61b against origin/release/v0.9.0
Verdict: cleared
built-by: 09761b67-dfb0-4fda-b7eb-5d3f2070e22f, b8461177-aa96-42b8-81ef-9aae220bd03b, 62fd0c47-5e09-425d-aa94-9b5a8ba9d60c, 614343c0-9b65-47ff-93aa-8ef064ad00fc
inspected-by: 17df95c8-03cf-47ed-a652-9c120bd1a792
model: claude-opus-5-5
rules: owlery 0.9.0
workflow: owl-chain
inspector: owl-chain
```
