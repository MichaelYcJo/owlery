# Inspection: 1798642573-the-window-draws-the-path-of-each-work-item

`<clone>` is the inspector's clone at `3b00b3a5e`, and `<runner>` is `node scripts/test-in-electron.mjs --bail 1 test/view-board-waits.test.ts test/view-board.test.ts`, run in `<clone>/apps/desktop`. Each `agentic mutate` ran there over `<runner>`. The `<probe>` is a case the inspector wrote in `<clone>` and removed. Where a row names another test file, `agentic mutate` ran over `node scripts/test-in-electron.mjs --bail 1` with that file and the cases it names, in the built app, at `1b7467c16`, whose code is that of `3b00b3a5e`. The last two verdict blocks below are this part's, and those before them are of earlier parts.

## Claims re-run

| Claim | Source | Command | Result |
|---|---|---|---|
| Each arrow, each count and "Builds after" is true against what the daemon holds a build by | `trail/rounds/round-35.md` *Confirmations*, `trail/rounds/round-37.md` *Confirmations* | `<probe>`: 15,000 random boards of 2 to 6 work items on 7 issues, 5 of them in the milestone, with closed issues, several work items of one issue, another branch, archives, closed and merged pull requests and chains at their build, each lane held against `prerequisiteHold` and `ringsOf` | holds: over 34,059 open lanes no arrow of a build stood that the hold passes, no arrow led to merged or archived work, each arrow's lane named its work, each count was the number of lanes its arrows reach, and "Builds after" stood for no closed issue, no held build and none that began. What the hold waits for and no lane names is merged work whose commit the base lacks, 207 times, which `gaps.md` says |
| A closed issue gives no wait but where the daemon holds the build, the daemon's choice among several work items is followed, an order needs open work and both issues open, it is named once, no lane counts itself, and a closed pull request marks the count | `trail/phases/phase-7.md` *Seen red*, `trail/rounds/round-35.md` findings 1 to 3, `trail/rounds/round-36.md` finding 2 | `agentic mutate src/renderer/view/board-waits.ts`, seven breaks | holds: 7 mutants, 7 red |
| A lane on a ring names the wait once, a press on a number opens the issue, a step of an archived work item leads to its record, and the count of stopped work stands out | `trail/phases/phase-7.md` *The join with phase 8* and *Seen red*, `trail/rounds/round-37.md` *Probes* | `agentic mutate src/renderer/view/board.ts`, five breaks | holds: 5 mutants, 5 red |
| Each line of arrows has a column of its own among the lanes it passes, the shorter ones nearer | `trail/phases/phase-7.md` *Seen red* | `agentic mutate src/renderer/view/board-arrows.ts`, three breaks | holds: 3 mutants, 3 red |
| The release note says of a heavy decision what the code does (the one sentence of the verdict at `3b00b3a5e`) | `changelog.md:12`, `trail/rounds/round-35.md` finding 5, place 4 | read at `1b7467c16` against `apps/desktop/src/renderer/decisions-in-sight.ts#keepPlace` and `#viewOpened` | holds: it says the first heavy decision not read, which is the one the code keeps in sight, as `docs/design.md:519` and `gaps.md` say |
| A view left the moment its path came in is found again where it stood, a decision that stood whole in sight is brought back, and one scrolled out is not | `trail/phases/phase-7.md` *Two defects of the earlier phases* and *Seen red* | `agentic mutate src/renderer/decisions-in-sight.ts`, `test/heavy-decision-view.test.ts`, the cases `sight still` and `lets the person come`, three breaks | holds: 3 mutants, 3 red, each at the place its case names |
| A lane follows its end again once the person scrolls there, and the board keeps its place as the room over it goes | `trail/phases/phase-7.md` *Seen red* | `agentic mutate src/renderer/board-scroll.ts`, `test/board.test.ts`, two cases, two breaks | holds: 2 mutants, 2 red |
| A lane stands at its end at every width, and the line of a merge order is broken | `trail/phases/phase-7.md` *Two defects of the earlier phases* and *Seen red* | `agentic mutate src/renderer/index.html`, `test/board.test.ts`, the cases `every width` and `draws an arrow for each wait`, two breaks | holds: 2 mutants, 2 red, the first as the window goes wide and back in one frame |
| The dialog of a record gives the keyboard back, and an answer that comes after its close is said nowhere | `trail/phases/phase-7.md` *Seen red* | `agentic mutate src/renderer/board-record.ts`, `test/board.test.ts`, the cases `opens the record of a step` and `gives the keyboard, once`, two breaks | holds: 2 mutants, 2 red |
| A refused record is said in the dialog | `trail/phases/phase-7.md` *Seen red* | `agentic mutate src/renderer/renderer.ts`, `test/board.test.ts`, the case `opens the record of a step`, one break | holds: red |
| A decision brought back into sight is not read by that alone | `trail/phases/phase-7.md` *Two defects of the earlier phases* | `decisions-in-sight.ts#viewOpened` and `#look` read at HEAD | holds: the opening lets go of the time each decision was shown, so one brought back has to stand in sight for the whole time in a focused window, as at a first opening. A decision the person scrolled out is not moved, and nothing moves under a resting pointer but at the next opening |
| The close of round 37's finding 1 | `changelog.md:14`, `changelog.md:15` | read at HEAD against `path-live.ts#inRing` and `board.ts#opensOf` | holds: the title stands where the ring names one work item of the issue, and the press has its condition |
| The close of round 37's finding 2 | `pr.md:1`, `frame/plan.md` *Judgments of the run* | read at HEAD against `frame/questions.md` Q2 | holds: Q2 is open, and the row says that it keeps #1004 open |
| Nothing is removed | `frame/design.md` *Removes* | read against the diff | holds |

