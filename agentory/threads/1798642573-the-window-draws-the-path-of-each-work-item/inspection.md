# Inspection: 1798642573-the-window-draws-the-path-of-each-work-item

`<clone>` is the inspector's clone, at `3c87f70b3` for the rows that name a file changed after `c518662c3` and at `c518662c3` for the others, and `<runner>` is `node scripts/test-in-electron.mjs --bail 1 <test files>`, run in `<clone>/apps/desktop` with the test files the row names. Each command of a row ran there too. A `<probe>` is a case the inspector wrote in `<clone>` and removed, and its row says what it gave.

## Claims re-run

| Claim | Source | Command | Result |
|---|---|---|---|
| A count is GitHub's own or none: a count of one is none, one goes where a check began since, the oldest head goes first, and another pull request's counts for nothing | `trail/phases/phase-4.md` *Seen red* | `agentic mutate src/daemon/workflow-attempts.ts --tests "<runner>"`, `test/workflow-attempts.test.ts`, four breaks | holds: 4 mutants, 4 red |
| The runs are asked for where a listed check failed and none runs, and of a merged pull request alone at the merge | `trail/rounds/round-21.md` finding 2 | `agentic mutate src/daemon/run-checks.ts --tests "<runner>"`, `test/run-checks.test.ts`, three breaks: the condition taken out, its test of a check that runs, the test of a merge | holds: 3 mutants, 3 red |
| The press of "Merge" asks for the count once more after its merge | `trail/phases/phase-4.md` *Seen red* | `agentic mutate src/daemon/daemon-merge-pull-request.ts --tests "<runner>"`, `test/daemon-merge-pull-request.test.ts -t H6`, `atMerge` taken out | holds: red, at the missing count of the merged head |
| What happens now: a merge ends the unread fixes and the chain's waits, a count is the newest commit's, and a wait names one work item on its base or the issue's number | `trail/phases/phase-5.md` *Seen red*, `frame/design.md` S19 and S21 | `agentic mutate src/shared/path-live.ts --tests "<runner>"`, `test/path-live.test.ts`, five breaks | holds: 5 mutants, 5 red |
| The crafter's place counts phases where one reads built, "of 3" stands beside phases numbered from 1 on, and a merge ends "not finished" | `trail/phases/phase-5.md` *Seen red* | `agentic mutate src/renderer/view/approval-line.ts --tests "<runner>"`, `test/view-approval-line.test.ts`, three breaks | holds: 3 mutants, 3 red |
| Fixes that a merged part held, and may have read, are not called unread | `trail/rounds/round-21.md` *Confirmations* | `agentic mutate src/daemon/work-path.ts --tests "<runner>"`, `test/work-path.test.ts`, three breaks of `mayHaveRead` | holds: 3 mutants, 3 red |
| What the person reads stays where it was as a list changes the end of the path | `trail/rounds/round-21.md` finding 1 | `agentic mutate src/renderer/path-strip.ts --tests '<runner>'`, `test/path-strip.test.ts -t "stays with what the person reads under it"`, `else holding(element, opening, change);` to `else change();` | holds: red, the part under the pointer 28 px from its place |
| A lapsed inspection has the mark of a wait on the path | `docs/design.md:514`, `docs/design.ko.md:514`, `27d65994a` | `agentic mutate src/renderer/path-strip.ts --tests '<runner>'`, `test/path-strip.test.ts -t "keeps its steps as they were until"`, `node.mark === "lapsed" ? "waiting" : node.mark` to `node.mark` | holds: red. The line of that node's mark is `none` under the break, and has a shape at HEAD |
| A pull request whose checks passed, or of which one failed and none runs, costs 12 requests an hour for its workflow runs, and 120 where GitHub's head is a commit Owlery did not send | `apps/desktop/measurements/daemon-stay.md:63`, `trail/rounds/round-24.md` finding 1 | `<probe>`: a daemon over an open pull request for 6 s, with 0.4 s as the watch's short wait and 600 s as its rest wait, for a passed and for a failed check, with GitHub's head the commit Owlery sent and with another | holds: 13 calls for the runs beside 2, for the passed check as for the failed one. The short wait is 30 s and the rest wait 5 minutes (`github.ts#PR_POLL_MS`, `#PR_REST_POLL_MS`) |
| "Stopped" stands with the stage that failed, "by you" or "at the usage limit", or alone; a wait gives the issue's number where the lists hold no one work item on its base; and a closed pull request stands alone | `docs/design.md:514`, `docs/design.ko.md:514`, `changelog.md:6`, `changelog.md:7` | `<probe>` over `pathLive`: four stops, a wait for a work item that is listed, that is archived and that is on another base, and a closed and a merged pull request with a stored count | holds: "while building phase 2", "at the usage limit", "by you" and nothing; the title, "#7" and "#7"; "Pull request closed" alone, and the count beside "Merged" |
| The release that holds a merge stands after the checks | `docs/design.ko.md:514`, which states the order | `<probe>` over `pathLive`: an open pull request whose checks passed and whose merge a release holds | holds: "Pull request open", "check ran 3 times", "Checks passed", "Waits for release 0.24.0" |
| The close of round 24's finding 1 covers what the finding asked | `trail/rounds/round-24.md` finding 1 | `git grep -n -e '12 an hour' -e '120 an hour' -e '120 where' -- docs apps/desktop`; `git show 9b9eaae63` | holds: the line gives both numbers once, for both states, in the finding's words, and the search prints no other statement of them. S19 of `frame/design.md` speaks of the lists |
| The close of round 24's finding 1 changes no behaviour that a case would hold, the first judged clause of a small change | `9b9eaae63` | read against its diff | holds: one line of one document of measurements, whose numbers the row on the cost measured |
| The close of round 24's finding 1 alters no format another program reads, the second judged clause | `9b9eaae63` | read against its diff | holds |
| Nothing is removed | `frame/design.md` *Removes* | read against the diff | holds |

