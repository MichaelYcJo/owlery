# Inspection: 1798642573-the-window-draws-the-path-of-each-work-item

`<clone>` is the inspector's clone, at `8bf14fefa` for the rows that name a round after 27 and at `66eb44fce` for the others, between which no file of `apps` or `scripts` changed, and `<runner>` is `node scripts/test-in-electron.mjs --bail 1 <test files>`, run in `<clone>/apps/desktop` with the test files the row names. Each command of a row ran there too. A `<probe>` is a case the inspector wrote in `<clone>` and removed, and its row says what it gave. The audit at `66eb44fce` read the work whole, as a first one does, and the one at `03a81cf2f` what came after it, where this work item's records alone follow `8bf14fefa`.

## Claims re-run

| Claim | Source | Command | Result |
|---|---|---|---|
| The lanes give an archived work item no state and no press, and a closed issue its own sentence; the count holds both states with the mark of a wait; the settle stands open again where something is left; and a hidden repository keeps the milestone picked | `trail/phases/phase-6.md` *Seen red*, `trail/rounds/round-25.md` findings 1, 7 and 10 | `agentic mutate src/renderer/view/board.ts --tests "<runner>"`, `test/view-board.test.ts`, seven breaks | holds: 7 mutants, 7 red |
| The daemon reads two paths at a time, and none for a window that has gone | `trail/phases/phase-6.md` *Seen red*, `frame/design.md` S34 | `agentic mutate src/daemon/daemon-board.ts --tests "<runner>"`, `test/daemon-board.test.ts`, two breaks | holds: 2 mutants, 2 red |
| The close says what is left to settle where it goes on without a settle: while the person's merge is all it waits for, while the pull request stands closed, and at the head it merged at | `trail/rounds/round-25.md` finding 1 | `agentic mutate src/daemon/daemon-release-close.ts --tests '<runner> -t "left to settle"'`, `test/daemon-release-close.test.ts`, three breaks | holds: 3 mutants, 3 red, each at the value it waits for |
| The board lets go of the milestone of a repository removed from another screen, says nowhere a refusal of a milestone turned away from, lets an arrow scroll where no control follows, and stays at its height | `trail/rounds/round-26.md` finding 1, `trail/rounds/round-25.md` findings 5, 6 and 9 | `agentic mutate src/renderer/board.ts --tests '<runner>'`, `test/board.test.ts`, four breaks | holds: 4 mutants, 4 red, each in the case of that fact but the third. Under that break the keyboard's own case failed first, at Enter |
| A lane shows a work item as the strip of its view does | `trail/rounds/round-26.md`, *The claim of `pr.md` on #1005* | `<probe>` over the built app: each node of the lane and of the strip by its mark, its words and its whole sentence, for a long work item and for one with an open pull request | holds: 9 nodes and 9, 3 nodes and 3, all equal |
| The window keeps the milestone picked and its issues once the board leaves the front, and the document denies nothing else it keeps | `docs/architecture.ko.md:940`, `docs/architecture.md:940`, `trail/rounds/round-28.md` *Confirmations* | read against `apps/desktop/src/renderer/board.ts#leaveBoard` and `:50`; a `<probe>` at `66eb44fce` had shown that the lists of milestones stay too | holds: both editions say "keeps" with no "only" |
| A press on a step that ended opens the view at it, one on what happens now the view alone, a wait that names a work item by its title that one's view, and the pull request, its checks and its merge GitHub | `docs/product.md:108`, `docs/design.md:504`, their Korean editions and `changelog.md:13`, `trail/rounds/round-29.md` finding 1 | `<probe>` over `boardLanes`: a chain that runs, that stopped, that waits for the usage limit, for a work item by its title and by a number, a lapsed inspection, a check that ran again and failed, a merge left to the person or held by a release, and a merged pull request | holds: each leads where the texts say. What holds the merge, the person's word or a release, leads to GitHub too |
| While the issues are read again "Reading…" stands in place of "Read again" | `docs/design.md:503`, `docs/design.ko.md:503` | `<probe>`: the answer to the second read kept back | holds |
| Nothing is removed | `frame/design.md` *Removes* | read against the diff | holds |

## The change against the issue

| Item of the issue | Read against | Result |
|---|---|---|
| #1005 *Done when* 1: the phase a crafter is on, a round's number, the findings it left, each fix pass and each fold as a return | `apps/desktop/src/shared/path-live.ts` and `path-words.ts`, `apps/desktop/src/renderer/view/approval-line.ts`, which merged with #2246 and #2263 and which this diff does not touch | holds |
| #1005 *Done when* 2: a wait on another's merge says what it waits for, and a fixed finding whose verification waits shows that state | `apps/desktop/src/shared/path-live.ts`, the same | holds |
| #1005 *Done when* 3: the pull request, its checks and the merge stand after the inspection, with each rerun of a check | `apps/desktop/src/shared/path-live.ts`, `apps/desktop/src/daemon/workflow-attempts.ts`, the same | holds, with the count of a run's reruns for GitHub's workflows |
| #1005 *Done when* 4: each lane of the board is this line | `apps/desktop/src/renderer/view/board.ts#laneOf`, which takes `view/path.ts#pathShown` beside `besideOf` as the strip does, and `apps/desktop/src/renderer/path-node.ts`, which draws a node for both | holds, so this part may close #1005. What a press does differs, and a group stays closed on the board |
| #1004 *Done when* 1: a lane for each work item of a milestone the person picks, redrawn when it changes | `apps/desktop/src/renderer/board.ts`, `apps/desktop/src/renderer/view/board.ts#workItemsOf`, `apps/desktop/src/daemon/daemon-board.ts` | holds |
| #1004 *Done when* 3: the release's own steps as the last lane | `apps/desktop/src/renderer/view/board.ts#releaseLane` | holds for a release Owlery opened. For another milestone the lane says that Owlery opened none, which is the default of Q2. The body says `Part of #1004`, so this part may merge on it, and the owner's answer is owed before #1004 closes |
| #1004 *Done when* 2 and the rest of 4, and the three items on waits from #1252 | `frame/plan.md` *Phases*, rows 7 and 8 | later parts'. No text of the product promises them now |
| #1252 in #1004: the view is a view of the screenshot run | `apps/desktop/test/screenshots-board.ts`, `screenshots/` | holds: the six shots show the lanes, the count, the marks of each theme and the last lane's sentence as `docs/design.md` has them |
| The merge of the base at `2e4500949` | `git show --remerge-diff 2e4500949`, and the paths it names against the base and against `path-node.ts` | holds |
| The release note | `changelog.md:13` | holds, in its words on an open issue and on each press too |
| The documents and comments the diff writes or rewrites | both editions of `docs/architecture`, `docs/design` and `docs/product`, `apps/desktop/measurements/board.md`, and the comments of `apps/desktop/src` in the diff | holds, in the two places of the earlier verdict and in each sentence rounds 28 and 29 had changed |
| The broad gate | `trail/gate.md` | holds: the newest run is at `8bf14fefa` against the base and passed, over the 9 test files that read the change since the run at `66eb44fce`, which passed over every test file. This work item's records alone follow `8bf14fefa`, and the record names no file that failed in one run of two |

## Notes

| Record | What HEAD or the issue gives |
|---|---|
| `user-flow.md:55`, "that there is no repository yet" | The board says "Add a repository first." where every repository is hidden in the sidebar too (`apps/desktop/src/renderer/view/board.ts#pickSays`), which the last limit of `gaps.md` gives to phase 7 |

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
