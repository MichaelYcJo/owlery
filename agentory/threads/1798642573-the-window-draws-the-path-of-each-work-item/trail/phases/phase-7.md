# Phase 7: 1798642573-the-window-draws-the-path-of-each-work-item

## What this phase found

### What gives an arrow

`view/board-waits.ts` reads the waits, `view/board.ts` puts their words in the lanes, and `view/board-arrows.ts` places the lines.

| The wait | Read from | It stands until |
|---|---|---|
| Of a build, a whole line | What the daemon names while the chain rests on it (`Chain.waitsFor`). Before that, the plan's block (`WorkPath.buildAfter`) | The first work merged, or the build began |
| Of a merge, a broken line | The *Merges first* cell of either of the two plans (`WorkPath.order`) | One of the two merged |

Only an open work item waits. Where a build waits for work that its plan also has merge first, the build's arrow stands alone, since it says both.

| What an issue of the plan is on the board | The arrow |
|---|---|
| One open work item on the same base | Leads from its lane, or for a merge also to it |
| A work item that merged | None |
| Several open work items | None, since nothing says which of them comes first. `path-live.ts#workOfIssue` decides it for the node and for the arrow |
| One archived work item | A build's alone. The daemon reads on the pull request of an archived work item a build waits for, and of no other (`docs/architecture.md`, the rule on a build that waits) |
| An open issue with no work item | Leads from the issue's line, and never to it |
| A closed issue with no work item | Only where the daemon names it, since it then holds the build for work it finds nowhere |

### Departures from the frame

- *Scope* 12 draws the arrow "with words". The words stand at its ends, in the line under a lane's title: "merges first" at the work that comes first, and "after it merges" at the build that waits. A word on the line itself would lie over the lanes it passes.
- S29's "Waits for" and the title stand for both kinds. For a merge the words are "Waits for the merge of" and the title, because the lane cuts a step's words at 280px and a word after the title was cut with it in the first screenshot.
- S26 has a step of an archived lane open its record. The short form holds most steps inside groups, so a group opens too, as its steps with the record of the first.

### Gaps of the frame filled

- **Where the record opens**: a dialog over the board, since an archived work item has no view and its sheet stands in one. It shows a record through the unit the sheet does (`step-record.ts#recordBody`), and scrolls whole under its foot, which `dialog-foot.test.ts` holds for every dialog of the page.
- **The count** is of work items, directly or through others, each once, over both kinds of wait. It reads "waited for by 2", and "2 wait for it" in the colour of a wait for the person where the chain stopped or the pull request was closed without a merge.
- **Orders read as none** (`orderInWords`, *Cases left out*) say "1 merge order not read" in the lane of an open work item. The count also holds two rows of one plan that disagree, which the sentence in the tooltip says.
- **A repository hidden and shown again** is asked for its milestones anew: the board lets go of the list of one the sidebar hides. The code moved to the sentence of `docs/architecture.md` *GitHub*, which stood, and the change is one line.
- **Every repository hidden** has the board say so, with the words of the sidebar's own button and what to do there.
- **A press on a wait that names an issue's number** opens the issue on GitHub, as a line with no work item does, where the milestone's reading or a work item on the board gives its address. Else it opens the view of the lane's own work item. The strip in a work item's view keeps such a wait as a mark (after round 36).
- **The distances**, which `frame/plan.md` *Alternatives considered* leaves to the build: the room before a lane is `--space-9` (28px) in every lane, so no title moves as an arrow comes. The lines stand 6px apart, and closer where the room is too small.

### What the next phase needs

- `view/board-waits.ts#laneWaits` gives both waits of two work items that wait for each other, and `waitersOf` counts none as waiting for itself. The board then draws an arrow each way, each in a column of its own, and each lane says "waited for by 1".
- Phase 8 gives a work item on a ring a node "Waits for “B”, which waits for this", with the id `ring`. `view/board.ts#waitNodes` adds the plan's "Waits for" wherever the strip shows no node `waitsForWork` made, and it knows nothing of the ring's. So where the two are joined, the build's wait has to leave out the issue the ring node names (`workItem.ring[1]`), or the lane says one wait twice.
- `renderer.ts` stands at 977 lines of 1000.

### The join with phase 8

