# Phase 2: 1797363381-others-writing-on-the-pull-request

## What this phase found

**The frame holds for phase 2, as its correction row corrects it.** The row on #918 orders the merges and changes nothing this phase builds. Phase 1's record handed this phase the stub entry for `pullRequestComments` in `apps/desktop/src/renderer/renderer.ts`, which is now the comments part's own, and the screenshot run's read-only check, which this phase ran. Judged against `frame/plan.md` *Judgments of the run* and phase 1's record.

### Gaps of the frame filled

- **A new built-app test file, `apps/desktop/test/pull-request-comments-view.test.ts`, holds the cases of C4 to C8 through the daemon, and the case of C7 stands there and not in `apps/desktop/test/diff-view.test.ts`.** The world of `diff-view.test.ts` makes its work items after the app starts, so no stored pull request can carry events there. The new file stands the world of `merge-pull-request-view.test.ts`: a cleared work item whose stored pull request is open, and a stand-in for `gh` whose answers the case sets. The frame names `diff-view.test.ts` for C7, and the proofer of round 1 reads this choice. Judged against `docs/testing.md` *The layers*, which gives a case that needs the window and the daemon together to the layer `app`.
- **The cases of the line's words and of the notification stand in `apps/desktop/test/view-line-state.test.ts`, beside the pull request's notification, and not in `apps/desktop/test/view-notifications.test.ts`.** The plan's *Verified by* cell names the second file among the files to run. Its cases cover `notificationFor` and `notificationOpens` alone, and the cases of `pullRequestNotifications` already stood in the first. The proofer of round 1 reads this.
- **The notification of new writing leaves out an event the person already handed or set aside.** C5 has a window that first holds a pull request tell its events, as #70 tells failed checks at a window's start. Without the exclusion, each start of a window would tell again the writing the person had already set aside. The proofer of round 1 reads this.
- **Marking a comment's lines in the Changes tab takes an option of the hunks' drawing.** *Scope* item 8 names `apps/desktop/src/renderer/diff-view.ts` alone. The drawing of a file's hunks stands in `apps/desktop/src/renderer/diff-editor.ts`, and the line comments' drawing in `apps/desktop/src/renderer/line-comments.ts` wraps it. `drawHunks` and `drawCommented` each gain an optional `marked`, and `diff-editor.ts#markedRow` gives the row to scroll to from the hunks' own rows, so the row layout stays in one module. No new module was made. The proofer of round 1 reads this.
- **The comments part's container and its styles stand in `apps/desktop/src/renderer/index.html`, and `apps/desktop/src/renderer/column.ts#showPullRequest` calls the part's draw.** The frame names the part's module and `renderer.ts` alone. Every part of the view's pull request section is drawn from `column.ts`, and every style of the page stands in `index.html`.
- **`renderer.ts` gains the answer's entry, and one line in each of the entries `done` and `error` of the same table.** *Scope* item 7 says the file gains each answer's entry and nothing else. A press of "Set aside" is answered with `done`, and a refusal of either request with `error`, and those two entries route each answer to the part that asked, as they route every other part's. The comment of `takeLists` now names the notification of new writing.
- **The rule's row `wrote` is row 13, and the rows after it are numbered again.** The citations of the rows' numbers were found by `git grep -nE "rows? 1[2-9]|rows? 2[0-1]"` over `apps/desktop/src`, `apps/desktop/test` and `docs`, and rewritten in `apps/desktop/src/shared/line-state.ts`, `apps/desktop/src/renderer/view/notifications.ts` and `apps/desktop/src/renderer/view/summary.ts`. No document cites them.
- **The stand-in of the screenshot run, `apps/desktop/test/fixtures/sample-gh/gh`, gives `updatedAt` in its answer of `pr view`, and the same value in its answer of the comments read.** *Scope* item 4 makes a comments read due where `updatedAt` moved, and otherwise only 5 minutes after the last one began. So the value moves while the file `sample-gh.comments` stands, and the refresh of the view `pull-request-comments` and of its leave each make the comments read due.

### Choices taken from `left to the build` rows of `frame/plan.md` *Alternatives considered*

