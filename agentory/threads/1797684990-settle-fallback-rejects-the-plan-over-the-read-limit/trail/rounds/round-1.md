# Review round 1: 1797684990-settle-fallback-rejects-the-plan-over-the-read-limit

```aicd
target: 936924e6c against origin/release/v0.12.0
```

This is the first round, so it carried no fact from an earlier round: every coordinate below was opened at the target. The round read issue #1605 through `gh issue view 1605`, the branch's `routing.md`, the diff against `origin/release/v0.12.0` (merge base `8cf2f2bcc`) and the code it calls, before it opened the frame and the phase record. `agentory/parity.json` is not declared, so no parity review applies.

## Findings

### 1. The new daemon case asserts through a daemon what the plan's process-layer case already holds, so the daemon layer carries a duplicate case

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/test/daemon-settle.test.ts:78-97`, `agentory/threads/1797684990-settle-fallback-rejects-the-plan-over-the-read-limit/frame/design.md:44`, `agentory/threads/1797684990-settle-fallback-rejects-the-plan-over-the-read-limit/frame/plan.md:31`
evidence: read `apps/desktop/test/daemon-settle.test.ts:1-9`, `apps/desktop/test/daemon-settle.test.ts:58-97`, `apps/desktop/test/daemon-settle.test.ts:159`, `apps/desktop/test/settle-removal.test.ts:162-192`, `apps/desktop/src/daemon/daemon-settle.ts:31-35`, `docs/testing.md:26`, `docs/testing.md:34`; executed `git grep -n chmodSync -- apps/desktop/test/daemon-settle.test.ts`
```

Why it matters: `docs/testing.md:26` says a behaviour is tested "at the lightest layer that can show it, once". A daemon-layer case holds only what only a running daemon shows, with one case end to end for each arm of a stage. The same paragraph says "A case that reaches a function's decision through a daemon is moved to a call, and review reads each new case for the layer its behaviour needs." `docs/testing.md:34` calls a case a `duplicate` where another case fails under every mutant it fails under.

The case at `apps/desktop/test/daemon-settle.test.ts:78` builds a record past 16 MiB beside a cut loose object and asks the daemon's `planSettle`. The daemon's handler is unchanged by the diff. It sends what `settle-removal.ts#planSettle` returns (`apps/desktop/src/daemon/daemon-settle.ts:35`). So the only behaviour the case can catch is the decision of `settle.ts#readCommit`. The case at `apps/desktop/test/settle-removal.test.ts:162` holds that decision as a call, in the `process` layer, over the same kind of repository. It asserts the removal of the big record's folder, the kept folder of the cut object, and git's own words, with the stronger pattern `(?!Command failed)\S`, where the daemon case asserts only `\S`. Any change of `readCommit` that fails the daemon case therefore also fails the `process` case. Mutant 3 of the phase record (Node's message taken where git printed words) fails the `process` case and passes the daemon case.

The daemon's two arms of `planSettle` already have their end-to-end cases. The plan answered is held at `apps/desktop/test/daemon-settle.test.ts:58`, and the error answered at `apps/desktop/test/daemon-settle.test.ts:159`. The file's own header (`apps/desktop/test/daemon-settle.test.ts:6-7`) says "What the plan removes and keeps ... are called in `settle-removal.test.ts`".

The frame asked for this case. Row *Big record beside a cut object* of `frame/design.md` *User scenarios & acceptance* names, as its *Verifiable how*, "a case that starts the daemon and asks its `planSettle`, the run on the real path". The *Verified by* cell of `frame/plan.md` *Phases* row 1 names the same. Issue #1605 asks only for "A case beside `settle-removal.test.ts:161`", and the policy document outranks the frame's word. The run on the real path is a run. The phase took it at `a7de13087` and recorded it in `trail/phases/phase-1.md`. Keeping that run as a committed case is not something the policy lets the daemon layer hold. The case took 439 ms in this round's run (`## Probes`), so the cost is small. The finding stands on the policy clause, not on the time.

Remove the case and the import it alone needs. The orchestrator corrects the frame's two cells by a correction row in `frame/plan.md` *Judgments of the run*, saying that the run on the real path was taken at `a7de13087` and is not kept as a case.

```text
apps/desktop/test/daemon-settle.test.ts:
- Delete lines 78-98: the case that opens
  "answers the plan where git cannot read one record whole beside one past 16 MiB"
  through its closing `});` and the blank line after it.
- Line 10 becomes:
  import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
  At the target, `git grep -n chmodSync -- apps/desktop/test/daemon-settle.test.ts`
  prints line 10 and line 89 alone, and line 89 is in the deleted case.
```

