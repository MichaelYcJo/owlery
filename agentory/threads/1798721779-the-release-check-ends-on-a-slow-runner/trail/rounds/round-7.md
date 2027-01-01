# Review round 7: 1798721779-the-release-check-ends-on-a-slow-runner

```aicd
target: d9f4420b8 against origin/release/next
```

The round reads phase 3, the one phase of this branch, against its base 921685c46. Phases 1 and 2 are in the base. Rounds 1 to 6 read them.

## Findings

### 1. The changelog says that each of the 21 files was read before and after, and two were not

```aicd
severity: should
kind: acted-on record
location: `agentory/threads/1798721779-the-release-check-ends-on-a-slow-runner/changelog.md:6`
evidence: executed `git grep -n -E "as it was and as it is now|have no reading of before and after" -- agentory/threads/1798721779-the-release-check-ends-on-a-slow-runner docs`
```

Why it matters: the sentence "Each file ran as it was and as it is now side by side, on one Mac, most of them once" follows both the seven files changed first and the 14 after them. `gaps.md` *Not done* says that `chain-stage-questions` and `chain-handover` have no reading of before and after under one load. The entry goes into the release's notes, so its reader takes the two for measured. The sentence of the base spoke of the five measured files. The command prints one more statement with these words, in `docs/testing.md`, on the five files of phase 2. It is true and stays.

```
changelog.md:6, in place of the sentence that opens "Each file ran"
Each file with a stated saving ran as it was and as it is now side by side, on one Mac, most of them once.
```

```aicd
verdict: fixed 490dfe785
answer: The sentence reads as the round wrote it. The nit on `phase-3.md` is mended in the same commit, with the holder the round found.
```

## Confirmations

```aicd
confirms: round-6#1
```
What holds: the case "starts the work item that rested on the hold" waits at `apps/desktop/test/chain-handover.test.ts:336` until the second chain lists its build, and asserts on the chain that wait gave. The fix added a wait and replaced no mechanism. Round 6's delay was run again at this target: with 12 s before the second work item's build is listed, the case passed.

```aicd
confirms: round-6#2
```
What holds: `routing.md:26` says that phases 1 and 2 merged, that this part holds phase 3 and that phase 4 has a branch of its own. `frame/plan.md` *Overlap with the release* and the row of *Judgments of the run* on how the work merges say the same order.

What matched: whether the change does what the issue asks, answered for the time the files take in all and for what each case still holds. Two files that now build a world of their own were each read once in a run of its own, at the base and at the target, while other work used the machine: `chain-pull-request-merge` took 54.1 s and takes 49.3 s, and `daemon-prerequisites` took 129.7 s and takes 104.2 s, the worlds counted in. So both keep their world under the condition of `docs/testing.md` *One world per file*, which asks for the file's runs alone. What a shard on GitHub's runner takes is phase 4's.

What matched: whether what worked before still works. The diff holds test files and the work item's records, and no file of the product.

What matched: whether the tests protect the change, in the cases that lost an assertion and the cases that start from a shared world. The round broke six facts that left a case, at places the phase's record does not name, and another case failed under each: the pull request stage after a route the person changed, after a ruling, after a failed gate and at a moved head whose inspection still holds, the round that stage names, and the answer "Whole Owl Chain". For the moved head the holder is not the one the record names: see *Nits*. Every case on a shared world fails under a break of its own fact, as the next paragraph says.

Row 6 of `gaps.md` closes with this text: recorded in `trail/rounds/round-7.md`: each of the 22 cases failed under a break of its own fact, with the world's build passing. The breaks are A to K and P1 to P11 of *Probes*. Three cases needed a second guard broken, or another place, since the daemon holds the same fact twice: "merges nothing from the person's change away" passes with the person's choice alone ignored, "sends no merge from a read of the watch" with the second look at the head alone gone, and "keeps a daemon with no client", "the last read at the limit", with the read left out of `stay.ts` alone. No break of one case had to stand for another.