## The change against the issue

| Item of the issue | Read against | Result |
|---|---|---|
| #1004 *Done when* 1: one lane for each work item of a milestone, with its steps | merged with #2266; `apps/desktop/src/renderer/board.ts`, `apps/desktop/src/renderer/board-scroll.ts` | holds, and a lane now stays at its end at every width |
| *Done when* 2: a wait of one work item on another's merge is a labelled arrow, read from *Overlap with the release* | `apps/desktop/src/renderer/view/board-waits.ts#laneWaits`, `apps/desktop/src/renderer/board-arrows.ts`, `apps/desktop/src/daemon/path-plan.ts#overlapOrders`, and the shots of the view `board` | holds. The labels stand at the arrow's two ends, under the lanes' titles |
| *Done when* 3: the release's own steps as the last lane | merged with #2266; `frame/questions.md` Q2 | holds for a release Owlery opened. For another the owner's answer is owed, and the body reads `Part of #1004` |
| *Done when* 4: a card opens the record it stands for | `apps/desktop/src/renderer/board-record.ts`, `apps/desktop/src/renderer/view/board.ts#opensOf` | holds, now for an archived work item too |
| From #1252: each lane says what it waits for and what waits for it, from the `build-after:` blocks and the overlap table | `apps/desktop/src/renderer/view/board.ts#waitNodes`, `apps/desktop/src/renderer/view/board-waits.ts#waitedFor` | holds, by the issue's number where no one lane stands for the work |
| From #1252: stopped work, or work whose pull request was closed, is marked with the count that waits for it, directly or through others | `apps/desktop/src/renderer/view/board-waits.ts#stoppedSays`, `#waitersOf` | holds |
| From #1252: a ring is named at the commit that closes it | merged with #2269; `apps/desktop/src/renderer/view/board.ts#waitNodes` | holds, and the lanes name it once |
| From #1252: the view is a view of the screenshot run | `apps/desktop/test/screenshots-board.ts` | holds, with an arrow of each kind |
| The release note | `changelog.md` | holds. The sentences on the waits hold over several work items of one issue, an archived or merged one, a closed issue, work of another milestone or branch and a ring, and the one on a heavy decision since `1b7467c16` |
| The documents, comments and messages the diff writes or rewrites | both editions of `docs/product`, `docs/design` and `docs/architecture`, and the comments and words of `apps/desktop/src` in the diff | holds, and the two editions say the same of each other |
| The commits since the verdict at `3b00b3a5e` | `git log 3b00b3a5e..1b7467c16` | one commit, in `changelog.md`, `gaps.md` and `trail/gate.md` alone |
| The broad gate | `trail/gate.md` | holds: the newest run is at `3b00b3a5e` against the base and passed, over the type check and the 654 test files for the change since the run at `8760727f7`. This work item's records alone follow it, and the run names no file that failed in one run of two |

## Notes

| Record | What HEAD or the issue gives |
|---|---|
| `trail/phases/phase-7.md` *What gives an arrow*, "One open work item on the same base" | It leads from that lane only where the issue is not closed on GitHub, or the daemon holds the build for it. `trail/rounds/round-35.md` finding 1 says so |
| `trail/rounds/round-36.md`, its confirmation of round 35's finding 5, "the five sentences of that finding are corrected in both editions" | The changelog's sentence on a heavy decision, which that finding names with `docs/design.md:519`, was corrected only at `1b7467c16` |

```aicd
target: c18183836a9b76b4b1c2b5f2d1c8d11047b27bc1 against ea8d1cbcf6f9f7e38a72376d4fefbfe0783b6d43
Verdict: cleared
```

