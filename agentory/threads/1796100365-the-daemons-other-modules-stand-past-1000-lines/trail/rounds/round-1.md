# Review round 1: 1796100365-the-daemons-other-modules-stand-past-1000-lines

```iadd
target: f7ec83e8 against origin/release/v0.3.1
```

The round reviewed the work item's own diff, `git diff origin/release/v0.3.1...f7ec83e8`. The merge base is `50a04be6`, the tip of the release branch that `4d14be24` merged in. That merge resolved no conflict, since `git show 4d14be24` prints no combined diff. It changed none of the thirteen files this part splits: `git diff --stat 39d33ea2 50a04be6` over them prints nothing. `f7ec83e8` follows `b8312be9`, the head the spawn prompt names, and changes `gaps.md` alone.

No earlier round stands, so no fact was carried from one. These facts were carried from the phase records as claims, and not established again: the S1 listings of full case names at each phase's base and head, the type probes of H1, and the runs C1, C2 and C3 each phase records. The round established these again by its own probes: the names each old path exports, the lines the whole diff adds and removes, the order of the moved lines, and the imports and citations inside the files this part splits or creates.

## Findings

### 1. `decision-record-text.test.ts` still imports `batchAtFrame` through `stage-records.ts`, which phase 2 moved out

```iadd
severity: must
kind: promise not shown
location: `apps/desktop/test/decision-record-text.test.ts:10`
evidence: executed `python3 -I <scratch>/round-1/test_tmp_item9.py <worktree> 50a04be6 f7ec83e8`, `git grep -n 'batchAtFrame' -- apps/desktop/test/decision-record-text.test.ts apps/desktop/src/daemon`
```

Why it matters: *Scope* item 9 of `frame/design.md` promises that "each import and each `path#unit` citation inside the files this part splits or creates" follows the move. Phase 1 created `apps/desktop/test/decision-record-text.test.ts`, and its line 10 reads `import { batchAtFrame } from "../src/daemon/stage-records";`. Phase 2 then moved `batchAtFrame` to `apps/desktop/src/daemon/stages-before-build.ts:172`, and `stage-records.ts` only re-exports it now.

The orchestrator's judgment row on phase 5 in `frame/plan.md` *Judgments of the run* reads item 9 this way: "*Scope* item 9 already owes it, since this part made those files". Phases 5 and 6 re-pointed the source files and the test files of earlier phases on that reading. Phase 5 took the imports of the units phase 4 moved, and phase 6 took the names it moved out of `protocol.ts`. No phase took the units phase 2 moved, in the test files phase 1 created. Phase 2 changed no test file, and phase 3 re-pointed only the files it split. `gaps.md` *Not done* does not name this import.

The class, built from what produces the defect: the probe reads every file the diff adds or changes under `apps/desktop` and `scripts`. It lists each name such a file imports or re-exports from one of the five old paths where that path does not define the name. It also lists each `<file>.ts#<unit>` citation whose file is an old path or a module split from one, where that file does not define the unit. It printed this one import and no citation. A `git grep` for namespace, default and `require` imports of the old paths over the same files printed nothing, so the probe's form of import is the only one present. The import resolves through H1, so no case and no build breaks today. The work that takes the re-exports out of the old paths would meet this file as one of this part's own files that did not follow the move.

```ts
// apps/desktop/test/decision-record-text.test.ts:10
import { batchAtFrame } from "../src/daemon/stages-before-build";
```

## Confirmations

What matched: every unit of the five source files and every case and helper of the eight test files moved whole. Over `git diff --no-renames -U0 origin/release/v0.3.1...f7ec83e8 -- apps/desktop scripts`, the round sorted the added and the removed lines after removing indentation and a leading `export `. The added lines that remain, 1,291, and the removed lines that remain, 177, are head comments, import and re-export lines, re-pointed citations, `afterEach` and group openings repeated in new files, the worlds repeated per file, `runsTheCheck` with `let CHAIN_CHECK`, and the three rows of `scripts/suite-reads.mjs`. No line of a unit's body is among them. That sorted comparison cannot see a reordered line, so the round also ran `test_tmp_seams.py`, which keeps the order. It checks each pair of consecutive non-blank lines in the 74 files at the head against the pairs of the thirteen base files. Each of its 1,382 seams where neither line is a comment or an import line falls between two units, at a group's opening or close, or at the four lines of `runsTheCheck`. None falls inside a body (executed, see `## Probes`).

