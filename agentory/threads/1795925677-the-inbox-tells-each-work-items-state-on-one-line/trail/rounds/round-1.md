# Review round 1: 1795925677-the-inbox-tells-each-work-items-state-on-one-line

```iadd
target: 2433aaa2 against origin/release/v0.3.3
```

The round reads phase 1, `d3a8f46d..2433aaa2`, against the frame as committed at the target. It is the work item's first round, so no fact is carried from an earlier record: every coordinate below was opened at the target.

## Findings

### 1. The protocol types `LineState.why` as a closed list of this build's rows, where H1 hands over any string

```iadd
severity: should
kind: handover mismatch
location: `apps/desktop/src/shared/protocol-work-item.ts:217`
evidence: read `agentory/threads/1795925677-the-inbox-tells-each-work-items-state-on-one-line/frame/design.md:100`, `apps/desktop/src/shared/protocol-work-item.ts:212-217`, `apps/desktop/src/daemon/last-look.ts:102-108`, `apps/desktop/src/shared/line-state.ts:121`; executed `git grep -n "LineWhy" 2433aaa2 -- apps/desktop`
```

Why it matters: H1 (`frame/design.md:100`) hands the field over as `why: string | null`, and fixes only `is` to five values. The build types it as `why: LineWhy | null` (`protocol-work-item.ts:217`), the union of the 18 row names of this build's rule (`protocol-work-item.ts:212`). The JSON on the wire is the same. What differs is what the type tells the readers that phases 2 and 3 write. A window of this build that says hello to a daemon of a later build reads that daemon's `state`, because it is present. If the later rule added a row, `why` holds a name this build does not know. Typed as `LineWhy`, a lookup such as `Record<LineWhy, …>[state.why]` type-checks with no fallback, and at run time it gives `undefined` for the new name. H1's `string` makes the type checker ask each reader for that fallback.

Claimed: `trail/phases/phase-1.md` says the narrower type was "judged against H1, which spells each value". Found: H1 spells the values of this build's order, and its type is still `string | null`. No policy document, frame row or `left to the build` row of `frame/plan.md` names the narrowing. So the phase's account is grounds for a question, not for a pass.

The command printed every use of `LineWhy` at the target: the declaration and the field (`protocol-work-item.ts:212`, `:217`), the rule's constructor (`line-state.ts:121`), and the look's key list (`last-look.ts:7`, `:102`). The rule and the look's reader can keep `LineWhy`. The rule gives only its own rows. The look's reader refuses a `why` it does not name, as H2 states after the fold at `f2e59a3d`. Only the field's type changes. A search on one name lists every place the name is used, but a reader that compares `why` with a literal without naming the type escapes it. Phase 1 has no such reader, because the window reads no `state` yet.

```ts
// apps/desktop/src/shared/protocol-work-item.ts
/** A work item's line state: what it shows, `is`, and the row that gave it, `why`, both null for a line asleep, and since when it has lasted, by the daemon's clock, `since`, null where nothing the daemon read gives a time. `why` is one of `LineWhy` from a daemon of this build; a daemon of a later build may name a row this build's rule does not hold, so a client reads a name it does not know as a row it has no words for. */
export interface LineState {
  is: LineIs | null;
  why: string | null;
  since: number | null;
}
```

