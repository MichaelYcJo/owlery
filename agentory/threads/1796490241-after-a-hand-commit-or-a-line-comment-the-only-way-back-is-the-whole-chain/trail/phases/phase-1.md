# Phase 1: 1796490241-after-a-hand-commit-or-a-line-comment-the-only-way-back-is-the-whole-chain

## What this phase found

**The frame held, and was built to as written.** Before the build, H1, H2, G1 and *Scope* items 1, 2, 3, 5, 7, 8 and 9 were read against the tree at `4374aaed`. The press reuses the chain's start (`Daemon#startChain`'s `beginChain`), and the order already owes the way back (G1), so the press adds no step to the order.

**Gaps of the frame, and what the build took.**

- **The refusal sentences.** H2 names the cases in which nothing is offered but gives no sentences for them. The build wrote one sentence for each case. They stand in `apps/desktop/src/shared/new-inspection.ts#inspectionOffer`, which the daemon reads at a press and the window reads to draw the control. The sentences are:
  - "Owlery has not read the work item's branch yet, so it offers no inspection."
  - "The work item is archived, so it takes no inspection."
  - "The work item's route takes no inspection."
  - "The work item's chain is running already."
  - "The work item's chain waits for the answers to its questions. Answer them first."
  - "The work item's inspection is cleared at its branch's head, so there is nothing to inspect again."
  - "The branch holds no lapsed inspection, no verdict that withholds or stays undecided, and no open pull request, so Owlery offers no inspection: the chain of a pane's session gives one."

  The judgment was made against H2 and `docs/design.md` *The voice of the window's words*. The proofer reads the sentences.
- **The direct route's sentence.** Acceptance row 8 asks for a sentence that names "Route…". The chain's start gives `DIRECT_NO_CHAIN` for a direct route with no directory, and that sentence does not name "Route…". So the press gives its own sentence, `daemon-chain-start.ts#DIRECT_NO_INSPECTION`, before it starts the chain: "The work item's route makes no IADD records, so it takes no inspection. Choose a route that makes them in "Route…" first, which declares the work item's records." Judged against acceptance row 8.
- **What a lapse's line names.** *Scope* item 5 says the round's prompt names the run, its commit and the commits that changed more than the closing records, and gives no form for them. The build put one line after the earlier records. It names the run, counted as the number of verdict blocks at the head (the newest block is the one that cleared), and the cleared commit. One sub-line follows for each commit, with its subject. The reader is `build-stages.ts#lapseOf`. It reads the commits from the cleared commit to the head through `commit-reads.ts#lineCommitsOutside`, the walk `firstCommitOutside` already ran, now giving every commit and not only the first. `firstCommitOutside` keeps its name and gives the first of that list.
- **The order of the answer.** H1 says the daemon answers `inspectionStarted` once the chain is stored `running`. The press answers before the `inbox` that carries the chain, so the window takes the answer, then the lists.
- **Two presses.** The press is judged inside the daemon's queue of changes (`queueChange`), so the second of two presses sees the chain running and gets H2's sentence for it (acceptance row 10).

**Departures from the frame.**

- Acceptance row 4 names `apps/desktop/test/chain.test.ts` for its case. The case stands in `apps/desktop/test/daemon-new-inspection.test.ts`, since the fix pass and the later round follow a press, which goes through the socket. *Scope* item 8 names that file for the cases of the press. No `chain.test.ts` case was added.
- In `apps/desktop/test/approval-line.test.ts`, the measure `buttons` of `inspectionsOf` now gives the words of each button the foot shows, where it gave a count of every button. The control is made once and hidden where the work item offers nothing, and a count of every button would count it while hidden. The lapsed work item's foot now reads `["New inspection"]`, and every other foot reads `[]`.
- `apps/desktop/src/renderer/renderer.ts` takes the press's refusal in the line that already holds the refusals each stand in their own place, and that line's comment now names it. So the file stays at 800 lines, the guide of `scripts/file-sizes.mjs`.

**The statements that nothing in the window starts a chain (*Scope* item 7).** These were rewritten:

- the doc comment of `Chain` in `apps/desktop/src/shared/protocol-chain.ts`
- the doc comment of `showInspection` in `apps/desktop/src/renderer/column.ts`
- the doc comment of `chainSays` in `apps/desktop/src/renderer/view/facts.ts`
- the header and the stored work item's comment in `apps/desktop/test/approval-line.test.ts`, with the title of its lapsed case
- the lapsed view's wait in `apps/desktop/test/screenshots-views.ts`
- the doc comment of `Daemon#startChain` in `apps/desktop/src/daemon/daemon.ts`

The search found one more, which the frame does not name: the doc comment of `startChain` in `apps/desktop/test/chain-run.ts`, which said "No client message starts a chain". It was rewritten too. The search was `git grep -n -i -E "no client message (starts|reaches)|which no client message|nothing (in the window|to press)|window starts no chain|no button starts|starts no chain" -- apps docs`. That search is a sample.

Where its other hits stand:

- **The docs.** `docs/design.md` lines 474, 549 and 552 and `docs/product.md` line 92, as the search printed them at `4374aaed`, stand in the policy root. They change at the settle, through `## Rule changes`.
- **The other comments.** The doc comment of `Daemon#startHeadless` in `daemon.ts` speaks of sessions, not chains. The case titles "starts no chain" in `chain-*.test.ts` and `daemon-route-work-item.test.ts` name the daemon's own starts. `test/fixtures/sample-gh/gh` and `test/screenshots.test.ts` speak of their own runs. None of these says the window starts no chain.