What matched: the comparisons that phases 7 and 8 leaned on for the bodies they did not read can fail. H2's sorted comparison fails on any changed character of a line, indentation included, in every phase but phase 8. It cannot fail on a line that changes its place, which the order-keeping probe above covers for every phase. Phase 8 removed leading spaces before it compared its 147 lifted helper lines, and that comparison cannot fail on a change of indentation inside a template literal that spans lines. No line of `apps/desktop/test/pr-check-cases.ts` or `apps/desktop/test/records-place-cases.ts` opens or closes such a literal: a count of the backticks on each line, comments left out, finds an odd count only in the two strings of three backticks at `pr-check-cases.ts:196` and `:198` (executed).

What matched: H1. A text read of the five old paths at `50a04be6` and at `f7ec83e8`, through declarations with `export` and through `export { ... }` lists, gives each path the same names at both commits: 73, 33, 15, 48 and 98, none lost and none added (executed, `test_tmp_exports.py`). Whether each name keeps the same type is carried from the type probe of each phase's record, and the unchanged bodies above stand under it.

What matched: H4 and S1's count. The eight original test paths stand and hold cases at the head: by a count of `it(` and `test(` lines, `decision-record.test.ts` holds 10, `chain-command.test.ts` 10, `worktrees.test.ts` 48, `claude-adapter.test.ts` 33, `accounts.test.ts` 21, `records-place.test.ts` 13, `pr-check.test.ts` 18 and `role-session.test.ts` 6. The eight files held 502 such lines at the base, and the test files the diff adds or changes hold 502 at the head. No `it(` or `test(` line is among the lines the comparison above leaves, so no title changed (executed).

What matched: S6 and H3. Each of the 25 new test files opens with the layer line of the file its cases came from (executed, `head -1` against `git show 50a04be6:<origin>`). Among the files the diff adds or changes, the only callers of `ownFile` are `records-place-config.test.ts` and `records-place-workflow.test.ts`, and the only callers of `ownScript` are the four check files, through `runsTheCheck(__filename)`. `scripts/suite-reads.mjs` names exactly those readers, and the first reader of each list calls it (executed, `git grep -nE 'ownFile\(|ownScript\(|runsTheCheck\(__filename'`).

What matched: S2 and S7. `git diff --name-only` from the merge base names the 74 files of the splits and `scripts/suite-reads.mjs`, and no file outside *Scope*. `apps/desktop/package.json` is not among them. `role-session.test.ts` keeps its six cases and the conditions that select them. The orchestrator's run of `pnpm run role:refusal` at `b8312be9` closes the row of `gaps.md` *Not verified* (read).

What matched: phase 8's `CHAIN_CHECK` keeps the promise that no behaviour changes. `apps/desktop/test/pr-check-cases.ts:74` holds `let CHAIN_CHECK = "";`, and `runsTheCheck` at `:82` sets it through the same `ownScript` call with `reader` in place of `__filename`. Each of the four check files calls `runsTheCheck(__filename)` at its top level before any case runs. The bodies of `check` at `:114` and `run` at `:239` start the same path as at the base, and `ownScript` still refuses a file that `SCRIPT_READERS` does not name. Vitest runs each test file in a module graph of its own, since `apps/desktop/vitest.config.mts` sets no `isolate` or `pool`, so each file holds its own `CHAIN_CHECK`. A future check file that imports `check` and never calls `runsTheCheck` starts `python3 ""`, which fails at once and does not pass. The other ways the builder named either copy `check` and `run` into each file, which the `chosen` row on shared helpers rejects, or list a helper module as a script's reader, which `tests-reading.mjs` would then print as a test file. The departure is a choice of how a test helper moves. No program, person or later phase reads it, and the round finds no ground for a finding on it (read).