```aicd
target: 026e6c7e28a23ed109330918ff37237893004b25 against eb33db3dab74e5126f7e81e9cbfb04d460a6f7a2
Verdict: withheld reason: six places say more than the code does. (1) `docs/architecture.md:474` and `docs/architecture.ko.md:474` say that a dotted line goes back from each problem that came of an earlier review; `path-section.ts#returnLines` draws one line for a pair of nodes and none inside a node. (2) `docs/architecture.md:476` and `docs/architecture.ko.md:476` say that no word becomes a link in the source either, and that each sign is written as the entity that stands for it; GitHub links a commit's id in a commit's message, and a tilde and a hyphen are written as entities that only look like them. (3) `docs/architecture.md:395` and `docs/architecture.ko.md:395` say that the group of a merged part stands after the last older review and its fixes; `path-short.ts#olderThanPart` leaves fixes made after a newer review behind the group, and puts a group with no review after the review its fixes answer. (4) the comment at `apps/desktop/src/daemon/path-section.ts:39` says that the drawing shows at most 80 characters of a question and 40 of an answer; `nodeText` cuts neither where a question names a group. (5) `changelog.md:6` says that the oldest steps become one group, "Earlier steps"; `path-short.ts#shortNodes` makes two, one on each side of a merged part. (6) `changelog.md:9` says that a dotted line goes back where a problem came from an earlier review; none does inside a group
```

```aicd
target: 4fe0d0480e519fff39b92eecca1d20d86c705503 against 410bfa07367489372e872ddfb63e94a356dd20e8
confirms: round-18#1
Verdict: cleared
```

```aicd
target: c518662c33f9e8cafa27b652fb9afb1beecdead8 against d5782b5cf21be4ec361bc1a4308191fd0edba09a
Verdict: withheld reason: no broad run at HEAD, since the run over `c518662c3` was under way when this was written and the newest run of `trail/gate.md` names `7c5e305d6`, which HEAD does not descend from; and seven places say what the code does not do. (1) `docs/design.md:514` and `docs/design.ko.md:514` say that a lapsed inspection has a mark of its own on the path; `path-strip.ts:192` draws `iconOf("lapsed")`, for which no style holds a shape, so the place before "Inspection lapsed" is empty. (2) `docs/design.md:514`, `docs/design.ko.md:514` and `changelog.md:6` say that "Stopped" names the stage the work stopped at; `path-live.ts#heldBy` says "by you" or "at the usage limit" for two stops, and nothing where no stage failed, as after an inspection that did not clear the work. (3) The same three places say that a wait gives the issue's number where Owlery holds no work item for it or more than one; `path-live.ts#workOf` looks in the lists alone, so it gives the number for one that Owlery holds archived too, and both editions of `docs/design` leave out the two waits for the rest of a request. (4) `docs/design.ko.md:514` gives the nodes an order in which the release a merge waits for stands before "Usage limit"; `path-live.ts#pathLive` puts it after "Checks". (5) `changelog.md:7` says that the path says a count Owlery read of the newest commit; `path-live.ts#onGitHub` says none for a closed pull request. (6) `apps/desktop/measurements/daemon-stay.md:63` gives the calls for the count at a failed check as 12 an hour more; where GitHub's head is a commit Owlery did not send, the watch reads every 30 seconds and it is 120. (7) The comment at `apps/desktop/src/shared/path-live.ts:53` says that a node cuts a question, a title and another sentence; it cuts the first two alone
```

```aicd
target: 3caf446b78b88d759d69627df99de7e13bc2d7d6 against d5782b5cf21be4ec361bc1a4308191fd0edba09a
confirms: round-24#1
Verdict: cleared
```

```aicd
target: 66eb44fced01d34879a393deb911aa976601ddc3 against 921685c462d47dcffbf81b57bafdca3f8a6b388a
Verdict: withheld reason: no broad run at HEAD, since the run over `66eb44fce` was under way when this was written and the newest run of `trail/gate.md` names `3c87f70b3`, which HEAD does not descend from; and two places say what the code does not do. (1) `docs/architecture.ko.md:940` says that once the board leaves the front the window holds the milestone picked and its issues alone ("고른 마일스톤과 그 이슈만 들고 있습니다"); `apps/desktop/src/renderer/board.ts:50` keeps the list of open milestones of each repository too, which `leaveBoard` does not let go and the menu shows at the next opening before any answer. `docs/architecture.md:940` says "keeps" with no "only" and is true. (2) `docs/design.md:504` and `docs/design.ko.md:504` give "No work item yet" as what stands in the line of an issue; `apps/desktop/src/renderer/view/board.ts:263` says "Closed on GitHub, with no work item in Owlery" in the line of a closed one, as the six shots of the board show. `changelog.md:13` gives the same words for "an issue nobody started on", which is true of an open one alone
```

```aicd
target: 03a81cf2fb8182495e5b19ad9caa06337908dc24 against 921685c462d47dcffbf81b57bafdca3f8a6b388a
Verdict: cleared
```

```aicd
target: f283d8a92e1a18176e0662a5fee920dd3ea62e8d against 9a1bbfa6ac3696b7923d0a5a8d3d64a7b186b724
Verdict: withheld reason: no broad run at HEAD, since the run over `f283d8a92` was still to end when this was written and the newest run of `trail/gate.md` names `266caeba8`, which HEAD does not descend from; and the words on a ring say in four places what the code does not do. (1) `apps/desktop/src/shared/path-live.ts:169` has the path say "which waits for this through other work" on a ring of two issues where another work item of the same issue stands on it, though the work named is built after this issue itself; the words belong to a ring of three issues or more, as `trail/phases/phase-8.md:33` claims, and no case holds two work items of the own issue. (2) `docs/architecture.md:738` and `docs/architecture.ko.md:738` say that a ring which gains or loses a work item is told as another; `apps/desktop/src/shared/rings.ts#ringKey` knows a ring by its issues, so an archive and a restore of one of two work items of an issue on it told nothing in a running daemon. (3) `changelog.md:14` says "None are named where one of them can still start"; where the issue of one was finished outside Owlery and its work item here did not merge, both are named though the build of the other starts once its chain comes to it and GitHub is read, which the same rule of `docs/architecture.md` and the first limit of phase 8 in `gaps.md` say. (4) `apps/desktop/src/daemon/daemon-rings.ts:10` and `apps/desktop/src/daemon/prerequisite-rings.ts:4` say that the sentence of a chain that waits and the lists say one thing of a ring; where GitHub's answer on an issue further along ended the ring for the hold alone, the lists still name it and the sentence does not, as both editions of the rule say. No build starts or waits wrongly by any of these. Each repair is a case or words: a case with two work items of one issue for (1), and the exception or the set of issues named in the sentences of (2) to (4)
```

```aicd
target: 696bf2259343546270519110a150bada5aa503fc against 9a1bbfa6ac3696b7923d0a5a8d3d64a7b186b724
Verdict: withheld reason: no broad run at HEAD, since the run over `696bf2259` was under way when this was written and the newest run of `trail/gate.md` names `f283d8a92`, which `1183455af` follows with changes of `apps/desktop/src`; and one sentence says what the code does not do. `docs/architecture.md:738` says "Where git could not read a branch, its work item keeps each wait the rings gave its issue. So where two work items of one issue stood on different rings, a ring can change until the branches are read", `docs/architecture.ko.md:738` says the same, and the header of `apps/desktop/src/daemon/daemon-rings.ts` from line 15 says that no such read ends a ring but in that one case. `RingsSubject.waitedBefore` keeps waits only for a work item that stood on a ring itself, so where one work item of an issue stands on a ring and another on none, a read of the second's branch that failed ends the ring, and it is told once more though no plan changed. What holds in every state tried: a work item that stood on a ring keeps each wait the rings gave its issue, and where the work items of one issue did not all stand on one ring, a ring can change or end until the branches are read. The repair is words, in these three places; the four places of the verdict at `f283d8a92` are mended
```

```aicd
target: 09590610d672442074d9f2bba7bb316ffddf0218 against 9a1bbfa6ac3696b7923d0a5a8d3d64a7b186b724
Verdict: cleared
```

```aicd
target: 3b00b3a5e5d70598455ea9aae7fad48424de3485 against c63a0ff6c5c821df3bc144af40ec61111948182b
Verdict: withheld reason: no broad run at HEAD, since the run over `3b00b3a5e` was under way when this was written and the newest run of `trail/gate.md` names `8760727f7`, which `3b00b3a5e` follows with changes of `apps/desktop` and `docs`; and one sentence of the release note says more than the code does. `changelog.md:12` says "A heavy decision you have not read is still there when you come back. If it stood whole in sight in a work item's view and you leave the view and return, it is in sight again". `apps/desktop/src/renderer/decisions-in-sight.ts#keepPlace` and `#viewOpened` keep the first unread heavy decision alone, so of two that stood whole in sight the second can stand below the column where the path came in above, as round 35 saw in the built app. `docs/design.md:519` and `gaps.md` say that it is the first alone. Round 35's finding 5 asked for it in its fourth place, and its close says that the five sentences are reworded, which `20d3c86a1` did not do for this one. The repair is words in `changelog.md` alone: "The first heavy decision you have not read is still there when you come back." Code and `docs/` stand as they are
```

```aicd
target: 1b7467c1608eb2f16d6f23c02542d675f55ff2c0 against c63a0ff6c5c821df3bc144af40ec61111948182b
Verdict: cleared
```