## The change against the issue

| Item of the issue | Read against | Result |
|---|---|---|
| #1005 *Done when* 1: the phase a crafter is on, a round's number, the findings it left, each fix pass and each fold as a return | `apps/desktop/src/shared/path-live.ts#STAGE_SAYS`, `apps/desktop/src/renderer/view/approval-line.ts#ofPhases`; the steps merged with #2246 | holds |
| #1005 *Done when* 2: a wait on another's merge says what it waits for, and a fixed finding whose verification waits shows that state | `apps/desktop/src/shared/path-live.ts#waitsForWork` and `#unread`, `apps/desktop/src/daemon/work-path.ts#unverifiedOf` | holds |
| #1005 *Done when* 3: the pull request, its checks and the merge stand after the inspection, with each rerun of a check | `apps/desktop/src/shared/path-live.ts#onGitHub`, `apps/desktop/src/daemon/workflow-attempts.ts`, `apps/desktop/src/daemon/run-checks.ts` | holds, with the count of a run's reruns for GitHub's workflows. `frame/design.md` *Cases left out* defers the rest with its ground |
| #1005 *Done when* 4, and #1004 | the later phases of `frame/plan.md` | a later part's, and the body says `Part of #1005` |
| The merge of #2218 at `4f1a36cfa` | `git show --remerge-diff 4f1a36cfa`, `apps/desktop/src/daemon/merge-ask.ts#askMerge`, `apps/desktop/src/daemon/daemon-merge-pull-request.ts` | holds: both sides stand whole. `inTheWay` and `begins` run with nothing awaited before the start, and the count is asked for after the turn ended, under the note of the merge |
| The release note | `changelog.md`, the three bullets the diff adds, against `apps/desktop/src/shared/path-live.ts` and `apps/desktop/src/renderer/view/approval-line.ts` | holds, in the three sentences of the earlier verdict too |
| The documents and comments the diff writes or rewrites | both editions of `docs/architecture`, `docs/design` and `docs/product`, `apps/desktop/measurements/daemon-stay.md`, and the comments of `apps/desktop/src` in the diff | holds, in the places of the earlier verdict too |
| The broad gate | `trail/gate.md` | holds: the newest run is at `3c87f70b3` against the base and passed, over the 115 test files that read the change since the run at `c518662c3`, which passed over every test file. This work item's records alone follow `3c87f70b3`, and the record names no file that failed in one run of two |

## Notes

- `apps/desktop/measurements/daemon-stay.md:63` gives the calls at most: where the person pushed a head whose inspection is cleared and Owlery wrote the body anew for it, Owlery counts that head as sent and reads it every 5 minutes.
- `frame/plan.md` *Judgments of the run* and *Operational impact* name the failed check alone, whose call is the one this work adds. The call at a passed check stood at the base.
- The shots of Register and Desk were last drawn for `5afddeea4`. Since then the strip's and the approval line's own styles did not change, and no run drew those two themes again.
- `docs/product.md` and `docs/product.ko.md` say that an archived work item shows the pull request alone. A merged one shows how often a workflow ran again beside it, which is read here as part of the pull request.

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