What matched: phases 6 to 9 took item 9 as it is written, every import and citation inside the files this part splits or creates. That reading keeps the promise. Phase 9 re-pointed only the names this part moved and left the imports of `framedSays`, `reviewedSays` and `routingText` on `chain.ts`, and those of `Daemon` and `HEADLESS_LIMIT_MS` on `daemon.ts`. That keeps the promise as well. *Scope* opens "Each item is a move", item 9 follows the moves of items 1 to 8, and *Out of scope* leaves every file another part moves to that part. The probe of finding 1 found no other import or citation in this part's files that names a module this part moved a unit out of (executed).

What matched: S3 and the owner's rule of 2026-12-01 on sizes. Of the files the diff adds or changes, only `apps/desktop/test/role-session.test.ts` stands past 800, at 863. The next largest are `decision-record-text.test.ts` at 642 and `worktrees.test.ts` at 621. `role-session.test.ts` holds one subject: the six role-session cases of the person's own `claude` that the `role:` scripts select. Those are the conditions that select them, the group whose `clientOf`, `bytes` and `launched` read the group's state, and a head comment of 137 lines that describes the six cases. The `chosen` row of `frame/plan.md` *Alternatives considered* on that file foresaw the size and rejected the split by run. The file stands with a reason, and no file stands past 1,000 (executed, `wc -l`).

What matched: phase 3's departures from *Scope* item 3 (`route` and `body` with the stages, `models` and `migrate` with the setup) are folded into item 3 at the target. Phase 4's `worktree-git.ts` and phase 6's thirteen subjects are choices the `left to the build` row on which unit goes to which module gives the build. Each phase's import graph shows no new module importing its old path, which the seam probe and the census commands of the phase records agree with (read).

## Not judged

| What | Location | Who answers |
|---|---|---|
| The broad gate at the head: the whole suite, the repository-wide lint and the typecheck. The phases' suite is `unverified` past the narrow runs each phase record gives. | `node scripts/gate.mjs` | the orchestrator |
| Whether each moved name keeps its type at the old path. The round read the names alone and carried the type probes of the phase records. | `trail/phases/phase-1.md` to `phase-6.md`, *H1, by a type probe* | the orchestrator's typecheck in the broad gate |
| The screenshot run, which phase 6's paths under `apps/desktop/src/shared/` select while the phase changes nothing the window draws. | `frame/plan.md` *Operational impact* | the orchestrator |

## Probes

| Command | Result |
|---|---|
| `python3 -I <scratch>/round-1/test_tmp_seams.py <worktree> 50a04be6 f7ec83e8`, with the filter widened in a second run to leave out comment and import lines alone | 1,382 seams of consecutive non-blank lines that stand in no base file. Each that is not a comment or an import line falls between two units, at a group's opening, or in `runsTheCheck`, and none inside a body. Exit 0. |
| `python3 -I <scratch>/round-1/test_tmp_exports.py <worktree> 50a04be6 f7ec83e8` | The five old paths export 73, 33, 15, 48 and 98 names at both commits, none lost and none added. Exit 0. |
| `python3 -I <scratch>/round-1/test_tmp_item9.py <worktree> 50a04be6 f7ec83e8` | One item: `decision-record-text.test.ts` imports `batchAtFrame` from `../src/daemon/stage-records`, which the old path re-exports. No citation printed. Exit 0. |
| `git diff --no-color --no-renames -U0 origin/release/v0.3.1...HEAD -- apps/desktop scripts`, the added and removed lines sorted and compared with `comm`, raw and again with indentation and a leading `export ` removed | 14,910 added and 13,796 removed. Raw: 1,615 and 501 left. Normalized: 1,291 and 177 left, every one of a kind the phase records list. |
