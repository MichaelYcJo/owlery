# Phase 6: 1798642573-the-window-draws-the-path-of-each-work-item

## What this phase found

### What the board reads, and when

| What | Who asks, and when | What is kept |
|---|---|---|
| The open milestones of each repository the sidebar shows (`listMilestones`, `for: "board"`) | The window, two repositories at a time, as the board opens | In the window, until the next opening |
| The issues of the milestone picked, open and closed, one page of 100 (`readMilestone`, answered with `milestoneRead`) | The window, as the board opens, at a pick and at "Read again" | In the window, for the milestone picked. Where the lists carry a newer reading of the same milestone for an open release, the board draws that one |
| The path of each lane (`readBoardPath`, answered with `path`) | The window, from the top, two at a time, and again for the lane whose branch has another head in the lists | In the window while the board is in front. The daemon keeps none |

Both sides bound the paths to two (S34). The window's own line lets it drop what it has not asked for once the person leaves. The daemon's turn holds the bound over several windows (`daemon-board.ts#BoardSubject`). A work item's view asks with `readPath`, outside that turn, so a board that reads 30 lanes holds no view back.

### Departures from the frame

- H7 has a lane scroll sideways "as the strip does". The strip wraps its steps and does not scroll. A lane is one line that scrolls, because a lane that wrapped would move every lane under it as its path came in.
- The ninth row of `## Rule changes` states the board "with the waits between them". The waits are phase 7's, so the rule in the two documents leaves them out, and phase 7 adds them where it draws them.
- The thirteenth row's view of the board shows a milestone whose release Owlery did not open. The scene's one release with a milestone is read by the dialog "Open a release" too, and another list of milestones would change that dialog's shots. So no shot holds the three steps of a release. `view-board.test.ts` holds them.
- R3 names `renderer.ts` and `sidebar.ts` with a count of screens. Both sentences now name no count, so a screen added later makes neither false.

### Gaps of the frame filled

- **The order of the lanes** is the issue's number. An issue with no work item stands where its work item's lane will stand, a work item with no issue stands after the others by its id, and the release is last.
- **Which work items are the milestone's**: those made from one of its issues, and those of the release Owlery opened for it. `shared/release-members.ts` decides the second, as it does for the release's close.
- **No lane is drawn before the issues are read or refused.** A lane drawn before would stand for an issue that has a work item, and the answer would move every lane.
- **The milestone picked** stays picked while the window is open, also once it is closed and no list names it. A hidden repository's milestones are not listed, as the sidebar does not list its work.
- **Groups stay closed on the board.** A press on one opens the work item's view, where it opens. H7 gives a press on a step the view at that step, and a group is no step.
- **An archived work item** has no view, so its title and its steps are no buttons. Its pull request still opens on GitHub.
- **The release's steps** take their state from its close: the settle ended once the close holds a pull request and says that nothing is left to settle (round 25, finding 1). The first step that has not ended says "waits", or "needs you" where the close marks that only the person ends it, and the close's whole sentence stands under the steps.
- **What holds still over a drawing**: the step under the pointer, else the one with the keyboard, else the first in sight of a lane the person scrolled back. Otherwise a lane stays at its end. The board's own scroll holds the lane under the pointer in the same way. Where a box cannot scroll that far it takes a space at its start or end, until neither the pointer nor the keyboard is in it (`board-scroll.ts`).
- **The press that began before an answer** is held by the window's own hold on answers (`draws.ts`), and the menu that stands open too. A case holds the press.

### What moved for it

- `renderer.ts` stood at 985 lines. Its connection to the daemon is `connection.ts` now, unchanged.
- `path-node.ts` draws one node of a path for the strip and for the board. In `path-strip.ts` only `nodeElement` changed.
- "Inspection lapsed" had no mark on the strip: its icon took a class the page's style gives no shape. `path-node.ts` gives it the mark of a wait for the person, as the work item's line has it, and the row of `docs/design.md` says so.

### The account of the search

The window has five screens (R3):

```
git grep -n -i -E 'five screens|four screens|other four' -- docs apps/desktop/src
```

- `docs/testing.md` on the `app` layer, "after the other four layers": it counts the layers of the tests

Who shows a path, which the board now does too:

```
git grep -n -E 'The strip under the approval line shows the path|승인 줄 아래에 보이고, PR' -- docs
```

- nothing that leaves the board out: both editions of `docs/architecture.md` name it since this phase

### The runs