```iadd
verdict: fixed 4ab561aa
answer: `LineState.why` is `string | null` (`apps/desktop/src/shared/protocol-work-item.ts:217`), with the record's docstring, and `LineWhy`'s docstring now says it is the rows this build's rule gives and the names the look's reader keeps; `LineWhy` stays the rule's output type (`line-state.ts:121`, `at`) and the look's key list (`last-look.ts:102`), as the finding says, so the change replaces no mechanism and only widens what the type tells a reader. The case is `LineState` in `apps/desktop/test/line-state.test.ts`: a later daemon's state with a row this build has no words for, a `@ts-expect-error` on the lookup `WORDS[why]` in a `Record<LineWhy, string>`, whose run shows it gives `undefined`, and a reader that names its fallback. Its red is the typecheck, since no runtime reader of `why` stands before phase 2: written before the fix, `pnpm run typecheck` failed at `line-state.test.ts:130` (the later row not assignable to `LineWhy | null`) and `:134` (the expect-error unused, as the narrowed type lets the lookup through), and after `4ab561aa` it exits 0; `agentic mutate src/shared/protocol-work-item.ts --replace "  why: string | null;" "  why: LineWhy | null;" --tests "pnpm run typecheck"` read red on the same two lines and restored the file, and no mutant survived. The evidence command `git grep -n "LineWhy" -- apps/desktop` prints, after the fix, the declaration (`protocol-work-item.ts:212`) and its mention in `LineState`'s docstring (`:214`), the rule's `at` (`line-state.ts:11`, `:121`), the look's key list (`last-look.ts:7`, `:102`) and the case (`line-state.test.ts:14`, `:126`, `:137`); each stands, since none types a value a client reads from the wire. The narrow set, the 72 files `node apps/desktop/scripts/tests-reading.mjs apps/desktop/src/shared/protocol-work-item.ts apps/desktop/test/line-state.test.ts` printed, ran at `4ab561aa`: the 66 that are not built-app files, through `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs`, gave 1186 passed and 1 failed, `test/chain-gate.test.ts`'s case of a gate run again after the machine's load (`peakMemory` read null), which passed alone at the same tree (21 passed), so it fails in one run of two and the type change does not reach it; `OWLERY_BACKGROUND=1 pnpm run test:app` gave 25 files passed and 3 skipped. `trail/phases/phase-1.md`'s bullet on `LineState.why` states phase 1's choice at `c54ed73f`, which this close supersedes.
```

## Confirmations

What matched: each row of H1's order, read against `apps/desktop/src/shared/line-state.ts:118-149`, read. Rows 1 to 21 stand in H1's order, each on H1's condition. Row 3 holds only where the request is ready and the work item's own open count is 0, which `batch.ts#requestBatch` makes mean that only other work items' questions stand open. Row 10 holds only where `batchWait` gave a request that is not ready. Row 18 is reached only by an open pull request whose checks passed or that has none, because rows 13 to 16 take every other state. `since` follows H1 row by row: `waitedSince` for rows 1, 2 and 4, with the batch's questions only where the request is ready; the stage's `startedAt` for row 7; the newest live reporting pane's `stateSince` for rows 6, 8, 9, 10, 11, 19 and 20; and null for rows 3, 5, 12 to 18 and 21.

What matched: each row's case in `apps/desktop/test/line-state.test.ts:47-69` holds a later row as well, so a row taken out gives another `why` and the case fails, read. Rows 1, 4, 5 and 6 fall to a waiting pane or to row 4. Row 7 falls to `between`. Rows 9, 10 and 11 fall to the next working row or to `lapsed`. Rows 12 to 17 fall to the pull request's next row or to `cleared`. Rows 19 and 20 fall to `pane` or null. This agrees with the phase's claim of 26 mutants, each red, which this round read and did not run again.

What matched: the moved helpers keep their bodies and signatures, read in the diff `d3a8f46d..2433aaa2`. `questionsOf`, `parkQuestions`, `chainOf`, `runningStage`, `pullRequestOf`, `mergedWorkItem` and `parkedWith` moved to `apps/desktop/src/shared/work-item-reads.ts`. `livePanes`, `lineSession`, `tookUnmerged`, `BatchWait` and `batchWait` moved to `apps/desktop/src/shared/line-state.ts`. The phase record says that only `parkedWith`'s docstring changed. Two more changed: `lineSession`'s gained the sentence on an exited pane, and `batchWait`'s reads "the work items beside it" in place of "the work items the window holds". Neither changes what a reader does. The census of the phase record over the old import spellings printed nothing (executed). Every remaining import of `renderer/view/line` and `renderer/view/work-item` names a unit that still stands there (executed, `grep -rn` over `apps/desktop/src` and `apps/desktop/test`).

What matched: the daemon fills `state` on every work item of `ready` and of each `inbox`, in both lists, and nowhere else, read at `apps/desktop/src/daemon/daemon-clients.ts:222`, `:253`, `:289-308` and `:312`. `ready` and both sends of `inbox` take `lists()`, which composes the work items once, archived among them, beside one session list. The work item of `workItemCreated` holds no `state`, as H1 allows. `requestBatch` leaves archived work items out of a request, so reading them beside the others changes no request. The `lastLook` that `ready` carries is the look `LastLook.record` kept. `record` takes `workItemList()`, which keeps each state.

