# Phase 2: 1797483318-a-delegated-merge-goes-ahead-over-requested-changes

## What this phase found

**The frame holds, and the build kept every `chosen` row and handover as stated.** It was judged against `frame/design.md` *Grounding* at `59a1f079e`, against phase 1's record and against the tree at the phase's start, `2d3170adc`. G5 and G6 read as the frame states them: the press reads no review, and an unknown row reads as a row with no words. The plan's *Judgments of the run* holds no correction row. Q1 and Q2 were built to their defaults, **Every login** and **After the merge**.

**The names this phase added** (the `left to the build` row on the words of the line's second row, read by no program, pinned by `apps/desktop/test/view-line-state.test.ts` and `apps/desktop/test/view-merge-pull-request.test.ts`):

- The line's second row reads "The merge waits for the changes dana requested", followed by " (and 2 more people)" or " (and 1 more person)" where H1 names other authors. An author with no login is named "a deleted account" and counts once however many such authors H1 holds. The words come from `changesSays` in `apps/desktop/src/renderer/view/line.ts`, and the row's text is of the kind `pull-request`, as the row of a person's writing is.
- The button's sentence ends with "It merges over the changes dana requested.", after what GitHub says of the merge, at a cleared head and on a hotfix branch. It comes from `mergesOverSays` in `apps/desktop/src/renderer/view/merge-pull-request.ts`, over `changesRequested` of the review events the work item's pull request stores.

**A gap of the frame, filled.** *Scope* item 5 puts the row `changes` after `wrote` and before `checks`, which renumbers the rows after it, and the frame names no one place where the numbers are cited. The build moved them: the list in `apps/desktop/src/shared/line-state.ts#lineState`, and the citations of rows by number in `apps/desktop/src/renderer/view/notifications.ts`, `summary.ts`, `came-back.ts` and in `pullRequestRow`'s own comment. The method was a search of `apps/desktop/src` for `row ` and `rows ` followed by a digit, read for each hit that names this rule. A search of `docs` and `apps/desktop/test` for the same found none that names the line's rows. The last look keeps a work item's line state by its `why`, so `apps/desktop/src/daemon/last-look.ts#LINE_WHY` gained `changes`, since a look that holds the new row would otherwise be read as no look. Who reads the result: the proofer, in the diff of those four files.

**A frame statement not folded.** `frame/design.md` *Scope* item 5 says the line's row stands "before the row `working`, `checks`", and H2 the same. It does, and the row is row 15 of the rule's list, the new row 16 being `checks`. The words are no departure.

**The screenshot run took no shot that holds the change.** Phase 1 found that no work item of the screenshot scene delegates its merge, so none stores H1 and none draws the row `changes`. The comments shot holds a request for changes under a button below the fold, and the other shots of the merge button show a conflict, a hotfix branch and a lapse, none with a request stored. The screenshots are not committed (the folder is ignored), so the words stand on the cases of the layer `logic`, and `gaps.md` holds the run on the real path for a person.

**Mutation claims.** Each command ran in `<root>/apps/desktop` at `3344ac93e`, `<scratch>` standing for the phase's scratch directory. Every new case belongs to a unit the phase adds or a seam it touches.

The button's sentence, its join, its source of reviews and its words, under `apps/desktop/test/view-merge-pull-request.test.ts`:

```
agentic mutate src/renderer/view/merge-pull-request.ts --replace 'return authors.length === 0 ? "" :' 'return authors.length === 0 ? "" : authors.length > 2 ? "" :' --replace 'changesRequested(pullRequest.comments ?? [])' 'changesRequested([])' --replace '${over === "" ? "" : ` ${over}`}' '' --replace '`It merges over the changes ${authorsSaid(authors)} requested.`' '`It merges over the changes ${authors[0] ?? ""} requested.`' --tests "node scripts/test-in-electron.mjs test/view-merge-pull-request.test.ts" --out <scratch>/mut-button
agentic mutate: 4 mutants, 4 red, 0 SURVIVED, 0 with no verdict (4.6s)
```

The line's words, first batch, under `apps/desktop/test/view-line-state.test.ts`:

```
agentic mutate src/renderer/view/line.ts --replace 'const others = new Set(authors.filter((author) => author !== first)).size;' 'const others = new Set(authors.slice(1).filter((author) => author !== first)).size;' --replace 'first ?? NO_LOGIN} requested' 'first ?? ""} requested' --replace 'const others = new Set(authors.filter((author) => author !== first)).size;' 'const others = authors.length - 1;' --replace 'if (held !== undefined && held.length > 0) return' 'if (false) return' --replace 'const held = why === "changes" ? pullRequestOf(workItem)?.changesHold : undefined;' 'const held = pullRequestOf(workItem)?.changesHold;' --tests "node scripts/test-in-electron.mjs test/view-line-state.test.ts" --out <scratch>/mut-line
agentic mutate: 5 mutants, 2 red, 3 SURVIVED, 0 with no verdict (5.6s)
```

The survivors were mutant 1, which gives the same count as the code for every list H1 holds, since `slice(1)` leaves out an author that the filter leaves out already, so it breaks nothing; mutant 3, the count by length, which two authors with no login tell apart; and mutant 5, the lookup of the hold on every row, which a pull request that still holds H1 under another row tells apart. The cases of `waits(null, null, "lee")` and of the checks row over a stale hold were added, and the two mutants ran again:

```
agentic mutate src/renderer/view/line.ts --replace 'const others = new Set(authors.filter((author) => author !== first)).size;' 'const others = authors.length - 1;' --replace 'const held = why === "changes" ? pullRequestOf(workItem)?.changesHold : undefined;' 'const held = pullRequestOf(workItem)?.changesHold;' --tests "node scripts/test-in-electron.mjs test/view-line-state.test.ts" --out <scratch>/mut-line-2
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (2.7s)
```

The line's rule in `apps/desktop/src/shared/line-state.ts#lineState`, the open pull request's guard, the hold's length guard and the row's order under the row of a person's writing, under `apps/desktop/test/line-state.test.ts`:

```
agentic mutate src/shared/line-state.ts --replace 'pullRequest?.state === "open" && (pullRequest.changesHold?.length ?? 0) > 0' 'pullRequest !== null && (pullRequest.changesHold?.length ?? 0) > 0' --replace '(pullRequest.changesHold?.length ?? 0) > 0) return at("waiting", "changes", null)' '(pullRequest.changesHold?.length ?? 0) >= 0) return at("waiting", "changes", null)' --replace 'if (holding.length > 0) return at("waiting", "wrote"' 'if (holding.length > 0 && false) return at("waiting", "wrote"' --tests "node scripts/test-in-electron.mjs test/line-state.test.ts" --out <scratch>/mut-rule
agentic mutate: 3 mutants, 3 red, 0 SURVIVED, 0 with no verdict (3.4s)
```

The last look's keeping of the new row, the seam between the daemon's stored look and the window, under `apps/desktop/test/last-look.test.ts`. The first run of this command printed only the baseline's lines and was not read for a verdict, so it ran again:

```
agentic mutate src/daemon/last-look.ts --replace 'wrote: true, changes: true, checks: true' 'wrote: true, checks: true' --tests "node scripts/test-in-electron.mjs test/last-look.test.ts" --out <scratch>/mut-look-2
red: the cases failed against the mutation (exit 1) (1.9s)
```

**The phase's runs.** The set is the 226 test files `node apps/desktop/scripts/tests-reading.mjs` printed for the 16 paths of `git diff --name-only 2d3170adc e363e94d4`, the files of the layer `app` among them. In `<root>/apps/desktop`, with `<scratch>/set.txt` the listing's lines less their `apps/desktop/` prefix:

```
OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs $(cat <scratch>/set.txt)
Test Files  5 failed | 214 passed | 7 skipped (226)
```

The five failing files, all outside the paths of the change, were `test/daemon-merge-pull-request.test.ts` (a case that refuses a work item with no branch received a call of `gh pr view`), `test/keep-awake.test.ts` (`spawnSync ps ENOBUFS`), `test/machine-dialog.test.ts` and `test/pane-links.test.ts` (a window that never showed its state, in the app) and `test/running-case.test.ts` (with the cases of `ended` it holds, which timed out at 200 ms and 1000 ms). The run was at 1531.6 s of files, 8 at once, with other worktrees' runs on the machine, and the daemon's `gh` stand-in answered `143` and a 502 in it. The five files ran again, alone, at the same tree, and passed:

```
OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/daemon-merge-pull-request.test.ts test/keep-awake.test.ts test/machine-dialog.test.ts test/pane-links.test.ts test/running-case.test.ts test/ended.test.ts
Test Files  5 passed (5)
```

The sixth path named no file of its own that the project holds, and the cases of `ended` ran in `test/running-case.test.ts`. The five were not run at the base, since each passed at this tree. The suite's whole commands, `pnpm --filter @owlery/desktop run test` and `pnpm --filter @owlery/desktop run test:app`, were not typed, which the set stands in for as in phase 1: `node scripts/test-in-electron.mjs` over files runs every layer's project. `pnpm run typecheck` in `<root>/apps/desktop` exited 0 at `3344ac93e`, and the two later changes are test files of the layer `logic` that `tests-reading` read in the set. No changed test file is of the layer `daemon` or `app`, so no slowed run was owed. `agentory/config.json` declares no `Fast checks` key.

The screenshot run, `pnpm --filter @owlery/desktop run screenshots` in `<root>/apps/desktop` at `e363e94d4`, exited 0 after 305.9 s of waiting for the machine's slots. The shots `pull-request-comments`, `pull-request-offered` and `merge-conflict` were opened, and each draws what it drew before.
