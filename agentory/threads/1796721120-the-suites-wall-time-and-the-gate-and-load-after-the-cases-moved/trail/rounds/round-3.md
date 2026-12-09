# Review round 3: 1796721120-the-suites-wall-time-and-the-gate-and-load-after-the-cases-moved

```iadd
target: cf81bfba, fixes 954ab9d8..cf81bfba
```

This round reads the range `954ab9d8..cf81bfba`. The range holds `76e8d503`, the merge of `origin/release/v0.6.0` at `044d29ff`, and `cf81bfba`, the framer's fold after it. The release branch at `044d29ff` brings #1043's #1076, which moved the `logic` describes of `apps/desktop/test/suite-turn.test.ts` ("the slots a run asks", "the port of the turn" and "a run that waits") into a new `logic` file, `apps/desktop/test/suite-turn-slots.test.ts`. Git could not finish the merge in `suite-turn.test.ts`, and a crafter resolved it by hand. As the plugin's `skills/code-review/merge-round.md` states, the round reviews the resolution and the fold, holds this work item's diff and its records against the merged tree, and reviews none of #1043's own text. The branch's own commits in the range are the fold alone (`git log --no-merges 954ab9d8..cf81bfba ^044d29ff`). Round 2 closed no finding, so this round owes no `confirms:` line.

The round read `routing.md`, `frame/design.md`, `frame/plan.md`, `frame/questions.md`, `gaps.md` and `changelog.md` whole at `cf81bfba`, the three phase records, and rounds 1 and 2. It carried and did not re-establish the figures of H5 and H13, the draft pull request's runs of `check`, and the probe run with a failing deal, as rounds 1 and 2 and `gaps.md` give them. The merge changes none of the code those runs measured, by the patch comparison under *What matched*. Every verdict below is this round's own.

## Findings

No finding is open.

## Confirmations

What matched: every case of both sides stands once at HEAD. Counted over each `it(` and `it.skipIf(…)(` title of the two files (executed, over each file as `git show` gives it at each commit):

- the branch's side, `954ab9d8`: 29 cases, all in `suite-turn.test.ts`;
- the release branch's side, `044d29ff`: 25 cases, 18 in `suite-turn.test.ts` and 7 in `suite-turn-slots.test.ts`, the same 25 titles the merge base `b458d483` holds;
- HEAD, `cf81bfba`: 29 cases, 21 in `suite-turn.test.ts` and 8 in `suite-turn-slots.test.ts`.

No title stands twice at HEAD, and no title of either side is missing. HEAD holds no title that neither side holds. The crafter's account gave 29 cases "at both parents". The release branch's parent holds 25, since this work's four new cases are not there. The count at HEAD is 29, as the account says.

What matched: each case's assertions are unchanged. The three moved describes at HEAD in `apps/desktop/test/suite-turn-slots.test.ts` equal the same three describes of `suite-turn.test.ts` at `954ab9d8` line for line, with one trailing blank line the only difference (executed: `awk` extraction and `diff`). They hold this work's three changes there: the S7 row `["--project=app"]` at 6, the comment on "the built-app files' count", and the A5 case "asks by the counts a run that measures names, the larger where its files are of both groups (A5)". The same describes at `044d29ff` equal the merge base's, so #1043 moved them unchanged. `suite-turn.test.ts` at HEAD equals `954ab9d8`'s with those describes taken out, except for two places (executed: `diff`). The opening comment joins both sides' sentences. The import from `../scripts/suite-turn.mjs` keeps `takeSlots` alone, as `044d29ff` does. The launcher cases A1, A4 and A5, the stand-in's `$mark.wait` line and the `ALL` constant on `appFilesAtOnce` stand as `954ab9d8` wrote them. Every name either file imports or defines that the round searched for is used at HEAD (executed: `grep -cw` over `appFilesAtOnce`, `atOnceProblem`, `filesAtOnce`, `filesByLayer`, `takeSlots`, `TURN_PORT`, `slotsAsked`, `turnPort`, `ALL`, `WHOLE`, `UNIT` and the helpers). The list is a sample by those names. The typecheck that would find the rest is the broad gate's.

