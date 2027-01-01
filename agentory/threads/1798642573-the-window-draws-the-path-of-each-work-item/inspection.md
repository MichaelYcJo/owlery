# Inspection: 1798642573-the-window-draws-the-path-of-each-work-item

`<clone>` is the inspector's clone at `696bf2259`, where each run below was taken again after the fixes of the verdict at `f283d8a92`, and the breaks of `daemon-rings.ts` once more at `8760727f7`, whose one change of `apps` since is that file's header, and `<runner>` is `node scripts/test-in-electron.mjs --bail 1 <test files>`, run in `<clone>/apps/desktop` with the test files the row names. Each `agentic mutate` ran from the top of `<clone>` with `--cwd apps/desktop`. A `<probe>` is a case the inspector wrote in `<clone>` and removed, and its row says what it gave. The last three verdict blocks below are this part's, and those before them are of earlier parts.

## Claims re-run

| Claim | Source | Command | Result |
|---|---|---|---|
| A work item whose plan is not known keeps each wait the rings of its repository and base gave it, and a build the routing gives to the session, a started build and a merge end a ring | `trail/rounds/round-31.md` findings 1 to 3 | `agentic mutate apps/desktop/src/daemon/daemon-rings.ts --tests "<runner>"`, `test/prerequisite-rings.test.ts`, seven breaks: the own ring alone, the repository, the base, the session's route, the chain as `null`, the merged state as `false`, no call of `moved` | holds: 7 mutants, 7 red |
| A ring closes at once where the work waits for the issue straight, and else follows the lowest issue at each step; it stands only where every open work item of an issue waits, and a merged one breaks it | `trail/rounds/round-33.md`, `trail/phases/phase-8.md` *Seen red* | `agentic mutate apps/desktop/src/daemon/prerequisite-rings.ts --tests "<runner>"`, `test/prerequisite-rings.test.ts`, four breaks | holds: 4 mutants, 4 red. Over 30,000 random states a `<probe>` found no path that says "through other work" of work that waits straight, and no work item on a ring that no notification names |
| The hold breaks a ring at an issue GitHub holds as done, and asks GitHub of its ring's issues | `trail/rounds/round-32.md` *Probes* | `agentic mutate apps/desktop/src/daemon/prerequisite-hold.ts --tests "<runner>"`, `test/prerequisite-hold.test.ts`, two breaks | holds: 2 mutants, 2 red |
| The hold is read again once a ring came or went, and two plans name no ring while the routing of one gives the build to the session | `trail/rounds/round-32.md` *Probes*, `trail/rounds/round-31.md` finding 2 | `agentic mutate` with `<runner> -t 1004`, `test/daemon-prerequisites.test.ts`: `moved` of `apps/desktop/src/daemon/daemon-wiring-chain.ts` wired to nothing, and the session's route taken out of `daemon-rings.ts` | holds: red each, the first at the sentence of the chain that waits, the second at the ring `[7, 8]` |
| The lists carry the ring, and the store keeps what was told | `trail/phases/phase-8.md` *Seen red* | `agentic mutate` with `<runner>`, `test/daemon-rings.test.ts`: the field taken out of `apps/desktop/src/daemon/daemon-clients.ts`, and `toldRing` out of `apps/desktop/src/daemon/daemon-wiring-clients.ts` | holds: red each, in S31 and in S32 |
| A ring is told once and known by its issues, and the notification and the path name its own members | `trail/phases/phase-8.md` *Seen red*, `trail/rounds/round-33.md` | `agentic mutate apps/desktop/src/shared/rings.ts`, `test/prerequisite-rings.test.ts`, three breaks, and `apps/desktop/src/shared/path-live.ts`, `test/path-live.test.ts`, three breaks, the line of `f283d8a92` put back among them | holds: 6 mutants, 6 red |
| The daemon begins no board's read that still waits once it closes, as the changed case reads it | `trail/rounds/round-32.md` *Confirmations* | `agentic mutate apps/desktop/src/daemon/daemon-board.ts --tests "<runner> -t S34"`, `test/daemon-work-path.test.ts`, the check of the socket taken out | holds: red, the reads `[0, 1, 2]` in place of `[0, 1]` |
| A work item on two rings is named on one and its second ring told too | `trail/rounds/round-31.md` *Confirmations* | `<probe>` over `ringsOf`, `pathLive` and `ringNotifications`, with a work item built after two that are each built after it, and with two work items of one issue on two rings | holds: each ring told once, and each path names a work item it waits for that waits for it |
| The path says "through other work" on a ring of three issues or more alone (the first place of the verdict at `f283d8a92`) | `apps/desktop/src/shared/path-live.ts:170`, `docs/design.md:517` | `<probe>` over `pathLive`, and one over a running daemon that commits three plans with git, two of them of one issue | holds: each of the two says "“Keep the sort”, which waits for this" |
| A ring that gains or loses an issue is told as another, and a further work item of an issue on it makes none (the second place) | `docs/architecture.md:738`, `docs/architecture.ko.md:738` | the same `<probe>` over a running daemon, which then archived one of the two work items of #72 and restored it | holds: nothing was told at either change, as both editions now say |
| An issue finished outside Owlery can still count for a ring until GitHub is asked (the third place) | `changelog.md:14`, `docs/architecture.md:738`, `gaps.md` | `<probe>`: `RingsSubject` with two plans that name each other, then `prerequisiteHold` of the first with the other's issue done on GitHub | holds: the lists name both, and the hold of the first lets its build start, as the release note now says |
| The sentence of a chain that waits leaves out a ring GitHub's answer ended, which the lists can still name (the fourth place) | `apps/desktop/src/daemon/daemon-rings.ts:10`, `apps/desktop/src/daemon/prerequisite-rings.ts:4` | read against `prerequisite-hold.ts#prerequisiteHold` and `daemon-rings.ts#stillWaited` | holds: both headers say it |
| A work item that stood on a ring and whose plan git did not read keeps each wait the rings gave its issue, and where the work items of one issue did not all stand on one ring, a ring can change or end until the branches are read (the one sentence of the verdict at `696bf2259`) | `docs/architecture.md:738`, `docs/architecture.ko.md:738`, `apps/desktop/src/daemon/daemon-rings.ts:15`, `gaps.md` | read at `8760727f7` in each place, against the `<probe>` over `RingsSubject` with 60,000 random states, some plans not read | holds: a ring changed in none of 7,744 states where the work items of each issue stood on one ring, in 1,774 of 2,822 where two stood on different rings, and in each of 104 where one stood on a ring and another on none. The editions say the same |
| Nothing is removed | `frame/design.md` *Removes* | read against the diff: `ringOf` moved to `prerequisite-rings.ts`, and the plans the hold read of other work items now come from `daemon-rings.ts` | holds |