Phase 8 merged into this branch after the fixes of round 35. What was decided there:

- **A lane on a ring names the issue after its own once**, in the node `path-live.ts#inRing` makes (`RING_NODE`). `view/board.ts#waitNodes` leaves that issue (`workItem.ring[1]`) out of each of its own nodes: the build's, the merge's and the two for work with no one lane. Any other issue the lane waits for is still named. Where the ring's node does not stand, as while the steps of a lane are first read, the wait is named as before.
- **The arrows of a ring get no words.** To end it a person changes the plan of one of the work items. The ring's node says in both lanes, with the mark of a wait for the person, that the other waits in turn, its whole sentence says what ends it, and a press leads to the other work item where the node names it by its title. An arrow leads nowhere, so words on it would only say the same again. Judged against `docs/design.md` *Components and their states*.
- **A ring that ends needs no code of its own.** The daemon's next lists carry no ring, and the lane says the plan's wait again where it still stands.

One line that phase 7 had taken out of `gaps.md` came back with the merge, the limit on a sidebar that hides every repository, and is out again. In the six documents the merge holds each change of either parent once and nothing else, by a comparison with both parents. In the records only the sentences of `routing.md` and `pr.md` on which part this is were written anew.

### The statements of R2

Both statements the frame lists are rewritten (`docs/architecture.md`, `docs/architecture.ko.md`, the rule on a build that waits). The two searches of R2 print one line more in `apps/desktop/role-bundle/agents/framer.md`, "Owlery reads that block alone for it and no word of the table". It speaks of what holds a build, and stands.

### The runs

The launcher ran these files of `apps/desktop/test`, all green at the last run of each: `board`, `citations`, `daemon-release-milestones`, `dialog-foot`, `documents-check`, `file-sizes`, `heavy-decision-view`, `inspection-sheet`, `inspection-sheet-records`, `inspection-sheet-view`, `keyboard-place`, `layers`, `milestones`, `navigation`, `page-documents`, `path-live`, `path-section`, `path-strip`, `path-strip-now`, `screenshot-command`, `tests-reading`, `themes`, `usage-hold-view`, `view-board`, `view-board-waits`, `view-path`. `board` also ran slowed (`OWLERY_TEST_SLOW=1`). Every file of the `logic` layer that reads a changed path ran too, 161 files, green at `060028b9f`. `tests-reading.mjs` names 650 files for the changed paths, since most read the page and the protocol, so the rest is the broad run's (`gaps.md`).

The screenshot run drew its views in the theme `night-watch` green, the last time at `dbcc3a701`. Its view `board` holds an arrow of each kind now, and the phase read its two shots. No shot is committed.

The real paths of `plan.md` row 7 are cases of `board.test.ts`, in the built app with the built daemon over records the case committed with git: "draws an arrow for each wait two plans name" and "opens the record of a step of an archived work item". GitHub's answers are a stand-in's, and the lists that say that a chain stopped and that a pull request merged are handed to the page.

At the join with phase 8, 222 cases passed in `view-board-waits`, `view-board`, `path-live`, `view-path`, `citations`, `documents-check`, `page-documents`, `file-sizes`, `layers` and `record-blocks-text` with the files whose names hold one of these, and 85 in `board`, `path-strip` and the files so named, the built app's among them. The type check passed.

### Two defects of the earlier phases, given to this one

**A lane of the board could leave its end for good** (phase 6, found in `board.test.ts` "keeps the step under the pointer, the one with the keyboard", which failed at times). A lane at its end was made wider and then as narrow as before within one frame. The wider lane holds less to scroll, so the page moved the scroll back. The watch of the board's size compares sizes at a frame's end, so it told of nothing. The one event was that of the scroll, with the width of before, and `HeldScroll` took it for the person's: the lane followed its end no more, also as later steps came in. A probe of that order on the code of phase 6 read a scroll of 538 where the end was 640, still so 2 s and a step later, with the log "wide, then narrow", "scroll event 616 at 538" and no word of a size. A person meets it where a window goes wide and back before the page draws, as on a busy machine. No check in the event can tell the two apart, so the lane's box counts its scroll from its end now (`direction: rtl` on `.lane-steps`, `ltr` on what it holds), where the end is 0 at every width. With that, what `HeldScroll` noted of a box's width told nothing any more, and went.