- **A18.** The line's second row says the author of the oldest event that holds the line and "wrote on the pull request", then how many other people wrote such events, as in "dana wrote on the pull request (and 2 more people)". The notification says the author of the first new event and "wrote on the pull request", then how many came where more than one did, as in "dana wrote on the pull request (3 new)". An author GitHub gives none for is "A deleted account". Each follows the form of the line's count of more questions, " (and 2 more questions)".
- **A21.** The opening comments rewritten for what this phase changes are those of `apps/desktop/src/renderer/view/notifications.ts`, `apps/desktop/src/renderer/column.ts`, `apps/desktop/src/renderer/diff-view.ts`, `apps/desktop/src/renderer/view/diff.ts`, `apps/desktop/test/view-line-state.test.ts` and `apps/desktop/test/screenshots.test.ts`, the docstrings of `line-state.ts#lineState`, `view/line.ts#lineText` and `notifications.ts#pullRequestNotifications`, and the comment of `renderer.ts#takeLists`. The search was `git grep` over `apps/desktop/src`, `apps/desktop/test` and `docs` for `pullRequestComments`, `check that failed at a pull request's head`, `failed check's output`, `rows 13`, `row 19` and `check-failed`.

### Departures, and what the next phase needs

- **The comments part draws "Set aside" and the picks, and no "Hand to the crafter".** The hand is phase 3's (*Scope* item 10). Phase 3 adds its button beside "Set aside" in `apps/desktop/src/renderer/pull-request-comments.ts`, whose picks already leave out a handed event (`view/pull-request-comments.ts#pickedEvents`), and writes the two `add` operations on *Components and their states*, as the plan's row 3 gives them.
- **The window asks the daemon for the texts again only where the events the lists carry change by kind, id or words.** An edit of a comment's text keeps those, so the view shows the new text at its next opening. Phase 3 and #72 read this.
- **`docs/product.md` *Foundation*, the paragraph that opens "A work item's line takes one state by one rule", lists when a line waits and does not name the row `wrote`.** No operation of `frame/design.md` `## Rule changes` writes it, and the build writes no policy text the design does not state. The hand-back names it for a correction row.

### Cases seen red

Each new unit was shown red with `agentic mutate`, each call in `apps/desktop`, `<scratch>` being the phase's scratch directory. Each command is quoted with its first `--replace` pair and the count of the pairs after it, which the sentence before it names in words; the last line is the one the call printed.

The rule's row, `apps/desktop/src/shared/line-state.ts`, broken at the pull request's state, a bot's event, an event taken, an approval, a resolved thread, the row itself and its `since`:

```
agentic mutate src/shared/line-state.ts --replace '  if (pullRequest.state !== "open") return [];' '' (6 more pairs) --tests "node scripts/test-in-electron.mjs test/line-state.test.ts test/view-line-state.test.ts --bail=1" --out <scratch>/mut-ls
agentic mutate: 7 mutants, 7 red, 0 SURVIVED, 0 with no verdict (6.4s)
```

The line's words, `apps/desktop/src/renderer/view/line.ts`, broken at the row's words, the count of other people, its noun, a deleted account and the read of the row:

```
agentic mutate src/renderer/view/line.ts --replace '  if (holding.length > 0) return { says: "pull-request", text: wroteSays(holding) };' '' (5 more pairs) --tests "node scripts/test-in-electron.mjs test/view-line-state.test.ts --bail=1" --out <scratch>/mut-line
agentic mutate: 6 mutants, 5 red, 1 SURVIVED, 0 with no verdict (5.5s)
```

The mutant that survived read the pull request's writing under any row. It was seen red once the case "says in the second row the words of the row the daemon sent" gave a waiting pane's row over a pull request that holds writing:

```
agentic mutate src/renderer/view/line.ts --replace 'const wrote = why === "wrote" ? pullRequestOf(workItem) : null;' 'const wrote = pullRequestOf(workItem);' (1 more pair) --tests "node scripts/test-in-electron.mjs test/view-line-state.test.ts --bail=1" --out <scratch>/mut-line2
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (2.3s)
```

The notification, `apps/desktop/src/renderer/view/notifications.ts`, broken at a bot's event, an event taken, an event's kind, the count's bound, the notification itself and the count:

```
agentic mutate src/renderer/view/notifications.ts --replace '(event) => !event.bot && event.taken === null && !held' '(event) => event.taken === null && !held' (5 more pairs) --tests "node scripts/test-in-electron.mjs test/view-line-state.test.ts --bail=1" --out <scratch>/mut-notif
agentic mutate: 6 mutants, 5 red, 1 SURVIVED, 0 with no verdict (5.6s)
```

The mutant that survived told the count from three events on. It was seen red once the case "tells once, for each work item, the person's writing the window did not hold" gave two new events:

```
agentic mutate src/renderer/view/notifications.ts --replace 'events.length > 1 ?' 'events.length > 2 ?' (1 more pair) --tests "node scripts/test-in-electron.mjs test/view-line-state.test.ts --bail=1" --out <scratch>/mut-notif2
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (2.2s)
```

The part's facts, `apps/desktop/src/renderer/view/pull-request-comments.ts`, broken at what a review and a comment on the diff are, a place's lines, a state, a text with no words and one not kept, a pick, an age, the empty list, the work item of a read, the groups, the sentence of the read and of its refusal, and the picks sent:

```
agentic mutate src/renderer/view/pull-request-comments.ts --replace 'if (event.kind === "review") return REVIEW_SAYS[event.review ?? "commented"];' 'if (event.kind === "review") return "reviewed";' (16 more pairs) --tests "node scripts/test-in-electron.mjs test/view-pull-request-comments.test.ts --bail=1" --out <scratch>/mut-vprc
agentic mutate: 17 mutants, 17 red, 0 SURVIVED, 0 with no verdict (13.8s)
```

What the Changes tab says and marks of a comment's place, `apps/desktop/src/renderer/view/diff.ts#commentPlaceSays`, broken at each of its arms, the side and the head:

```
agentic mutate src/renderer/view/diff.ts --replace '  if (!answer.files.some((file) => file.path === place.path)) return' '  if (false) return' (5 more pairs) --tests "node scripts/test-in-electron.mjs test/view-diff.test.ts --bail=1" --out <scratch>/mut-vdiff
agentic mutate: 6 mutants, 6 red, 0 SURVIVED, 0 with no verdict (5.5s)
```

The part's drawing, `apps/desktop/src/renderer/pull-request-comments.ts`, broken at the read of the texts, the press of a place, the press of "Set aside", the button's state, the bots' group and the picks a `done` lets go, under the built-app file:

```
agentic mutate src/renderer/pull-request-comments.ts --timeout 900 --replace '    send({ type: "readPullRequestComments", requestId: asked.requestId, workItemId: workItem.id });' '' (5 more pairs) --tests "env OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/pull-request-comments-view.test.ts --bail=1" --out <scratch>/mut-app-prc
agentic mutate: 6 mutants, 6 red, 0 SURVIVED, 0 with no verdict (1360.4s)
```

### Seams the change touches, broken

The seams that wire the part into the window: the call of the part's draw in `apps/desktop/src/renderer/column.ts#showPullRequest`; the routing of the texts' answer and of a set aside's `done` in `apps/desktop/src/renderer/renderer.ts`; the marked lines handed to the drawing in `apps/desktop/src/renderer/diff-view.ts#drawBody`, and its scroll to them; and the mark of a line in `apps/desktop/src/renderer/diff-editor.ts#rowMarks`. Each break failed a case of `apps/desktop/test/pull-request-comments-view.test.ts`, "makes the line wait naming who wrote" or "scrolls the Changes tab to the first line of a comment":

```
agentic mutate src/renderer/column.ts --timeout 900 --replace '  showPullRequestComments(workItem);' '' --tests "env OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/pull-request-comments-view.test.ts --bail=1" --out <scratch>/mut-app-col
red: the cases failed against the mutation (exit 1) (456.2s)
```

```
agentic mutate src/renderer/renderer.ts --timeout 900 --replace '    takePullRequestComments(message);' '' (1 more pair) --tests "env OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/pull-request-comments-view.test.ts --bail=1" --out <scratch>/mut-app-ren
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (977.8s)
```