## The change against the issue

| Item of the issue | Read against | Result |
|---|---|---|
| #1252 in #1004: a ring of work items that name each other is named as one at the commit of the frame that closes the ring, not first at a build's step | `apps/desktop/src/daemon/daemon-rings.ts`, `apps/desktop/src/daemon/prerequisite-rings.ts`, `apps/desktop/src/shared/rings.ts`, `apps/desktop/src/shared/path-live.ts`, and S31 and S32 in `apps/desktop/test/daemon-rings.test.ts` | holds, for a plan the chain committed and for one committed by hand, with no build step |
| The hold of a build starts and holds what it did before | `apps/desktop/src/daemon/prerequisite-hold.ts#prerequisiteHold`: `holding` and the commits are judged from `held` and `done` as at the base, and the rings reach the sentence, the mark of the person's and what GitHub is asked alone | holds: no ring decides whether a build starts |
| #1004 *Done when* 1 and 3, and the view of the screenshot run | merged with #2266, and this diff changes no file of the board | holds |
| #1004 *Done when* 2 and the rest of 4, and the first two items from #1252, on arrows and on the count that waits | `frame/plan.md` *Phases*, row 7 | another part's. This part's body reads `Part of #1004`, and no text of the diff promises them |
| The merge of the base at `f283d8a92` | `git show --remerge-diff f283d8a92` | holds: no path was resolved by hand |
| The release note | `changelog.md:14` | holds, each sentence, in what it says of a work item your own session builds, an archived one, an issue finished outside Owlery and several work items of one issue |
| The documents, comments and messages the diff writes or rewrites | both editions of `docs/architecture`, `docs/design` and `docs/product`, and the comments and words of `apps/desktop/src` in the diff | holds, in the places of the two earlier verdicts on this part too. The two editions say the same of each other |
| The commits since the verdict at `f283d8a92` | `git log f283d8a92..09590610d`, `git show --remerge-diff a707fa047` and the same of `8760727f7` | holds: rounds 33 and 34 read those that touch code or documents, records alone follow them, and neither merge resolved a path by hand |
| The broad gate | `trail/gate.md` | holds: the newest run is at `8760727f7` against the base and passed, over the 394 test files that read the change since the run at `696bf2259`, which passed as the run at `f283d8a92` did over every test file. This work item's records alone follow `8760727f7`, and the record names no file that failed in one run of two |

## Notes

| Record | What HEAD or the issue gives |
|---|---|
| `trail/phases/phase-8.md:15`, "keeps the wait the ring gave it", and `:80`, on a build a pane's session runs by hand | `RingsSubject.waitedBefore` keeps each wait of every ring, and the second holds only where the routing does not give the session the build. Rounds 31 and 32 say both |
| `trail/phases/phase-8.md:23`, "so is one that another work item joined or left" | A ring is told apart by its issues, so a second work item of an issue already on it makes no other ring |
| `trail/phases/phase-8.md:22`, "a work item whose branch is not read yet does not end it" | It holds where the work items of one issue all stood on one ring, as round 34, `gaps.md` and both editions say |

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