The phase had first answered the failure in the case, by a wait in `narrow` for the wide window. That hid the defect. The wait is gone.

The case "shows a lane's end at every width" forces the order, and is red on the scroll code of phase 6: "wider and back in one frame: expected [ false, [ true, false ] ]". Run with the case before it, that code fails at the case's first line, since the window between the two cases takes the same way. The cases "keeps the step under the pointer…" and "keeps the lane under the pointer…", two of each, and "shows a lane's end at every width" ran 10 times in a row, and 10 times with `OWLERY_TEST_SLOW=1`, over the code at `060028b9f`: 20 of 20 passed. One rule of the page changed after that, at `dbcc3a701`: the strip hangs the room of its first joining line over its left edge, which a box that counts from its end counts as content, so a lane that showed every step said that more stood before. The screenshot run showed it, and the case "keeps the step under the pointer, the one with the keyboard" holds it, red before the change.

**An unread heavy decision could come back out of sight** (phase 2's strip, and older). The place of a view's column was noted in the `scroll` event, a frame after the window had moved the column for the path that came in. A person who left within that frame came back to the old place. Also, what grew above the decision while the view was away pushed it out. `decisions-in-sight.ts#keepPlace` notes the place as the window moves it, and with it the name of the first unread heavy decision where that stood whole in sight. `viewOpened` brings that decision back into sight. The work took the probe's `fix-b.diff` and changed one thing: the patch held whether the first decision stood in sight, and another decision can be the first by the return, one the person had scrolled out. A decision scrolled out stays out. Being brought reads nothing: `viewOpened` begins the time in sight anew before it, as at a first opening, and the time and the act `look` asks for stand unchanged. All 14 cases of `heavy-decision-view.test.ts` passed on GitHub's runner too, at `48a6a3d53`, in the orchestrator's run 53182835372, job `app`, on 2027-01-02.

### A race of a case

`usage-hold-view.test.ts` "starts a held chain at the dialog's Start now" failed once in that job. It waited until the daemon said that the chain stopped, and read the window once, which had still to draw the list. It waits for the window's sentence now. The phase looked for others of its kind in the 107 files of the `app` layer: each wait on something other than the window, as a stored file, a second client, a call of `gh` or git, by itself or in a helper, that one read of the window follows with no wait between. No other such read can come too early: each reads what the press itself had drawn, what a wait on the window had shown before, or the daemon or the main process and not the window.

### Seen red

Each block holds a mutation run, and its cases were seen red there. Each command ran in `apps/desktop`, `<scratch>` being the phase's scratch folder. The first three ran at `b79e54dc9`.

```
agentic mutate src/renderer/view/board-waits.ts --tests 'node scripts/test-in-electron.mjs --bail 1 test/view-board-waits.test.ts' --out <scratch>/m-waits --replace 'chain?.state === "rested" && chain.waits' 'chain?.state === "stopped" && chain.waits' --replace 'chain.waits === "prerequisites" ?' 'chain.waits === undefined ?' --replace 'phases.some(({ state }) => state === "built") || ' '' --replace ' || stages.some(({ kind }) => !BEFORE_BUILD.has(kind))' '' --replace ', ...(workItem.paneStage == null ? [] : [workItem.paneStage])' '' --replace 'workItem.archivedAt === null && !mergedWorkItem(workItem);' '!mergedWorkItem(workItem);' --replace 'workItem.archivedAt === null && !mergedWorkItem(workItem);' 'workItem.archivedAt === null;' --replace ' && sameBase(workItem.baseBranch, own.baseBranch)' '' --replace $'    if (same.some(mergedWorkItem)) return null;\n' '' --replace 'if (archivedToo && another' 'if (another' --replace 'another === undefined && put !== undefined' 'put !== undefined' --replace 'const waited = named ?? (path === null' 'const waited = (path === null' --replace 'began(workItem, path) ?' 'false ?' --replace 'return issues.find(({ number }) => number === waited.issue)?.key ?? null;' 'return null;' --replace 'if (first === "it")' 'if (first !== "it")' --replace 'works.some((each) => each.key === other) ?' 'true ?' --replace 'if (!made.has(pair)) ' '' --replace 'first !== at || then === key || found' 'first !== at || found' --replace '|| found.includes(then)) continue' '|| false) continue' --replace $'      due.push(then);\n' '' --replace 'if (pullRequest === "closed")' 'if (pullRequest === "merged")' --replace 'pullRequest !== "merged" && chainOf' 'chainOf' --replace 'chainOf(workItem)?.state === "stopped"' 'chainOf(workItem)?.state === "parked"' --replace 'if (titles.length === 0) return null;' '' --replace 'if (count === 0 || !open(workItem))' 'if (count === 0)' --replace 'if (count === 0 || !open(workItem))' 'if (!open(workItem))' --replace 'workItem.id !== own.id && ' ''
agentic mutate: 27 mutants, 22 red, 5 SURVIVED, 0 with no verdict (36.8s)
```

The 8th, the 11th and the 20th had no case, and have one since. The 22nd and the 27th were conditions nothing reaches, and are gone.

```
agentic mutate src/renderer/view/board-waits.ts --tests 'node scripts/test-in-electron.mjs --bail 1 test/view-board-waits.test.ts' --out <scratch>/m-waits2 --replace ' && sameBase(workItem.baseBranch, own.baseBranch)' '' --replace 'another === undefined && put !== undefined' 'put !== undefined' --replace $'      due.push(then);\n' '' --replace '|| found.includes(then)) continue' '|| false) continue'
agentic mutate: 4 mutants, 4 red, 0 SURVIVED, 0 with no verdict (8.0s)
```

```
agentic mutate src/renderer/view/board-waits.ts --tests 'node scripts/test-in-electron.mjs --bail 1 test/view-board-waits.test.ts' --out <scratch>/m-waits3 --replace ' && (by === "daemon" || !closed)' '' --replace ' && (by === "daemon" || !closed)' ' && !closed' --replace 'if (by !== "merge" && another' 'if (another'
agentic mutate: 3 mutants, 3 red, 0 SURVIVED, 0 with no verdict (6.0s)
```

```
agentic mutate src/renderer/view/board-arrows.ts --tests 'node scripts/test-in-electron.mjs --bail 1 test/view-board-waits.test.ts' --out <scratch>/m-arrows --replace 'a.bottom - a.top - (b.bottom - b.top) || ' '' --replace ' || a.top - b.top' '' --replace 'other.bottom < top || ' '' --replace ' || other.top > bottom' '' --replace 'other.bottom < top' 'other.bottom <= top' --replace 'other.top > bottom' 'other.top >= bottom' --replace '.sort((a, b) => a - b)' '' --replace 'arrow.of === of ?' 'true ?' --replace 'to.length === 0 ? []' 'false ? []'
agentic mutate: 9 mutants, 6 red, 3 SURVIVED, 0 with no verdict (13.1s)
```

The 2nd is gone, since no line's column hangs on it. The 4th and the 6th have a case since.

```
agentic mutate src/renderer/view/board-arrows.ts --tests 'node scripts/test-in-electron.mjs --bail 1 test/view-board-waits.test.ts' --out <scratch>/m-arrows2 --replace ' || other.top > bottom' '' --replace 'other.top > bottom' 'other.top >= bottom' --replace 'a.bottom - a.top - (b.bottom - b.top)' '0'
agentic mutate: 3 mutants, 3 red, 0 SURVIVED, 0 with no verdict (6.0s)
```

```
agentic mutate src/renderer/view/board.ts --tests 'node scripts/test-in-electron.mjs --bail 1 test/view-board-waits.test.ts test/view-board.test.ts' --out <scratch>/m-view --replace 'if (repositories.length === 0) return' 'if (false) return' --replace 'if (shown.length === 0) return' 'if (false) return' --replace 'steps.length === 0 ? null : { records: id }' 'null' --replace 'of === "merge") ? [MERGES_FIRST]' 'of === "build") ? [MERGES_FIRST]' --replace 'then === key && of === "build") ? [AFTER' 'then === key) ? [AFTER' --replace 'work.issue == null ? "" :' 'false ? "" :' --replace 'work.archivedAt === null ? { view: work.id, step: null } : null }]' '{ view: work.id, step: null } }]' --replace 'opens: { url } }));' 'opens: null }));' --replace 'shown.some(({ id }) => id === WAITS_FOR_NODE) ? []' 'false ? []' --replace '.length === 1 ? "merges" : "merge"} before' '.length === 2 ? "merges" : "merge"} before' --replace 'tiedTo(key, tied, stoppedSays(workItem))' 'tiedTo(key, tied, null)' --replace 'says, ...tiedTo(key, tied, null)' 'says, arrows: [], words: [], waited: null' --replace 'laneWaits(on, open)' 'laneWaits(on, [...open, ...closed])'
agentic mutate: 13 mutants, 12 red, 1 SURVIVED, 0 with no verdict (26.4s)
```

The 6th has a case since, and the press on a wait changed after that run:

```
agentic mutate src/renderer/view/board.ts --tests 'node scripts/test-in-electron.mjs --bail 1 test/view-board-waits.test.ts' --out <scratch>/m-view2 --replace 'work.issue == null ? "" :' 'false ? "" :' --replace 'view: work.archivedAt === null ? work.id : null }]' 'view: work.id }]' --replace 'note: work.archivedAt === null ?' 'note: true ?' --replace 'view ?? workItem.id' 'view ?? 0'
agentic mutate: 4 mutants, 4 red, 0 SURVIVED, 0 with no verdict (7.4s)
```

```
agentic mutate src/renderer/board-arrows.ts --tests 'node scripts/test-in-electron.mjs --bail 1 test/board.test.ts' --out <scratch>/m-draw --replace 'if (drawing.childElementCount > 0) drawing.replaceChildren();' '' --replace '`${of} ${part}`' '`build ${part}`' --replace 'if (drawing.dataset.said === said) return;' 'if (drawing.dataset.said !== undefined) return;' --replace 'lanes[from]?.key' 'lanes[0]?.key'
agentic mutate: 4 mutants, 4 red, 0 SURVIVED, 0 with no verdict (138.6s)
```

```
agentic mutate src/renderer/board-record.ts --tests 'node scripts/test-in-electron.mjs --bail 1 test/board.test.ts' --out <scratch>/m-record --replace 'if (!asked.delete(requestId)) return false;' 'if (open?.requestId !== requestId) return false;' --replace 'open = { workItemId: workItem.id, from, group, at: group[0] ?? node' 'open = { workItemId: workItem.id, from, group, at: node' --replace $'requestId, text: null, cut: false, refusal: null });\n  send' $'requestId, cut: false, refusal: null });\n  send' --replace '  if (from !== undefined) document' '  if (from === "") document' --replace 'String(node === at)' '"false"' --replace 'face.dataset.keyboard = `step-dialog ${node.id}`;' '' --replace 'steps.hidden = group.length === 0;' ''
agentic mutate: 7 mutants, 5 red, 2 SURVIVED, 0 with no verdict (228.8s)
```

The 1st survived because the case handed over the answer before the page told the dialog of its close, and the 4th because the browser gives the keyboard back itself where the lane was not drawn anew. The case holds both since:

```
agentic mutate src/renderer/board-record.ts --tests 'node scripts/test-in-electron.mjs --bail 1 test/board.test.ts' --out <scratch>/m-record4 --replace 'if (!asked.delete(requestId)) return false;' 'if (open?.requestId !== requestId) return false;' --replace '  if (from !== undefined) document' '  if (from === "") document'
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (116.7s)
```

```
agentic mutate src/renderer/renderer.ts --tests 'node scripts/test-in-electron.mjs --bail 1 test/board.test.ts' --out <scratch>/m-seams --replace 'if (!takeBoardRecord(message.requestId, answer)) takeRecordFile' 'takeRecordFile' --replace 'takeBoardRecord(message.requestId, { refusal: said }) || ' ''
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (147.0s)
```

```
agentic mutate src/renderer/index.html --tests 'node scripts/test-in-electron.mjs --bail 1 test/board.test.ts' --out <scratch>/m-html --replace $'      #board-arrows .merge.line { stroke-dasharray: 3 3; stroke-linecap: butt; }\n' '' --replace $'      .lane .lane-waited.stopped { font-weight: 500; color: var(--state-waiting); }\n' '' --replace '.lane-facts .issue { display: inline; font-family: var(--font-fact); }' '.lane-facts .issue { display: inline; }'
agentic mutate: 3 mutants, 3 red, 0 SURVIVED, 0 with no verdict (90.8s)
```

```
agentic mutate src/renderer/board.ts --tests 'node scripts/test-in-electron.mjs --bail 1 test/board.test.ts' --out <scratch>/m-board --replace $'  for (const id of [...milestones.keys()]) if (!shown.some((each) => each.id === id)) milestones.delete(id);\n' '' --replace 'if (archived !== undefined) openRecords(archived, node, address);' '' --replace '  drawArrows(shown.map' '  if (shown.length < 0) drawArrows(shown.map' --replace 'lane.kind === "release" ? null : [lane.issue, lane.words]' 'lane.kind === "release" ? null : lane.issue' --replace ', lane.kind === "release" ? null : lane.waited]);' ']);' --replace 'lane.waited.stopped ? " stopped" : ""' '""' --replace 'if (lane.kind === "work" && lane.ordersNotRead !== null) made' 'if (lane.kind === "issue") made'
agentic mutate: 7 mutants, 7 red, 0 SURVIVED, 0 with no verdict (249.5s)
```

The heavy decision, at `48a6a3d53`, and the lane's scroll, at `b4e7c90c4`:

```
agentic mutate src/renderer/decisions-in-sight.ts --tests "node scripts/test-in-electron.mjs --bail 1 test/heavy-decision-view.test.ts -t 'sight still|lets the person come|brought into sight'" --out <scratch>/m-decisions --replace $'    else first.element.scrollIntoView({ block: "nearest" });\n  }\n  keepPlace();\n' $'    else first.element.scrollIntoView({ block: "nearest" });\n  }\n' --replace 'if (place?.whole === nameOf(first.read) && !standsWhole' 'if (false && !standsWhole' --replace 'if (place?.whole === nameOf(first.read) && !standsWhole' 'if (!standsWhole' --replace 'standsWhole(first.element) ? nameOf(first.read) : null' 'true ? nameOf(first.read) : null'
agentic mutate: 4 mutants, 4 red, 0 SURVIVED, 0 with no verdict (62.5s)
```

```
agentic mutate src/renderer/board-scroll.ts --tests 'node scripts/test-in-electron.mjs --bail 1 test/board.test.ts' --out <scratch>/m-scroll --replace 'this.room(Math.max(0, start - to),' 'this.room(0,' --replace 'to > end ? to - end + spare : 0' '0' --replace 'to - end + spare' 'to - end' --replace 'this.follows = along && this.at >= this.ends[1] - 1;' 'this.follows = false;' --replace 'this.along ? Math.min(0, at + room) : Math.max(0, at - room)' 'at' --replace $'      if (this.showed !== this.shows) this.resized();\n      else if' '      if' --replace 'this.at > start + 1' 'this.at > 1' --replace $'    this.rested();\n    this.edges();' '    this.rested();'
agentic mutate: 8 mutants, 3 red, 5 SURVIVED, 0 with no verdict (272.2s)
```

The 1st, the 5th and the 7th have a case since. The 6th and the 8th were of the note of a width, which is gone. The cases over the code as it stands, at `88146df7f`:

```
agentic mutate src/renderer/board-scroll.ts --tests 'node scripts/test-in-electron.mjs --bail 1 test/board.test.ts' --out <scratch>/m-scroll2 --replace 'this.room(Math.max(0, start - to),' 'this.room(0,' --replace 'Math.max(0, at - room)' 'at' --replace 'this.at > start + 1' 'this.at > 1' --replace 'this.at < end - 1' 'false' --replace 'this.follows = along && this.at >= this.ends[1] - 1;' 'this.follows = false;'
agentic mutate: 5 mutants, 4 red, 1 SURVIVED, 0 with no verdict (267.7s)
```

The 2nd survived because the case scrolled the board to its end, where the page itself takes the scroll back as the room goes. It scrolls less far since:

```
agentic mutate src/renderer/board-scroll.ts --tests 'node scripts/test-in-electron.mjs --bail 1 test/board.test.ts' --out <scratch>/m-scroll3 --replace 'Math.max(0, at - room)' 'at'
red: the cases failed against the mutation (exit 1) (75.2s)
```

The join with phase 8, at `1813c6265`:

```
agentic mutate src/renderer/view/board.ts --tests 'node scripts/test-in-electron.mjs --bail 1 view-board-waits' --out <scratch>/m1 --replace 'shown.some(({ id }) => id === RING_NODE) ? workItem.ring?.[1] : undefined' 'undefined as number | undefined' --replace 'shown.some(({ id }) => id === RING_NODE) ? workItem.ring?.[1] : undefined' 'workItem.ring?.[1]' --replace ' && wait.issue !== ringed)' ')' --replace ' && !ringNames(wait.first))' ' && (of === "merge" || !ringNames(wait.first)))' --replace ' && !ringNames(wait.first))' ' && ringed === undefined)' --replace 'ringed !== undefined && tied' 'tied'
agentic mutate: 6 mutants, 6 red, 0 SURVIVED, 0 with no verdict (17.8s)
```

### What the cases drive

Cases that drive another program:

- `apps/desktop/test/board.test.ts` "draws an arrow for each wait two plans name": the read of the arrows, their kinds and the lanes' words stands on the five lanes with their paths, shown reached by the `until` and the `quiet` of `openWaits`; the read of the count in its colour on the list that says the chain stopped, shown reached by the `until` for "2 wait for it"; the read of the arrow left on the list with the merge, shown reached by the `until` for one line; the last read on the other milestone's lanes, shown reached by `openLanes`
- `apps/desktop/test/board.test.ts` "opens the record of a step of an archived work item": each read of the dialog stands on the record's text, shown reached by the `until` for its first words; the press on "Close" the first time on the lane drawn anew, shown reached by the `until` for "Merged"; the keyboard on the step, shown reached by its own `until`; the reads while the answer is awaited, and each refusal, on the answer held back, shown reached by `keptBack(1)`; the last refusal on the close the page told the dialog of, shown reached by the `until` for no open dialog and two frames; the status line on two frames after the refusal
- `apps/desktop/test/board.test.ts` "asks for the milestones of a repository that is hidden and shown again": the counts of the asks stand on the menu with one entry and with three, shown reached by the `until` for each
- `apps/desktop/test/board.test.ts` "lists the open milestones": the read of the number's letters stands on the lanes, shown reached by `openLanes`
- `apps/desktop/test/board.test.ts` "is read by the keyboard" and "opens a work item's view at the step a press names": the added reads stand on the lanes, shown reached by `openLanes`
- `apps/desktop/test/board.test.ts` "scrolls a lane that holds no button with the arrows": the scroll stands on the narrow board, shown reached by two frames, and the read after the key on the `until` for a smaller scroll
- `apps/desktop/test/board.test.ts` "keeps the step under the pointer, the one with the keyboard": the scroll back to the end stands on the lane scrolled back, shown reached by the read before it, and the last read on the review `nextReview` waits for
- `apps/desktop/test/board.test.ts` "shows a lane's end at every width": each width stands on the lane at its end, shown reached by the read before it; the reads in the task that sets a width stand on nothing later, and the others on two frames
- `apps/desktop/test/board.test.ts` "keeps the lane under the pointer where it stood as a lane above it goes": the reads stand on the lanes without the issue, shown reached by the `until` of `issueAbove` and two frames, and the last on the room gone, shown reached by its `until`
- `apps/desktop/test/usage-hold-view.test.ts` "starts a held chain at the dialog's Start now": the sentence stands on the window's drawing, shown reached by its own `until`
- `apps/desktop/test/heavy-decision-view.test.ts` "stands in sight still as the person comes back to a view whose path came in" and "lets the person come back to what they read": the answer handed over and the press that leaves stand in one task, on the answer held back, shown reached by `answerKept`; the reads after on the view, shown reached by `open`
- `apps/desktop/test/heavy-decision-view.test.ts` "stands in sight still as the person comes back to a view that grew above it": the reads stand on the view with its path, shown reached by the `until` for a node, and the scroll out of sight on two frames
- `apps/desktop/test/screenshots-board.ts` `board`: the shot stands on the lanes with their paths and an arrow of each kind, shown reached by the `until` of the view; the next view on both branches taken back, shown reached by `listsName`
- none in `apps/desktop/test/view-board.test.ts`, `apps/desktop/test/view-board-waits.test.ts`: calls in the case's own process