Each later world holds a state that a chain of the product writes. `chainedWork` starts the daemon's own chain and waits until it rests or stops with the sentence given, and `handedWork` waits until both chains rest and neither runs. Each closes the daemon before the copy. The cases on them passed in a shuffled order, and each of them that was run with `-t` under a break reached its own facts with the other cases skipped. `handed` starts a second daemon on the copy, so its cases read the hold after a start. The hold in the daemon that made the hand-over stays with "builds the second of two work items handed over from a remote's base" and "rests each of two work items".

The pull request stage after a gate run twice is held by `apps/desktop/test/chain-memo.test.ts:112`, and after a ruling by `apps/desktop/test/daemon-merge-pass.test.ts:160`. Both failed when the stage was kept from running in that state. `pullRequestOwed` reads neither, so the fact owes no case of its own. The state nearest to being lost is a head that moved while its inspection still holds. `apps/desktop/test/chain-left-steps.test.ts:70` holds it, with the stage `pull-request` alone after the mark's commit, one inspector and the push.

The waits of the lightened cases end on `rested`, `stopped` or the end of the daemon that the case closes. Owlery sets `rested` after the last stage's record is committed, so none ends while the chain still commits. No fixed wait was added. The cases of `chain-stage-recorded` and `chain-stage-cut` whose list of later sessions is now empty read it after the chain rests, so a second session would show.

The seconds: the phase's record says that ten files have one pair and that a few seconds of difference say little. `docs/testing.md` was not changed by this phase, and its figures are the five files of phase 2. The changelog says "most of them once". Finding 1 is the one sentence that claims more than was read.

The lines `node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` printed, all seven `paired titles`:

- `chain-route-left.test.ts:107` and `chain-judgment-cut.test.ts:210`, each with `chain-stage-cut.test.ts:64`: they stand. The same end of the daemon meets another writer's commit in each: the judgment of a route, a settlement, and a stage's own record.
- `chain-command-gate-leftovers.test.ts:119` with `chain-gate-leftovers.test.ts:140`, `chain-command-stages.test.ts:535` with `chain-gate.test.ts:596`, and `chain-command-stages.test.ts:510` with `chain-gate.test.ts:568`: they stand. The first of each pair runs the gate through the chain command, in a process with no daemon, and the second through the daemon.
- `chain-branch-name.test.ts:243` with `:262`: both stand. One holds the branch's new name for a session, the other a change of the route, and `word-commit.ts` and `daemon-route.ts` each decide their own.
- `chain-gate-leftovers.test.ts:312` with `:344`: both stand. One ends what this run left, after its command, and the other what earlier runs left, before a second run, which then does not start.

One subject: `apps/desktop/test/chain-gate.test.ts` every case holds the broad gate's stage in a daemon's chain: when it runs, what it runs and what it records.

One subject: `apps/desktop/test/daemon-prerequisites.test.ts` every case holds the rest of a build that waits for the work it is built after, and what ends that rest.

Cases that drive another program:

- `apps/desktop/test/chain-gate.test.ts` "ends the command at a client's stopGate": the stop stands on the command having named its processes, shown reached by the reads awaited at lines 233 and 235; the read of those processes stands on their end, shown reached by the wait at line 243
- `apps/desktop/test/chain-gate.test.ts` "runs one broad gate at a time", "runs a broad gate that failed while the machine was over its load" and "ends the ask of a gate that waits": each release and each read of a waiting gate stands on git being held, on the first run's failure or on the gate's place in the line, shown reached by the `until` at lines 285, 288, 312, 316 and 390 and the turn awaited at line 323
- `apps/desktop/test/chain-gate.test.ts` "starts no command where the head moved": the commit stands on the chain waiting at its read after the round, shown reached by the `until` at line 533
- `apps/desktop/test/chain-gate.test.ts` "ends a running command where the daemon closes": the close stands on the command running, shown reached by the reads awaited at lines 667 and 668
- `apps/desktop/test/chain-gate.test.ts` "runs `lint` and then the broad gate" and "stops the chain with a sentence that names `lint`": the reads of a waiting check stand on its wait, shown reached by the `until` at lines 775, 829 and 834
- `apps/desktop/test/chain-gate-failures.test.ts` "is handed to a crafter's pass" and "owes the pass again from the records": the read of the sentence stands on the pass working, and the press on the next daemon having read the inspection, shown reached by the `until` at lines 101 and 215
- `apps/desktop/test/chain-gate-leftovers.test.ts` "are ended where they are shown to come from the run", "are named, where earlier runs left them", "of earlier runs are ended", "are named in the daemon's log" and "start no run again": each act stands on the command, the signing program or the read of the processes being where the case holds it, shown reached by the `until` at lines 96, 174, 179, 186, 188, 352, 369, 422, 436 and 450
- `apps/desktop/test/chain-route-change.test.ts` "commits nothing during the round" and "commits nothing in a turn past": the release stands on the round being held and on the change being owed, shown reached by the `until` at lines 77, 80, 101 and 104
- `apps/desktop/test/chain-no-request.test.ts` "takes one from a daemon in a process of its own", "takes one while changes of its repository" and "goes on once both kinds of question": the store is written once the daemon closed, shown reached by the closes awaited at lines 203, 231 and 251; the second answer stands on the refused start, shown reached by the `until` at line 263
- `apps/desktop/test/chain-inspection.test.ts` "reads a chain an earlier build stored": the store is written once the daemon closed, shown reached by the close awaited at line 284
- `apps/desktop/test/chain-handover-cut.test.ts`, the cases that end the daemon during a build, a frame, a fix pass or a fold: the end stands on that stage working, shown reached by the `until` at lines 305, 507, 551, 593 and 628 and by `buildWorks`, called at line 432; the answers stand on the second being parked and on the first's sentence, shown reached by the waits at lines 665, 667, 680, 681, 691 and 692
- `apps/desktop/test/chain-stage-cut.test.ts` "ended with SIGKILL" and "the next one's start on another branch": the kill and the close stand on the signing program holding the commit, shown reached by `killedAt`, called at line 69, and the `until` at line 91; the switches of the branch stand on that program's end and on the chain's sentence, shown reached by the waits at lines 93 and 115
- `apps/desktop/test/chain-stage-recorded.test.ts` "is committed after the kept commit" and "stops the chain where git refuses it after the kept commit stood": the start stands on the name's commit having been tried, shown reached by the `until` at line 127
- `apps/desktop/test/chain-branch-name.test.ts` "goes with a change of the route", "waits for a session that began to work", "holds a change of the route for a session" and "is committed by the chain of the next daemon": each act stands on the refused try, on git being held, on the chain saying that it waits, or on the signing program holding the commit, shown reached by the `until` at lines 234, 251, 254, 273, 276 and 294
- `apps/desktop/test/chain-planted-gitlinks.test.ts` "goes on by itself after a person's press": the release stands on the chain resting on its request, shown reached by the `until` at line 206
- `apps/desktop/test/chain-pull-request-merge.test.ts`, its worlds: the daemon's close stands on the chain at rest or stopped with its sentence, shown reached by the wait for the chain inside `chainedWork`
- `apps/desktop/test/chain-pull-request-merge.test.ts`, its eleven cases on those worlds: each read of what `gh` was asked stands on a merge, on a stored hold or on two or three later reads of the watch, shown reached by the `until` at lines 111, 124, 153, 233, 281, 301, 304, 310, 312, 333, 344, 422 and 462; each change of the branch, the route or an answer of `gh` stands on the branch's read, the held commit, the held read or the inspector's session, shown reached by the `until` at lines 182, 227, 237, 244, 338, 402, 413, 459, 508, 511, 515 and 526
- `apps/desktop/test/daemon-prerequisites.test.ts`, the world `handedWork` and its eleven cases: the world's close and each case's first act stand on the second resting on the first with no chain running, shown reached by `waitsOnFirst`, awaited at lines 227 and 242; the later acts stand on the daemon's queue being empty, on the hold's read, on git being held or on the archive's answer, shown reached by the waits at lines 339, 353, 381, 542, 578, 641, 644 and 666
- `apps/desktop/test/daemon-prerequisites.test.ts` "writes the second's sentence again" and the two that open "stops a chain whose hold passed": the plan's commit stands on the first at its route's end and on the second resting, shown reached by the waits at lines 435, 436, 466, 467, 486 and 487
- none in `apps/desktop/test/chain-role-signing.test.ts`: its world is built by the daemon's chain, and its cases read after each chain's end

