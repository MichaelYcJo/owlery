# Phase 3: 1797934796-a-delegated-merge-waits-while-its-release-closes

## What this phase found

### Departures from the frame

- **The scene of the screenshot run changes more views than `inbox`.** The row of `frame/plan.md` *Alternatives considered* on the scene says that no other view changes with it. The scene holds one more work item, so each view that draws the sidebar or the inbox's list holds one more line, and the counts beside "Inbox" and "project" rise by one. *Rule changes* asks for a cleared work item with the hold, and the hold on a stored one would change what the view that draws that work item shows. The shots committed are the two of the view `inbox`.
- **The view `inbox` is scrolled, and the sentence of `docs/design.md` that named what its shot shows names another view now, in both editions.** The group of the cleared work items stands below the window's first screen. Scrolled to the held line, the shot no longer holds the parked work item's line, with its words for a word not committed. The view `commits` draws the inbox at the top of its list and shows that line, which its shot of this run was read for, so the sentence names `commits`.
- **The rule *Rule changes* adds to `docs/design.md` also says that the view scrolls and that the daemon's own read adds the hold.** The frame's text said that the hold is read from what the run stores. The run stores the closing release and the pull request without a hold, and the daemon's read of the pull request through the stand-in for `gh` adds it (`apps/desktop/test/screenshots-app.ts`). The shot then shows the daemon's rule and the window's together.
- **`docs/architecture.md` said, in the rule that opens "While a release closes", that the work item names both ways out.** It now says that the work item names the ways past the hold that the person then has, in both editions, since the sentence names the closing of a pull request only while that stops the close.

### Gaps of the frame filled

- **A line of the row `release` is told as a line of the row `cleared` is.** H4 puts the new row in the place of `cleared` and does not name the readers that list rows by name. `came-back.ts#ENDS_ON` takes it, so a way back that ends on a held merge ends as one that ends on a cleared inspection, and its line reads "Cleared again" with the release after it. `notifications.ts#BRANCH_ROWS` takes it, so a pull request that finishes, as one that opens or whose checks pass does, is told under this row as under `cleared`. Judged against H4, "It takes the place of the row `cleared`".

### Choices taken from a `left to the build` row

- **The line's words** are "Cleared, the merge waits for release 0.2.0", with the version the pull request's `releaseHold` names (`line.ts#clearedSays`).
- **The work item's sentence** (`release-hold.ts#holdSays`) now offers to close, without a merge, the release's own pull request while it is open, or that of a settle its close still waits for. It states the condition in words and reads no more of the close, so it stays true where the close's need of the settle ends between two reads of the pull request.
- **The scene** uses the release 0.2.0 it already stored as `closing`, and a new work item, "Sum the export's rows", whose branch starts from `release/v0.2.0` and whose pull request is number 16 of the stand-in for `gh`.

### Cases shown red

Each command ran in `apps/desktop`. `<scratch>` stands for this phase's scratch directory.

The row of the line's state, seen red:

```
agentic mutate src/shared/line-state.ts --replace 'pullRequest?.releaseHold === undefined ? "cleared" : "release"' '"cleared"' --replace 'pullRequest?.releaseHold === undefined ? "cleared" : "release"' '"release"' --out <scratch>/m1 --tests "node scripts/test-in-electron.mjs test/line-state.test.ts"
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (4.4s)
```

The line's words, on a way back too, seen red:

```
agentic mutate src/renderer/view/line.ts --replace 'if (why === "cleared" || why === "release") {' 'if (why === "cleared") {' --replace 'const release = why === "release" ? pulled?.releaseHold : undefined;' 'const release = pulled?.releaseHold;' --replace 'release === undefined ? cleared : `${cleared}, the merge waits for release ${release}`' 'cleared' --replace 'wayBackLine(back, clearedSays(CLEARED_AGAIN, release))' 'wayBackLine(back, CLEARED_AGAIN)' --out <scratch>/m2 --tests "node scripts/test-in-electron.mjs test/view-line-state.test.ts test/view-line.test.ts"
agentic mutate: 4 mutants, 4 red, 0 SURVIVED, 0 with no verdict (9.8s)
```

The readers that list rows by name, and the sentence, seen red. A run of one mutant prints its result first and the cases' output after it, so each second line is that result:

```
agentic mutate src/renderer/view/notifications.ts --replace '"closed", "release", "cleared"' '"closed", "cleared"' --tests "node scripts/test-in-electron.mjs test/view-line-state.test.ts"
red: the cases failed against the mutation (exit 1) (3.1s)
```

```
agentic mutate src/renderer/view/came-back.ts --replace '["release", "cleared", "pull-request"]' '["cleared", "pull-request"]' --tests "node scripts/test-in-electron.mjs test/view-came-back.test.ts"
red: the cases failed against the mutation (exit 1) (4.0s)
```

```
agentic mutate src/daemon/last-look.ts --replace 'closed: true, release: true, cleared' 'closed: true, cleared' --tests "node scripts/test-in-electron.mjs test/last-look.test.ts"
red: the cases failed against the mutation (exit 1) (3.1s)
```

```
agentic mutate src/daemon/release-hold.ts --replace 'is open, or that of a settle its close still waits for, close that one' 'or that of its settle is open, close that one' --tests "node scripts/test-in-electron.mjs test/release-hold.test.ts"
red: the cases failed against the mutation (exit 1) (2.4s)
```

The screenshot run's wait for the held line, seen red on the built app, with the message "the window never showed the line that says Cleared, the merge waits for release 0.2.0":

```
agentic mutate src/shared/line-state.ts --replace 'pullRequest?.releaseHold === undefined ? "cleared" : "release"' '"cleared"' --timeout 900 --out <scratch>/m-shot --tests "env OWLERY_SCREENSHOTS=1 OWLERY_SCREENSHOT_DIR=<scratch>/shots-red node scripts/test-in-electron.mjs test/screenshots.test.ts"
red: the cases failed against the mutation (exit 1) (323.7s)
```

### Runs of the suite

`OWLERY_SCREENSHOT_DIR=<scratch>/shots pnpm run screenshots` in `apps/desktop`, on the code of 213032980 before its commit:

```
      Tests  1 passed (1)
```

Both shots of the view `inbox` were opened and read. In each, the line "Sum the export's rows" stands last in sight, in the group "Cleared", under a cleared line with no hold. It reads "Cleared, the merge waits for release 0.2.0" whole and carries the lit mark.

The same command with `OWLERY_TEST_SLOW=1`, at ff30fa3f0, took both shots of the view `inbox`, and ended at the case's own bound of 300 s, at a view of the second appearance after it:

```
      Tests  1 failed (1)
```

The run that was not slowed took 249 s of that bound beside other work, so a slowed run of the whole case does not fit it. This phase changed no case of the layers `process`, `daemon` and `pty`, so nothing else ran slowed.

The files of the layers `process`, `daemon` and `pty` that `node apps/desktop/scripts/tests-reading.mjs` names for the change ran at ff30fa3f0 with `node scripts/test-in-electron.mjs <files>`, beside other work on the machine:

```
      Tests  1558 passed | 1 skipped (1559)
```

The files of the layer `logic` it names ran at ff30fa3f0, with `citations.test.ts` and `file-sizes.test.ts`. The files the *Verified by* cell names are among them:

```
      Tests  1185 passed (1185)
```

The files of the layer `app` it names, 72 with `screenshots.test.ts`, did not run here, but for that file. `pnpm run typecheck` in `apps/desktop` and `node scripts/documents-check.mjs` at the top exited 0 at ff30fa3f0.