**Seen red.** Each new case was run against the tree with its unit missing or broken, and failed:

- **`test/new-inspection.test.ts`** went red with the module missing. Then it was green: 3 passed.
- **`test/view-new-inspection.test.ts`** was written after its module. It was shown red afterwards by moving the module to the scratch folder (exit 1, no tests ran), then putting it back. That red is no test-first red, and is named as one shown after the code.
- **`test/chain-prompts.test.ts`**, the case "names in the prompt of a round that follows a lapsed inspection...", went red with the line missing: `expected [ …(5) ] to deeply equal [ …(5) ]`. Then it was green: 33 passed.
- **`test/daemon-new-inspection.test.ts`**, 5 cases, all went red with the handler table's `startInspection` entry replaced by one that does nothing. Then all 5 were green.
  - Its row 1 case also went red with `roundStage` given no `lapsed`. That put the round's lapse line through the daemon.
- **`test/new-inspection-view.test.ts`** went red with `showInspection`'s call of `drawNewInspection` removed: "the window never showed the lapsed inspection and its control at the view's foot". Then it was green: 1 passed.

**A fixture the lapse read reached.** `apps/desktop/test/round-commits.test.ts` calls `roundStage` with a `Standing` cast from a partial object, and that object held no `clearedCommit`. `lapseOf` read it as `undefined`, which is not `null`. It then asked git for the commit `undefined`, and both of the file's round-prompt cases failed in the narrow run. The fixture now gives `verdicts: []` and `clearedCommit: null`, as the type does. The code was not bent around the fixture.

**Mutation runs.** These ran after commit `de7f6519`, each through `agentic mutate`, with `git hash-object` of the file the same before and after each run:

- **`src/shared/new-inspection.ts`**, over `test/new-inspection.test.ts`: 11 mutants, 11 red. Each guard of H2 was broken alone, and so were each offer's word and each verdict word.
- **`src/renderer/view/new-inspection.ts`**, over `test/view-new-inspection.test.ts`: 6 mutants, 6 red.
- **`src/daemon/chain/prompts.ts`**, the lapse line, over `test/chain-prompts.test.ts`: 4 mutants, 4 red.
- **`src/daemon/build-stages.ts#lapseOf`**, over `test/daemon-new-inspection.test.ts`: 4 mutants, 1 red, 3 SURVIVED. The survivors were the head's hold of the cleared commit, the null for an empty list, and the run's number. A case of `lapseOf` was added to `test/round-commits.test.ts` over a repository it makes. Against it, the same three and a fourth, the closing records' exclusion, were 4 red.
- **`src/daemon/commit-reads.ts`**, `lineCommitsOutside` and `firstCommitOutside`, over `test/round-commits.test.ts` and `test/inspection-sheet-records.test.ts`: 3 mutants, 3 red. They broke the empty line's filter, the first of the list and the walk's order.
- **`src/daemon/daemon-chain-start.ts#startInspection`**, over `test/daemon-new-inspection.test.ts`: 5 mutants, 4 red, 1 SURVIVED. The survivor was the check of a work item nothing runs in (`whyNoRun`). The case "refuses a press on a lapsed inspection whose worktree's folder is gone" was added. Against it the mutant was red, on its own line: the press gave "Owlery cannot commit a record in the worktree now: spawn git ENOENT." in place of the folder's sentence.
- **`src/renderer/new-inspection.ts`**, over `test/new-inspection-view.test.ts`: 3 mutants, 2 red, 1 SURVIVED. The survivor was the end of a press once the chain started. The built-app case now waits for the stopped chain and asks that the button stand on again. Against it the mutant was red: `"off": true`.

The added cases are in commit `5afc6b79`.

**The phase's set** (`frame/plan.md` *Verified by* of phase 1):

- **The typecheck.** `pnpm run typecheck` in `apps/desktop` exited 0 at `5afc6b79`'s tree.
- **The files that read the phase's paths.** `node apps/desktop/scripts/tests-reading.mjs <the phase's paths>` named 208 files. The 173 that are not of the `app` layer ran through `node scripts/test-in-electron.mjs <files>`: 170 files passed, 2 skipped, 1 failed. The failure was the fixture above. After the fixture's fix, `test/round-commits.test.ts` passed 5 of 5, and later 6 of 6 with the lapse read's case.
  - `renderer.ts` was changed during that run. So the files `tests-reading.mjs` names for it ran again: `citations`, `file-sizes`, `role-bundle-shared-skills` and `themes`. They passed.
- **The built-app files.** `OWLERY_BACKGROUND=1 pnpm run test:app` passed: 32 files, 3 skipped, 301 cases, `test/new-inspection-view.test.ts` among them.
  - After the commit of the added cases, `test/daemon-new-inspection.test.ts`, `test/round-commits.test.ts` and `test/new-inspection-view.test.ts` ran again together: 13 of 13 passed.
- **The screenshots.** `pnpm --filter @owlery/desktop run screenshots` passed, written to the scratch folder. The lapsed view's two shots, `night-watch-dark-lapsed.png` and `night-watch-light-lapsed.png`, are committed under `screenshots/`. Each shows "New inspection" at the view's foot, after the lapsed inspection's words. The run ran every view, since the command takes no view.

**For the next phase.** `BackRecords` and the sheet's drawing (`apps/desktop/src/renderer/shared.ts`, 783 lines) are phase 2's. `lineCommitsOutside` already reads every commit after a cleared one on the head's own line, and `firstCommitOutside` gives the first of them.
