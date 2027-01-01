# Inspection: 1798642573-the-window-draws-the-path-of-each-work-item

`<clone>` is the inspector's clone at `f283d8a92`, and `<runner>` is `node scripts/test-in-electron.mjs --bail 1 <test files>`, run in `<clone>/apps/desktop` with the test files the row names. Each `agentic mutate` ran from the top of `<clone>` with `--cwd apps/desktop`. A `<probe>` is a case the inspector wrote in `<clone>` and removed, and its row says what it gave. Each verdict block below but the last is an earlier part's.

## Claims re-run

| Claim | Source | Command | Result |
|---|---|---|---|
| A work item whose plan is not known keeps each wait the rings of its repository and base gave it, and a build the routing gives to the session, a started build and a merge end a ring | `trail/rounds/round-31.md` findings 1 to 3 | `agentic mutate apps/desktop/src/daemon/daemon-rings.ts --tests "<runner>"`, `test/prerequisite-rings.test.ts`, seven breaks: the own ring alone, the repository, the base, the session's route, the chain as `null`, the merged state as `false`, no call of `moved` | holds: 7 mutants, 7 red |
| A ring follows the lowest issue at each step, stands only where every open work item of an issue waits, and a merged one breaks it | `trail/rounds/round-31.md` finding 1, `trail/phases/phase-8.md` *Seen red* | `agentic mutate apps/desktop/src/daemon/prerequisite-rings.ts --tests "<runner>"`, `test/prerequisite-rings.test.ts`, three breaks | holds: 3 mutants, 3 red |
| The hold breaks a ring at an issue GitHub holds as done, and asks GitHub of its ring's issues | `trail/rounds/round-32.md` *Probes* | `agentic mutate apps/desktop/src/daemon/prerequisite-hold.ts --tests "<runner>"`, `test/prerequisite-hold.test.ts`, two breaks | holds: 2 mutants, 2 red |
| The hold is read again once a ring came or went, and two plans name no ring while the routing of one gives the build to the session | `trail/rounds/round-32.md` *Probes*, `trail/rounds/round-31.md` finding 2 | `agentic mutate` with `<runner> -t 1004`, `test/daemon-prerequisites.test.ts`: `moved` of `apps/desktop/src/daemon/daemon-wiring-chain.ts` wired to nothing, and the session's route taken out of `daemon-rings.ts` | holds: red each, the first at the sentence of the chain that waits, the second at the ring `[7, 8]` |
| The lists carry the ring, and the store keeps what was told | `trail/phases/phase-8.md` *Seen red* | `agentic mutate` with `<runner>`, `test/daemon-rings.test.ts`: the field taken out of `apps/desktop/src/daemon/daemon-clients.ts`, and `toldRing` out of `apps/desktop/src/daemon/daemon-wiring-clients.ts` | holds: red each, in S31 and in S32 |
| A ring is told once, and the notification and the path name its own members | `trail/phases/phase-8.md` *Seen red* | `agentic mutate apps/desktop/src/shared/rings.ts`, `test/prerequisite-rings.test.ts`, two breaks, and `apps/desktop/src/shared/path-live.ts`, `test/path-live.test.ts`, two breaks | holds: 4 mutants, 4 red |
| The daemon begins no board's read that still waits once it closes, as the changed case reads it | `trail/rounds/round-32.md` *Confirmations* | `agentic mutate apps/desktop/src/daemon/daemon-board.ts --tests "<runner> -t S34"`, `test/daemon-work-path.test.ts`, the check of the socket taken out | holds: red, the reads `[0, 1, 2]` in place of `[0, 1]` |
| A work item on two rings is named on one and its second ring told too | `trail/rounds/round-31.md` *Confirmations* | `<probe>` over `ringsOf`, `pathLive` and `ringNotifications`, with a work item built after two that are each built after it, and with two work items of one issue on two rings | holds: each ring told once, and each path names a work item it waits for that waits for it |
| The path says "through other work" on a ring of three or more | `trail/phases/phase-8.md:33` | `<probe>` over `pathLive`, and one over a running daemon that commits three plans with git, two of them of one issue | does not hold: on the ring of two issues [71, 72] with two work items of #72, each of these two says "“Keep the sort”, which waits for this through other work", though the plan of "Keep the sort" names #72 itself. `apps/desktop/src/shared/path-live.ts:169` counts the other work item of the same issue as work between them |
| A ring that gains or loses a work item is told as another | `docs/architecture.md:738`, `docs/architecture.ko.md:738`, `trail/phases/phase-8.md:23` | the same `<probe>` over a running daemon, which then archived one of the two work items of #72 and restored it | does not hold: the notice named three work items, the ring then held two and then three again, and nothing was told at either change. `apps/desktop/src/shared/rings.ts#ringKey` knows a ring by its issues |
| No ring is named where one of its work items can still start | `changelog.md:14` | `<probe>`: `RingsSubject` with two plans that name each other, then `prerequisiteHold` of the first with the other's issue done on GitHub | does not hold: the lists name both, and the hold of the first lets its build start. `docs/architecture.md:738` and the first limit of phase 8 in `gaps.md` state this exception, and the release note denies it |
| The sentence of a chain that waits and the ring of the lists say one thing | `apps/desktop/src/daemon/daemon-rings.ts:10`, `apps/desktop/src/daemon/prerequisite-rings.ts:4` | `<probe>`: a ring of three whose third issue is done on GitHub, the first's chain at rest on its hold | does not hold: the lists name the ring on all three, and the sentence reads "The build waits for the work it is built after: #20 (w2) has not merged into `main`." with no ring |
| Nothing is removed | `frame/design.md` *Removes* | read against the diff: `ringOf` moved to `prerequisite-rings.ts`, and the plans the hold read of other work items now come from `daemon-rings.ts` | holds |