```
agentic mutate src/renderer/diff-editor.ts --timeout 900 --replace 'class: inMarked(row, marked) ? `diff-${row.kind} diff-marked` : `diff-${row.kind}`' 'class: `diff-${row.kind}`' --tests "env OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/pull-request-comments-view.test.ts --bail=1" --out <scratch>/mut-app-de
red: the cases failed against the mutation (exit 1) (39.0s)
```

Of the two breaks of `diff-view.ts`, the scroll to the comment's line survived, since the routing file the first case comments on stands whole on the screen:

```
agentic mutate src/renderer/diff-view.ts --timeout 900 --replace '    const marked = commentLines(place.entry.path);' '    const marked = null;' (1 more pair) --tests "env OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/pull-request-comments-view.test.ts --bail=1" --out <scratch>/mut-app-dv
agentic mutate: 2 mutants, 1 red, 1 SURVIVED, 0 with no verdict (619.8s)
```

The case "scrolls the Changes tab to the first line of a comment on a file longer than the tab, its lines marked" was written for it, passed alone at `0b2b30f27`, and failed on the break:

```
agentic mutate src/renderer/diff-view.ts --timeout 900 --replace '      place.drawing.scrollToLine(row + 1);' '' --tests "env OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/pull-request-comments-view.test.ts -t scrolls --bail=1"
red: the cases failed against the mutation (exit 1) (38.1s)
```

### The suites

Each run below was taken at `0b2b30f27`, the commit the Status cell names, in `apps/desktop` unless the line says otherwise. Each is `executed` for what its cases hold against the stand-ins for `gh`, and none is a run on the real path, which `gaps.md` gives to the orchestrator.

- `node scripts/test-in-electron.mjs` over the 160 files of the layers `logic`, `process`, `daemon` and `pty` that `node apps/desktop/scripts/tests-reading.mjs $(git diff --name-only fdd368887 HEAD)` printed, from the repository's top: `Test Files  2 failed | 158 passed (160)`, `Tests  2 failed | 2098 passed (2100)`. The two cases that failed are `test/daemon-merge-pull-request.test.ts`'s "refuses, with the daemon's sentence and no gh, a work item with no branch (scenario 8)", where a read of the watch landed between the case's count of calls and its press, and `test/daemon-pull-request.test.ts`'s "reads the pull request from the daemon's start and again while its checks run", which waited 30 s for a read of the watch. The run waited 76 s for the machine's slots beside other worktrees' runs. Both files then passed together, `Tests  43 passed (43)`. The first case also failed in an earlier run of the same set at `e7c687cb7` and passed alone after it. Neither file changed in this phase, and the phase changed no code of the daemon but the table of `LineWhy` in `src/daemon/last-look.ts`, which neither case reads; that the two fail under load alone is a reading, not a run at the base. They are a follow-up in the hand-back.
- `OWLERY_BACKGROUND=1 pnpm run test:app`, every file of the layer `app`, which holds the 55 that command printed: `Test Files  48 passed | 7 skipped (55)`, `Tests  355 passed | 13 skipped (368)`. `test/screenshots.test.ts` is among the files skipped, since it runs only under the screenshot run.
- `OWLERY_BACKGROUND=1 OWLERY_TEST_SLOW=1 node scripts/test-in-electron.mjs test/pull-request-comments-view.test.ts`, the one file of the layers `process`, `daemon`, `pty` and `app` the phase adds or changes outside the screenshot run: `Tests  2 passed (2)`.
- `OWLERY_TEST_ALONE=1 OWLERY_SCREENSHOT_DIR=<scratch> pnpm --filter @owlery/desktop run screenshots`, from the repository's top: `Tests  1 passed (1)`, 160 files. The view `pull-request-comments` is the one view this phase changes, and its two shots are committed under the work item's `screenshots/`. `test/screenshot-command.test.ts`, which counts the run's files, passed alone after its count was raised: `Tests  8 passed (8)`.
- `pnpm run typecheck`: exit 0.
- `node scripts/file-sizes-notice.mjs --grew origin/release/v0.9.0`, from the repository's top, names `apps/desktop/src/renderer/index.html` (1,906 lines), `apps/desktop/src/renderer/renderer.ts` (885) and `apps/desktop/test/screenshots-views.ts` (862) among the files this phase grew past the guide of 800; the round's proofer judges them.
- `agentory/config.json` holds no `Fast checks` key, so no fast check ran.