```aicd
verdict: fixed 5865b1692
answer: Removed the daemon case that opens "answers the plan where git cannot read one record whole beside one past 16 MiB" and the `chmodSync` import it alone used, as the paste-ready fix states, so `apps/desktop/test/daemon-settle.test.ts` is again as `7da40fd87` holds it (`git diff --stat 7da40fd87 -- apps/desktop/test/daemon-settle.test.ts` printed nothing); the process case of `apps/desktop/test/settle-removal.test.ts` that opens "keeps a directory whose record git holds and cannot read whole" holds the fact. The evidence's `git grep -n chmodSync -- apps/desktop/test/daemon-settle.test.ts` prints nothing at `5865b1692`. The frame's two cells the finding names are corrected by the 2026-12-19 correction row of `frame/plan.md` *Judgments of the run*, and `trail/phases/phase-1.md`'s paragraph opening "What runs on the real path" still names the daemon case, which was true at `a7de13087`, its Status commit, and stands; at HEAD the real-path run through the daemon stands as that run, with no case kept. Runs at `5865b1692` in `apps/desktop`: `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/daemon-settle.test.ts test/settle-removal.test.ts` passed 18 of 18 (exit 0), and `pnpm run typecheck` exited 0; no `Fast checks` key is declared.
```

## Confirmations

What matched: whether the change does what the issue asks. In the fallback, `apps/desktop/src/daemon/settle.ts:452-463` reads each object with `execFile` of `git -C <folder> cat-file blob <object>` at `maxBuffer: BRANCH_OUTPUT_BYTES`, the batch's own limit (`apps/desktop/src/daemon/worktree-git.ts:16`). Its callback resolves on every error, so no failure of one read leaves `readCommit`, and each failure becomes that object's reason alone. That answers Done when 1, held by `apps/desktop/test/settle-removal.test.ts:162` through `planSettle` and `readSettledAt`, and Done when 2, held by `apps/desktop/test/settle-removal.test.ts:193` for a read ended by a signal and for an exit with no words (read).

What matched: whether what worked before still works. The batch path, `apps/desktop/src/daemon/settle.ts:464-477`, is unchanged. A read alone that succeeds gives the same text as before, the buffer decoded as UTF-8. A read where git printed words gives the same reason as before. `records-place.ts#git` and its other callers, `settle-removal.ts` among them, do not change. The plan's stamp hashes the kept reasons, and every reason is a deterministic function of git's words or Node's message for the same failure. A plan whose read failed only transiently is refused as changed by `settleRecords`, which writes nothing, so it fails closed (read, `apps/desktop/src/daemon/settle-removal.ts:141-149`, `apps/desktop/src/daemon/settle-removal.ts:190-193`).

What matched: whether the tests protect the change. The diff touches no seam of the seams row of `skills/verify/SKILL.md` *The narrow command still has to be able to fail*. It splits no module and wires in no moved unit. It tightens the changed case's assertions and narrows none, so the round owed no break. The new and changed cases fail against the base by reading: `records-place.ts#git` rejects on output past 16 MiB and on an error with no numeric code (`apps/desktop/src/daemon/records-place.ts:443-449`), and at the base an exit with no words gave a reason with no words (read).

What matched: `node scripts/file-sizes-notice.mjs --grew origin/release/v0.12.0` named no file. It printed that no file under `apps/desktop/src` or `apps/desktop/test` grew past the guide of 800 lines (executed).

What matched: `node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.12.0` printed no line for the cases the change adds or changes (executed). The round still read each new case against its group, and that reading gave finding 1.

## Nits

| What differs | Location |
|---|---|
| The *Grounding* row on file sizes says the case adds "some twenty" lines to `apps/desktop/test/settle-removal.test.ts`. The diff adds 51 lines and removes 6, and the file holds 621 lines at the target, still under the guide of 800, so the row's conclusion holds. | `agentory/threads/1797684990-settle-fallback-rejects-the-plan-over-the-read-limit/frame/design.md:11` |

## Not judged

| What | Location | Who answers |
|---|---|---|
| The desktop suite, the built-app suite and the typecheck at the target. The phase hands them over as `unverified`, which is the honest label, since the phase ran only the five files of G7 and the typecheck. | `node scripts/gate.mjs` | the orchestrator, by its broad run |
| A read alone that cannot start git (`spawn git ENOENT`) or whose output passes `BRANCH_OUTPUT_BYTES`. The round judged by reading that both reach the same error branch as the signal case, and no case or run of the round made either under Electron's Node. | `apps/desktop/src/daemon/settle.ts:456-460` | the orchestrator, where it wants the arm run |

## Probes

| Command | Result |
|---|---|
| `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/daemon-settle.test.ts test/settle-removal.test.ts -t "#1605"`, in `apps/desktop` of a `git clone --no-local` of the branch at `936924e6c` in the round's scratch directory, run to read what the daemon case costs | exit 0. The daemon case took 439 ms. The two `settle-removal.test.ts` cases took 427 ms and 426 ms. |