What matched: the look's reader reads a look an earlier build wrote without `state` and keeps only the three fields of a state (`apps/desktop/src/daemon/last-look.ts:100-108`, `:147`, `:216`), read and executed in `apps/desktop/test/last-look.test.ts`. A look that holds an `is` or a `why` this build does not name is read as no look, which the test pins at `last-look.test.ts:407`. At the target, H2 says nothing of such a look. The fold at `f2e59a3d`, after this round's target, writes H2 to say so and names the cost after a downgrade, and a rejected row of `frame/plan.md` weighs it.

What matched: two sentences of the frame at the target that a later step acts on contradicted the build. They are phase 1's *Verified by* cell in `frame/plan.md`, "starts the tree's daemon with a stored running chain", and scenario 8 of `frame/design.md`, "whose stored chain runs a stage". `apps/desktop/src/daemon/chain/store.ts:159-168` reads a stored running chain as stopped at the daemon's start, so a run built on them shows `waiting`, `stopped` (read). The fold at `f2e59a3d`, outside this round's target, rewrites both, so a reader acting on them now builds a run that can show the state. No finding stands for either. The inspector reads the fold, which touches the work item's records alone.

What matched: scenarios 6 and 8 hold in `apps/desktop/test/daemon-inbox.test.ts:515-583` through the hook command Claude Code runs, and the real Claude Code pane is the orchestrator's. `gaps.md` `## Not verified` names that run with the orchestrator as its answerer, as the phase's *Verified by* cell gives it (read).

What matched: the rule stands in a module of its own, as *Scope* item 1 places it. `daemon-clients.ts` holds only the call to `withLineStates`, and `apps/desktop/src/daemon/daemon.ts` is unchanged, as *Scope* item 2 states (executed, `git diff --stat d3a8f46d..2433aaa2`). No changed file stands near the 800-line guide. The largest is `apps/desktop/test/daemon-inbox.test.ts` at 583 lines (executed, `wc -l`), and the chain check printed no `File length` notice.

What matched: the phase's narrow files pass at the target. `test/line-state.test.ts`, `test/last-look.test.ts`, `test/daemon-inbox.test.ts`, `test/view-line.test.ts` and `test/view-questions.test.ts` give 166 passed across 5 files (executed).

New tests against their group: `test/line-state.test.ts` is the first file for a new function. The two-sources case of that file overlaps the row cases for a pane's wait and a stopped chain, and holds scenario 2's facts as the frame states them. The two pty cases and the look's case each cover what no earlier case of their file covers. None is a `should`.

## Not judged

| What | Location | Who answers |
|---|---|---|
| The typecheck, the full suite and `test:app`: the phase labels them executed, and this round ran none of them (contract rule 2) | `apps/desktop` | the orchestrator, at its broad run |
| Done when 4 and 6 with a real Claude Code pane | `gaps.md` `## Not verified` | the orchestrator, by its run on the real path |
| The fold `f2e59a3d` after this round's target, beyond the lines named under `## Confirmations`: its *Out* bullet on notifications, its new `## Removes` row and phase 2's new *Delivers* sentence on `pullRequestSays` | `frame/design.md`, `frame/plan.md` | the inspector, which reads a change to the work item's records alone, or phase 2's round |

## Probes

| Command | Result |
|---|---|
| `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/line-state.test.ts test/last-look.test.ts test/daemon-inbox.test.ts test/view-line.test.ts test/view-questions.test.ts`, from `apps/desktop` | 5 files, 166 tests passed, exit 0 |
| `git grep -n -P` over the old import spellings, the census of `trail/phases/phase-1.md` | printed nothing, exit 1 |
| `git grep -n "LineWhy" 2433aaa2 -- apps/desktop` | the five lines named in finding 1 |
| `python3 skills/code-review/scripts/chain_check.py --baseline origin/release/v0.3.3 --root <the branch worktree> --worktree` | before this record: no round record yet, no gate record, no inspection; no `File length` notice and no notice at `frame/design.md` |