## The change against the issue

| Item of the issue | Read against | Result |
|---|---|---|
| #1252 in #1004: a ring of work items that name each other is named as one at the commit of the frame that closes the ring, not first at a build's step | `apps/desktop/src/daemon/daemon-rings.ts`, `apps/desktop/src/daemon/prerequisite-rings.ts`, `apps/desktop/src/shared/rings.ts`, `apps/desktop/src/shared/path-live.ts`, and S31 and S32 in `apps/desktop/test/daemon-rings.test.ts` | holds, for a plan the chain committed and for one committed by hand, with no build step |
| The hold of a build starts and holds what it did before | `apps/desktop/src/daemon/prerequisite-hold.ts#prerequisiteHold`: `holding` and the commits are judged from `held` and `done` as at the base, and the rings reach the sentence, the mark of the person's and what GitHub is asked alone | holds: no ring decides whether a build starts |
| #1004 *Done when* 1 and 3, and the view of the screenshot run | merged with #2266, and this diff changes no file of the board | holds |
| #1004 *Done when* 2 and the rest of 4, and the first two items from #1252, on arrows and on the count that waits | `frame/plan.md` *Phases*, row 7 | another part's. This part's body reads `Part of #1004`, and no text of the diff promises them |
| The merge of the base at `f283d8a92` | `git show --remerge-diff f283d8a92` | holds: no path was resolved by hand |
| The release note | `changelog.md:14` | does not hold in "None are named where one of them can still start", as above. Its other sentences hold |
| The documents, comments and messages the diff writes or rewrites | both editions of `docs/architecture`, `docs/design` and `docs/product`, and the comments and words of `apps/desktop/src` in the diff | does not hold in the places the last verdict names. The two editions say the same of each other |
| The broad gate | `trail/gate.md` | no run at `f283d8a92` stood when this was written: the newest names `266caeba8`, of another part, which HEAD does not descend from |

## Notes

| Record | What HEAD or the issue gives |
|---|---|
| `trail/phases/phase-8.md:15`, "keeps the wait the ring gave it", and `:80`, on a build a pane's session runs by hand | `RingsSubject.waitedBefore` keeps each wait of every ring, and the second holds only where the routing does not give the session the build. Rounds 31 and 32 say both |
| `trail/phases/phase-8.md:23`, "so is one that another work item joined or left" | A ring is told apart by its issues, so a second work item of an issue already on it makes no other ring |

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