## Nits

| What differs | Location |
|---|---|
| For "the stage `pull-request` alone after a commit that the next one takes back", the cell names `chain-pull-request` "updates the open pull request of a branch cleared again at a later head". That case changes code, so a round, a gate and an inspection run before the stage, and it passes with the stage kept from a moved head whose inspection holds (break S). The holder is `chain-left-steps` "opens the pull request with the inspection cleared at its head and one inspector, …", which fails under that break | `agentory/threads/1798721779-the-release-check-ends-on-a-slow-runner/trail/phases/phase-3.md:55` |

## Not judged

| What | Location | Who answers |
|---|---|---|
| Whether every test file passes at this commit | `apps/desktop/test` | the broad run of the orchestrator, open as row 5 of `gaps.md` |
| What the lighter cases take off a shard on GitHub's runner, and whether the sum reaches the figure of Q1 | `.github/workflows/check.yml` | phase 4's run |

## Probes

Each break stood in a clone, active only where a variable of the environment named it, and the clone passed the typecheck with all of them in place. `<launcher>` is `node scripts/test-in-electron.mjs`, run from `apps/desktop`, with `-t` over the case named. The paths of the units stand under `apps/desktop/src/daemon`.

| Command | Result |
|---|---|
| `<launcher>` over `chain-pull-request-merge`, whole, with no break | 13 passed |
| The same with the merge always asked as a squash in `chain/pull-request.ts#mergeOwed` (A) | "merges, with no client connected" and "writes the inspection into the body" failed on the method |
| With no hold for a head that is not the one pushed, in `mergeOwed` (B) | "merges nothing of the pull request a pane's session opened" failed: a merge is asked |
| With the earlier reading kept in `pull-request-follow.ts` (C) | "writes the inspection into the body" failed, and the two cases above too |
| With GitHub's head taken for the branch's in `pull-request-follow.ts` (D) | "writes no body and merges nothing" failed: the body is written |
| With no hold for a base git cannot name, in `mergeOwed` (E) | "makes no merge where git cannot name the base" failed |
| With no hold for what the record owes, in `mergeOwed` (F) | "merges nothing the person delegated while the commit of a step" failed: a merge is asked |
| With the merge already asked forgotten in `pull-request-watch.ts#mergeTurn` (G) | "keeps on the pull request the hold" failed: a second merge is asked |
| With the merge taken for the person's choice always, in `pull-request-watch.ts#mergeChosen` (H) | "sends no merge while the person's change" failed; "merges nothing from the person's change away" passed, held by the wait for the route's commit too |
| H, and no wait in `daemon-pull-request.ts#mergeWaits` | "merges nothing from the person's change away" failed: a merge is asked |
| With no start of the chain after the route's commit, in `daemon-route.ts` (I) | "commits at once the person's change" failed: no inspection runs |
| With `mergeWaits` alone null (J), over "sends no merge while the person's change" | passed: the turn of the worktree holds the merge too. H covers the case |
| With no second look at the head in `merge-ask.ts#askMerge` (K) | "sends no merge from a read of the watch" passed: the turn holds the merge too |
| K, and no wait for the worktree's turn, and `mergeWaits` null | "sends no merge from a read of the watch" failed at line 521: a merge is asked |
| `<launcher>` over `daemon-prerequisites`, with the hello's answer read after the hold's read, in `daemon-clients.ts` (P1) | "answers a hello with no change under way" failed |
| With no wait given by `daemon-prerequisites.ts#waits` (P2) | the three cases "keeps a daemon with no client" failed: the daemon ends |
| With the limit's end given before the last read, in `stay.ts` (P3) | the three passed, since `daemon-clients.ts#idled` makes the read all the same |
| With the last read left out in `daemon-clients.ts#readsLast` | "the last read at the limit" and "a read after a last one GitHub did not answer" failed |
| With an unsettled wait not counted in `stay.ts` (P4) | "a read after a last one GitHub did not answer" failed |
| With no bound on the last read, in `daemon-clients.ts` (P5) | "ends at the limit a daemon" failed: no end within 30 s |
| With no sentence for a local base, in `prerequisite-hold.ts` (P6) | "says that a local base" failed |
| With the merge of the base outside the order of the commits, in `daemon-chain-run.ts` (P7) | "writes a person's word sent while" failed |
| With no search for the first's records at its branch, in `daemon-prerequisites.ts` (P8) | "builds the second once the first's pull request merged with a merge commit" failed |
| With the archive's stored record not read, in `daemon-record.ts` (P9) | "keeps the first's issue" failed |
| With no fallback to the issue read last, in `daemon-prerequisites.ts` (P10) | "keeps the first's issue" and "says, after a restart" failed |
| With an archived work item never looked for, in `pull-request-find.ts` (P11) | "starts the build that waits for an archived work item once the look finds" failed |
| `<launcher>` with break S: in `daemon-pull-request-stage.ts#runPullRequest`, no stage where the stored pull request is open and the chain's newest stage is `pull-request` | the first case of `chain-gate` failed in the base's file at line 165 and passed in the target's; `chain-pull-request`, 18 cases, and `daemon-new-inspection`, 16, passed |
| The same break over `chain-left-steps`, `daemon-pull-request-retry`, `chain-restart` and `daemon-open-taken-away` | "opens the pull request with the inspection cleared at its head" failed at line 66, where the stage has to run again, and "runs the pull request stage alone on a press" failed; the 34 cases of `chain-restart` and the 39 of `daemon-open-taken-away` passed |
| `<launcher>` with no stage where the routing says that the person changed it | `chain-pull-request-merge` "commits at once the person's change" failed |
| `<launcher>` with no stage where the chain holds a ruling | `daemon-merge-pass` "has the orchestrator rule on a question" failed; `chain-no-request` "rules first on a question", which lost the pull request's number, passed |
| `<launcher>` with no stage where the chain holds a failed gate | `chain-memo` "runs the crafter's pass a failed gate owes" failed |
| `<launcher>` with the stage always naming round 1 | `chain-start` "runs two rounds, one fix pass" failed |
| `<launcher>` with the answer "Whole Owl Chain" taken for the review alone, in `word-taken.ts` | `chain-start-stopped` "refuses a work item whose record holds an open question of its batch" failed; the 26 cases of `daemon-word-own-routing` passed |
| `<launcher>` with 12 s before the second work item's build is listed, over `chain-handover` "starts the work item that rested on the hold" | passed |
| `<launcher>` over `chain-pull-request-merge`, `daemon-prerequisites` and `chain-gate`, with `--sequence.shuffle.tests --sequence.seed=20270102` | 63 passed |
| `<launcher>` over each of the first two alone, in the base's file and in the target's | 54.1 s and 49.3 s; 129.7 s and 104.2 s |
| `node scripts/file-sizes-notice.mjs --grew origin/release/next` | the two files named under *Confirmations* |