The launcher ran these files of `apps/desktop/test`, all green at the last run of each: `board`, `view-board`, `daemon-board`, `daemon-work-path`, `daemon-release-milestones`, `daemon-releases`, `milestones`, `view-release`, `answers`, `acts`, `protocol`, `path-strip`, `path-strip-now`, `view-path`, `question-screen`, `navigation`, `page-documents`, `view-connection`, `themes`, `layers`, `citations`, `file-sizes`, `documents-check`, `tests-reading`, `screenshot-command`, `screenshots` without its variable. `board` also ran slowed (`OWLERY_TEST_SLOW=1`), the last time on the phase's last code. `tests-reading.mjs` names nearly every file of the suite for the paths changed, since `protocol.ts` and `index.html` are read by most, so the rest is the broad run's (`gaps.md`).

The screenshot run drew `path`, `path-every`, `path-waits` and `board` in the three themes, by a list of views shortened for that run and not committed. Its last case failed by that shortening: it counts requests to GitHub that only other views make. Its shots are not committed.

### The orchestrator's look, which `plan.md` row 6 gives it

Bound: 10 minutes from the start of the app, one start and one look.

1. Build and start the app from this branch with `OWLERY_BACKGROUND=1` and a `--user-data-dir` of its own, as `docs/architecture.md` *Measure before building* has an agent start it.
2. Add this repository, press "Board" in the sidebar and pick an open milestone of it in the menu.
3. Read: the menu names the milestones `gh api 'repos/{owner}/{repo}/milestones?state=open'` gives. Each issue of the one picked has a line, "No work item yet" in a run folder that holds no work item, and the last lane says that Owlery opened no release for the milestone. Where the run folder holds a work item made from an issue of the milestone, its lane ends in what happens now, and a press on a step opens its record.
4. Stop the app and its daemon by their process ids.

The look takes two calls of the person's `gh` for each opening of the board, and one at each pick. GitHub allows 5,000 an hour.

### Limits

- **The board turns to no milestone by itself and reads no issue again while it stands open.** An issue added to the milestone on GitHub shows at the next opening, at the next pick of it, or, for an open release, with the daemon's own next reading of its milestone. "Read again" stands after a refusal alone.
- A reload of the page, as after the daemon ends, forgets the milestone picked.
- A work item's view opened from the board has no way back to it but "Board" in the sidebar, which opens it at the milestone and the height it was left at, with the keyboard on that work item's lane. Each lane then stands at its end again.
- A milestone past 100 issues, and a repository past 100 open milestones, is cut, and the board says so.

### Seen red

Each block holds a mutation run or a run on the code before the change, and its cases were seen red there. Each command ran in `apps/desktop`, `<scratch>` being the phase's scratch folder.

```
agentic mutate src/renderer/view/board.ts --tests 'node scripts/test-in-electron.mjs --bail 1 test/view-board.test.ts' --out <scratch>/m-view --replace 'repositories.filter(({ hidden }) => !hidden)' '[...repositories]' --replace 'if (picked?.repoId === id && ' 'if (picked === undefined && ' --replace $'issue?.number ?? Number.POSITIVE_INFINITY;\n  // Two' $'issue?.number ?? 0;\n  // Two' --replace 'listed.readAt > own.readAt' 'listed.readAt < own.readAt' --replace 'item.repoId === picked.repoId && ((' '((' --replace '[...workItems, ...archived].filter(belongs)' '[...workItems].filter(belongs)' --replace '(release !== null && releaseOfWorkItem(releases, item.repoId, item)?.id === release.id)' 'false' --replace 'a.id - b.id : order' 'b.id - a.id : order' --replace 'if (archivedAt !== null) return null;' '' --replace 'group === null ? (steps[0] ?? null) : null' 'steps[0] ?? null' --replace '.filter(({ number }) => !made.has(number))' '' --replace 'open.has(number) ?' 'number > 0 ?' --replace 'workItem.archivedAt === null ? state : null' 'state' --replace 'closed || pull !== null,' 'closed,' --replace 'closed || close?.tagged === true' 'closed' --replace 'close?.stops !== undefined || ' '' --replace ' && (pull !== null || typeof close.holdsSince === "number")' '' --replace 'step !== at || ' '' --replace ' && !(step === 1 && pull !== null)' '' --replace 'state === "closed" ? null : (held(release)' '(held(release)' --replace '(held(release) ?? ' '(null ?? ' --replace '{ ...release, close: null }, null)' 'release, null)' --replace 'b.openedAt - a.openedAt' 'a.openedAt - b.openedAt' --replace 'return [...lanes, releaseLane(' 'return [releaseLane(' --replace 'nodes.length > 0 ? nodes : now()' 'nodes' --replace 'if (read === undefined) return { says: READING_SAYS' 'if (read === null) return { says: READING_SAYS'
agentic mutate: 26 mutants, 23 red, 3 SURVIVED, 0 with no verdict (55.6s)
```