What matched: each case stands in the layer `docs/testing.md` *The layers* gives it. The A5 case moved into the `logic` file calls `apps/desktop/scripts/suite-turn.mjs#slotsAsked` in its own process and starts nothing. A1, A4 and A5 of "the launcher's slots" each start the launcher, a process, so they stay in the `process` file. `suite-turn-slots.test.ts` ran under the `logic` guard and passed (executed, *Probes*).

What matched: nothing of either side was dropped from the files git merged on its own. For each file this work's side changed since the merge base, the patch `git diff b458d483 954ab9d8` gives equals the patch `git diff 044d29ff cf81bfba` gives, by `git patch-id --stable`, for every file but `suite-turn.test.ts` (executed). Of those files, the release branch's side changed `apps/desktop/scripts/suite-turn.mjs` (the comment on where its cases stand) and `apps/desktop/test/layers.test.ts` (#1043's guard cases A1). `git diff 954ab9d8 cf81bfba` of each of the two equals that side's own patch, so both sides stand whole in each.

What matched: the fold's statements against HEAD.

- The two `check:` lines of `## Rule changes` on "A run that measures takes every slot of the machine, and may name the counts it runs at" (`frame/design.md:152` and `:157`) name `suite-turn.test.ts`, `suite-turn-slots.test.ts` and `layers.test.ts`. A4 and A5's launcher cases stand in the first, the A5 count case in the second, and the cases of `atOnceProblem` and the counts in the third. Each file stands at HEAD. Read.
- A5's *Verifiable how* (`frame/design.md:107`) names the same three files, which hold its cases. A4's row still names `suite-turn.test.ts` alone, where its one case stands. Read.
- Phases 1 and 2's *Verified by* cells (`frame/plan.md:64-65`) name `suite-turn-slots.test.ts` among the files `tests-reading.mjs` lists for the phase's paths. `node apps/desktop/scripts/tests-reading.mjs apps/desktop/scripts/suite-turn.mjs apps/desktop/scripts/layers.mjs` lists it at HEAD (executed).
- The `left to the build` row on where H3 and H4's cases stand (`frame/plan.md:57`) adds the file the build's cases now stand in. Read.
- The rule-changes paragraph (`frame/plan.md:70`) says 28 operations, placed after "the 224 operations of the six designs the release branch holds at `044d29ff`". The round counted each design's operations and placed them again (executed, `test_tmp_placement.py` in *Probes*). Six designs under `agentory/threads/` at HEAD hold operations: 94, 2, 108, 6, 10 and 4, which sum to 224. Two directories hold no design. This work's design holds 28. All 252 were applied in order to `docs/testing.md` and `docs/testing.ko.md` at HEAD, the release branch's first in the order their directories entered its first-parent history and this work's last, and none was refused. The spawn prompt gave the fold's probe as "254 operations". The record states 224 and 28, which the round's count matches.

What matched: the records a later step acts on, read against the merged tree. `routing.md`, `frame/questions.md`, `gaps.md` and `changelog.md` hold nothing the merge contradicts. The case `gaps.md` `## Not done` names, "holds the turn while it waits for many slots, so a later run of one file waits until it has taken them, and starts after it (R11)", still stands in `suite-turn.test.ts` at HEAD, as that item says. `frame/plan.md` *Overlap with the release* is dated 2026-12-08 and states that day's branches. Its row for #1043 and #1044 says the work that merges second merges the base and repairs any file both changed, which this merge did. Read.

What matched: the crafter's note that "a run that waits" binds loopback ports in a `logic` file. The cases that bind those ports are #1043's, moved as the merge base held them, and the merge adds no port to that file. The one case it adds there, A5's count case, calls a function and binds nothing. So the merge does not touch the question, and this round weighs it no further.

One subject: `node scripts/file-sizes-notice.mjs --grew origin/release/v0.6.0`, with the remote-tracking branch at `044d29ff`, named no file. Its line: "No file under apps/desktop/src or apps/desktop/test grew past the guide of 800 lines since the merge base with origin/release/v0.6.0." At HEAD `suite-turn.test.ts` holds 593 lines and `suite-turn-slots.test.ts` 300.

Nothing is open. What comes due is the orchestrator's broad run on the merged tree, then a new inspection, since the inspection cleared at `954ab9d8` and the range changes code after it, in the order of the plugin's `skills/implement/orchestration.md` *Orchestrator: the order inside a ticket*.

## Not judged

| What | Location | Who answers |
|---|---|---|
| The suite as a whole, the repository-wide lint and the typecheck: `unverified`. Contract rule 2 keeps them from this round, and the spawn prompt barred the broad gate. | `node scripts/gate.mjs` | the orchestrator, in its broad run |
| Whether a `logic` file may bind loopback ports, as #1043's "a run that waits" and "the port of the turn" do. `docs/testing.md` *The layers* lets a `logic` case call code in its own process and read and write files under a temporary folder, and names no port. #1043 decided it, and this merge does not touch it. | `apps/desktop/test/suite-turn-slots.test.ts` | the orchestrator, should it want the question weighed outside #1043's records |
| The records of H5 and H13 and the draft's runs, carried from rounds 1 and 2. | `agentory/threads/1796721120-the-suites-wall-time-and-the-gate-and-load-after-the-cases-moved/gaps.md:10`, `:12` | the orchestrator, and the inspector for A6 and A14 |

## Probes

| Command | Result |
|---|---|
| `node scripts/test-in-electron.mjs test/suite-turn.test.ts test/suite-turn-slots.test.ts test/layers.test.ts test/shards.test.ts test/check-workflow.test.ts test/citations.test.ts test/file-sizes.test.ts` in `apps/desktop`, the 1-minute load 6.89 before | exit 0, 7 files and 77 cases passed, none skipped: `suite-turn.test.ts` 21, `suite-turn-slots.test.ts` 8, `layers.test.ts` 10, `shards.test.ts` 8, `check-workflow.test.ts` 6, `citations.test.ts` 15, `file-sizes.test.ts` 9; 0.0 s of waiting for the slots |
| `node apps/desktop/scripts/tests-reading.mjs apps/desktop/test/suite-turn.test.ts apps/desktop/test/suite-turn-slots.test.ts` | `citations.test.ts`, `file-sizes.test.ts`, `suite-turn-slots.test.ts`, `suite-turn.test.ts`, each run above |
| `git show --remerge-diff 76e8d503` | one conflict, in `suite-turn.test.ts`; in `suite-turn-slots.test.ts` the merge added this work's opening-comment words, S7 at 6, the comment and the A5 case |
| case titles of both files at `b458d483`, `954ab9d8`, `044d29ff` and `cf81bfba`, compared with `sort`, `uniq -d` and `comm` | 25, 29, 25 and 29; at HEAD none twice, none missing from either side, none new |
| `git patch-id --stable` of `git diff b458d483 954ab9d8 -- <f>` against `git diff 044d29ff cf81bfba -- <f>` for each file this work changed outside its records | equal for each file but `suite-turn.test.ts` |
| `python3 -I <scratchpad>/1796721120-the-suites-wall-time-and-the-gate-and-load-after-the-cases-moved/round-3/test_tmp_placement.py <plugin> <worktree> 1796721120`, which parses each design's `## Rule changes` with the plugin's `rule_changes.py` and places each operation with `apply_op` | 252 operations, 0 not placed |
| `node scripts/file-sizes-notice.mjs --grew origin/release/v0.6.0` | exit 0, no file named |
