# Phase 3: 1796125336-the-crafters-place-counts-the-records-commits-as-a-build

## What this phase found

### The frame holds for this phase, but for the built-app batch

The build read the frame at `27f31ba3`. Each coordinate the phase stands on is where `frame/plan.md` *Technical context* puts it: `apps/desktop/src/renderer/view/approval-line.ts#byRecords` read the crafter's count from `newCommits`, and `src/renderer/view/line.ts#inboxLine`, `line.ts#gainedSince`, `src/renderer/view/summary.ts#changeOf` and `src/renderer/view/facts.ts#ahead` and `#commitLines` read `newCommits` as *Grounding*, "The readers of the message's count", says. The `chosen` rows A1 and A10 are built as stated: the crafter's place alone reads `buildCommits`, and an absent or null `buildCommits` reads as `newCommits`. Judged against `frame/design.md` S1 to S3, S6, S7 and S9, and `frame/plan.md` *Phases*, row 3.

The *no*: row 3's *Verified by* cell owes `OWLERY_BACKGROUND=1 pnpm run test:app`, and that batch cannot pass at this phase while the built app's cases of the line keep their notes, which row 4's *Delivers* cell gives to phase 4. The batch at `df11d486` failed one case, `apps/desktop/test/approval-line.test.ts` *draws, for a work item whose committed routing takes no inspection, … (#442)*, which waits for the crafter's note "3 commits" over a branch of one commit of a file, the routing's commit and a round's commit. With the daemon's half of phase 2 and this phase's view in place, the place says "1 commit" there, as S3 gives it. The build changed that case's two notes to "1 commit" in `75ce28f1`, with a comment that names S3. The grounds are A15's own: the built app's cases are taken once the daemon's phase and the view's both stand, and both stand at this phase's head, since phase 2 closed at `552868c2` before this phase began. Phase 4 keeps the screenshot scene's waits, the two waits of `## Removes` among them, and the shots. The orchestrator reads this departure and sends it to the framer for row 4's *Delivers* cell. Judged against `frame/plan.md` A15 and row 3's *Verified by* cell, and `skills/implement/SKILL.md` *The frame is judged before it is built to*, of the AgenticSeal plugin 0.45.0.

### What the build wrote

- `approval-line.ts#byRecords` reads `workItem.buildCommits ?? workItem.newCommits ?? 0`. Its docstring is rewritten in place to the rule of S1 to S3 and S6, which is the `## Removes` row for that coordinate.
- `apps/desktop/test/view-approval-line.test.ts` gains one case, *reads the crafter's place by the count of the build's commits … (#570 S1, S2, S3, S6)*, beside the cases of #558 S4 and S5, since it reads the same places under the same rows.
- S7: one line in an existing case of each reader, each with a work item whose `buildCommits` is less than its `newCommits`: `view-line.test.ts` *counts the new commits when there are any* and *counts the commits a branch gained since the look*, `view-summary.test.ts` *says the rise of the new commits*, and `view-facts.test.ts` *says the count of the commits since the cut, alone* and *says how many more commits the branch holds than the daemon sent*.
- S9: one case in `view-summary.test.ts`, *names a work item changed where its count of every commit rose since a look …*, with a look that holds no `buildCommits` and a present work item that holds one.

No choice of a `left to the build` row was met, and no gap of the frame was filled but the built-app case above.

### Seen red

- The case of S1, S2, S3 and S6, against `27f31ba3`, before the change: it failed at the line of S1, `expect(read(handed)).toEqual(NONE_STARTED)`, whose crafter's place read `finished` and "2 commits".
- The lines of S7 and S9 assert that the reader does not read `buildCommits`, so they pass against the old code, and each was seen red with that guard removed, by `agentic mutate` of the reader to read `buildCommits ?? newCommits`, with the file's output kept in the scratch directory. Each failed at its own line: `view-line.test.ts:53` (`inboxLine`), `view-line.test.ts:560` (`gainedSince`), `view-summary.test.ts:69` (S7) and `:74` (S9) for one mutant of `summary.ts#changeOf`, `view-facts.test.ts:207` (`ahead`) and `:299` (`commitLines`).
- The built-app case of #442 with "1 commit", by `agentic mutate` of `approval-line.ts#byRecords` back to `workItem.newCommits ?? 0`, with `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/approval-line.test.ts` as `--tests`: red, at the wait for the view's line at `approval-line.test.ts:267`, and the file's other ten cases passed.

The case of S1, S2, S3 and S6 stops at its first failing line, so the lines of S2 and S3 were not seen red apart from the line of S1. The mutant that drops `buildCommits` changes each of them, and no mutant changes S2's or S3's alone.

### Mutations

Each by `agentic mutate` of `apps/desktop/src/renderer/view/approval-line.ts`, with `node scripts/test-in-electron.mjs test/view-approval-line.test.ts` as `--tests`, each red:

| Mutation | Red at |
|---|---|
| `workItem.buildCommits ?? workItem.newCommits ?? 0` to `workItem.newCommits ?? 0` | the #570 case's line of S1, `view-approval-line.test.ts:307` |
| `workItem.buildCommits ?? workItem.newCommits ?? 0` to `workItem.buildCommits ?? 0` | the #570 case's line of S6, `view-approval-line.test.ts:320`, and seven older cases whose work item carries no `buildCommits` |

### The runs of the set

`node apps/desktop/scripts/tests-reading.mjs` over the phase's six paths printed nine files: `approval-line.test.ts` and `screenshots.test.ts`, of the layer `app`, and `file-sizes.test.ts`, `view-approval-line.test.ts`, `view-facts.test.ts`, `view-inspection.test.ts`, `view-line.test.ts`, `view-questions.test.ts` and `view-summary.test.ts`, of the layer `logic`. The seven of `logic` ran in one command at `df11d486` and passed, 231 cases. `pnpm run typecheck` exited 0 there. `OWLERY_BACKGROUND=1 pnpm run test:app` ran at `df11d486`, at loads of 20.7 before and 18.0 after, and exited 1: 22 files passed, 3 were skipped, `pane-session.test.ts`, `role-session.test.ts` and `screenshots.test.ts`, and `approval-line.test.ts` failed the one case above. After `75ce28f1` changed that case, `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/approval-line.test.ts` passed its 11 cases; the batch was not run again, since `75ce28f1` changed that file alone (`gaps.md` *Not done*). `screenshots.test.ts` runs only under the screenshot run, which is phase 4's.