The 13th, the 15th and the 23rd survived. Each has a case since:

```
agentic mutate src/renderer/view/board.ts --tests 'node scripts/test-in-electron.mjs --bail 1 test/view-board.test.ts' --out <scratch>/m-view2 --replace 'workItem.archivedAt === null ? state : null' 'state' --replace 'closed || close?.tagged === true' 'closed' --replace 'b.openedAt - a.openedAt' 'a.openedAt - b.openedAt'
agentic mutate: 3 mutants, 3 red, 0 SURVIVED, 0 with no verdict (7.6s)
```

```
agentic mutate src/daemon/daemon-board.ts --tests 'node scripts/test-in-electron.mjs --bail 1 test/daemon-board.test.ts' --out <scratch>/m-daemon --replace 'this.underWay < BOARD_READS_AT_ONCE' 'this.underWay <= BOARD_READS_AT_ONCE' --replace ' && !this.uses.isClosed()' '' --replace 'if (due.socket.readyState !== due.socket.OPEN) continue;' '' --replace $'this.underWay -= 1;\n        this.next();' 'this.underWay -= 1;'
agentic mutate: 4 mutants, 4 red, 0 SURVIVED, 0 with no verdict (41.2s)
```

```
agentic mutate src/daemon/daemon-releases.ts --tests 'node scripts/test-in-electron.mjs --bail 1 test/daemon-release-milestones.test.ts' --out <scratch>/m-releases --replace 'message.for === "board" ? "open the board again" : undefined' 'undefined' --replace '"the milestone"' '"the release"'
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (17.8s)
```

```
agentic mutate src/renderer/board.ts --tests 'node scripts/test-in-electron.mjs --bail 1 test/board.test.ts' --out <scratch>/m-board --replace 'const ASKED_AT_ONCE = 2;' 'const ASKED_AT_ONCE = 3;' --replace $'inFront = false;\n  turn += 1;' 'inFront = false;' --replace 'if (drawn.saidSteps === steps) return;' '' --replace $'  event.stopImmediatePropagation();\n' '' --replace '.flatMap((each) => controls(each).slice(0, 1)).at(-1),' '.flatMap((each) => controls(each).slice(0, 1))[0],' --replace 'whole.hidden = node === undefined;' 'whole.hidden = true;' --replace 'taken), stepStays(drawn, nodes));' 'taken), null);' --replace '}, laneStays());' '}, null);' --replace 'keepKeyboard(drawn.steps, () => drawn.inside.replaceChildren(...made), taken)' 'drawn.inside.replaceChildren(...made)' --replace 'if (opens.step !== null && hasBack(workItem)) pickStep' 'if (false) pickStep' --replace $'      askReading();\n      draw();' '' --replace $'  reading = null;\n  refusal = null;\n  askReading();' $'  reading = null;\n  refusal = null;'
agentic mutate: 12 mutants, 11 red, 1 SURVIVED, 0 with no verdict (303.9s)
```

The 2nd survived, and the line it took out is gone: a person who comes back to the board before an answer waits for that answer, and the window asks no second time. The case of S27 holds that since, and the lane the keyboard comes back to has one too:

```
agentic mutate src/renderer/board.ts --tests 'node scripts/test-in-electron.mjs --bail 1 test/board.test.ts' --out <scratch>/m-board2 --replace 'lanes.get(`work ${String(left)}`)?.head.querySelector("button") ?? menu' 'menu' --replace 'asked.workItemId === id && asked.turn === turn' 'asked.turn !== turn'
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (39.4s)
```

```
agentic mutate src/renderer/board-scroll.ts --tests 'node scripts/test-in-electron.mjs --bail 1 test/board.test.ts' --out <scratch>/m-scroll --replace 'if (this.follows) this.at = this.most;' '' --replace 'to > 0 ? Math.max(0, to - reach) : 0' '0' --replace 'to - reach) : 0' 'to - this.most) : 0' --replace 'this.follows = along && this.at >= this.most - 1;' 'this.follows = along;' --replace $'if (this.box.matches(":hover") || this.box.contains(document.activeElement)) return;\n    const at = this.at;\n    this.room(0, 0);' $'if (this.box.matches(":hover") || this.box.contains(document.activeElement)) return;\n    const at = this.at;'
agentic mutate: 5 mutants, 5 red, 0 SURVIVED, 0 with no verdict (151.2s)
```

A run of `board.test.ts` then failed once, at a lane that stood short of its end after the window grew and shrank. A box that grows moves its own scroll, and the event of that arrives a frame late, when the box can be narrow again: the lane read it as the person's scroll. `board-scroll.ts` tells the two apart by the box's size since, and a case holds it:

```
agentic mutate src/renderer/board-scroll.ts --tests 'node scripts/test-in-electron.mjs --bail 1 test/board.test.ts' --out <scratch>/m-scroll2 --replace $'if (this.showed !== this.shows) this.resized();\n      else if' 'if'
red: the cases failed against the mutation (exit 1) (37.9s)
```

```
agentic mutate src/renderer/renderer.ts --tests 'node scripts/test-in-electron.mjs --bail 1 test/board.test.ts' --out <scratch>/m-renderer --replace 'if (screen !== "board") leaveBoard();' '' --replace 'if (front === "board") redrawBoard();' '' --replace 'takeBoardRefusal(message.requestId, said) || ' ''
agentic mutate: 3 mutants, 3 red, 0 SURVIVED, 0 with no verdict (120.5s)
```

```
agentic mutate src/renderer/path-node.ts --tests 'node scripts/test-in-electron.mjs --bail 1 test/board.test.ts' --out <scratch>/m-node --replace 'node.mark === "lapsed" ? "waiting" : node.mark' 'node.mark'
red: the cases failed against the mutation (exit 1) (36.1s)
```

```
agentic mutate src/renderer/index.html --tests 'node scripts/test-in-electron.mjs --bail 1 test/board.test.ts' --out <scratch>/m-html --replace '.lane-steps:has(> .lane-inside:empty) { display: none; }' ''
red: the cases failed against the mutation (exit 1) (32.9s)
```

The daemon's answer to the board's ask for a path, seen red with the daemon as it stood before the phase:

```
agentic red --from 5699eac5a --tests "node scripts/test-in-electron.mjs --bail 1 test/daemon-release-milestones.test.ts test/daemon-work-path.test.ts" src/daemon src/shared
agentic red: red (exit 1 with the paths as 5699eac5a holds them, exit 0 at HEAD 94d602f95; 0 of 2 paths did not stand at 5699eac5a, and 1 files of HEAD's were taken out; 10.5s): a file HEAD holds under the paths did not stand at 5699eac5a, so a case that loads one fails at its import whatever the change did; read the failing line above
```
### What the cases drive

Cases that drive another program:

- `apps/desktop/test/board.test.ts`, each case: the press, the key or the read stands on the lanes drawn with no read of a path on its way, shown reached by the `until` and the `quiet` of `openLanes`
- `apps/desktop/test/board.test.ts` "opens a work item's view at the step a press names": the addresses on the two presses, shown reached by the wait for two lines of the stand-in for the opener
- `apps/desktop/test/board.test.ts` "does nothing of the second press": the second press on the view the first one opened, shown reached by `viewOf`, and the count after two frames
- `apps/desktop/test/board.test.ts` "asks for two paths at a time": the count of the requests on the two answers held back, shown reached by `keptBack(2)`, and the last count on every lane drawn
- `apps/desktop/test/board.test.ts` "asks for the path of the one work item whose branch moved": the count on the lane with the new review, shown reached by the `until` for its steps and by `quiet`
- `apps/desktop/test/board.test.ts`, the three cases on what holds still: the place after a drawing on the new step, the gone step or the new lane in the page, shown reached by its `until`, and two frames after it. The pointer's place on `:hover`, which `pointAt` reads
- `apps/desktop/test/board.test.ts` "opens the step a press began on": the press on the answer held back, shown reached by `answerKept`, the lane unchanged on two frames after the answer came, and the view on the release, shown reached by `viewOf`
- `apps/desktop/test/board.test.ts` "says why the issues of a milestone could not be read": the second press on the refusal in the page, shown reached by the `until` for its words
- `apps/desktop/test/daemon-board.test.ts` "reads 30 lanes from git": the counts on every lane answered, shown reached by the `until`. Its two other cases call the turn in the case's own process
- `apps/desktop/test/daemon-release-milestones.test.ts`, the describe "the board's reads of a milestone", and `apps/desktop/test/daemon-work-path.test.ts`: each read on the daemon's answer to the request, by its number
- `apps/desktop/test/screenshots-board.ts` `board`: the shot on the seven lanes with their paths, shown reached by the `until` of the view, and the next view on the branch taken back, shown reached by `listsName`
- none in `apps/desktop/test/view-board.test.ts`: calls in the case's own process; `apps/desktop/test/answers.test.ts`, `apps/desktop/test/screenshots.ts`, `apps/desktop/test/screenshots-views.ts`, `apps/desktop/test/screenshots.test.ts`, `apps/desktop/test/screenshot-command.test.ts` and `apps/desktop/test/fixtures/sample-gh/gh`: a row of a list, the view's name or the answer of a stand-in; `apps/desktop/test/screenshots-path.ts`: `withRecords` answers what it made
