# Phase 3: 1797704552-the-daemon-merges-the-base-into-open-work-items

## What this phase found

**The frame holds as its correction row corrects it.** It was read against the tree at `31284c4e0`, phase 2's close with the correction row of `frame/plan.md` *Judgments of the run* that rewrites H2's first case. That row is the frame's statement, and the build keeps it: the bring-up's own start refuses a work item a pane's stage holds. The other row of *Judgments of the run* places #918 before this work and corrects no frame sentence. #918 had not merged into the base when this phase read `origin/release/v0.12.0`, so this phase builds on no part of it. H4 is built as stated, with the decisions and gaps below. Judged against `skills/implement/SKILL.md` *The frame is judged before it is built to*.

**A choice from the `left to the build` row 20 of `frame/plan.md` *Alternatives considered*: the turn reads how a run ended from the stored chain, and the start no longer gives the run's end.** Phase 2 left `ChainStartSubject.startBringUp` giving `{ ended }`, the promise of the run's end, which nothing read. This phase reads the holder's stored chain instead, at each later read of the base that asks for the turn. A chain stored `stopped` frees the turn there. That read also sees a stop of a later chain that a person started, which the promise of the bring-up's own run would not show. So `startBringUp` now returns once the chain is stored `running`, and `BringUpUses.start` gives nothing. Reader: the round.

**A gap of the frame, filled: where each event of H4 is read.** H4 lists the events that free the turn and does not say where the daemon reads each. The build reads them in two places.

- At another work item's read of the base, from the store (`daemon-bring-up.ts#BringUpSubject.ahead`): the holder is deleted or archived, its chain is stored `stopped`, its stored pull request is not `open`, or its stored route no longer chooses the merge (`pull-request-watch.ts#mergeChosen`).
- At the holder's own read of its merge (`daemon-pull-request.ts#mergeRead`, through `BringUpSubject.onRead`): the routing at the head no longer answers `Merge` `Owlery`, the person's choice or the base the person chose no longer gives Owlery the merge into the pull request's base, the inspection is not cleared at the head, a check failed, or the checks passed.

The judgment itself is `base-bring-up.ts#turnFreed`, from values alone. Judged against `frame/design.md` H4 and A12. Reader: the round.

**A decision: a read that finds the holder's checks passed frees the turn, and the bring-up takes it back where it starts the holder's chain again.** H4 frees the turn where "a read of the watch finds its checks `passed` and ends without its merge", and keeps it for "a holder that lacks the tip again". A first build marked whether the read held the merge on the tip, and kept the turn for that mark. The holder's read then asks the bring-up in the same turn of the base, and the bring-up takes the turn back where it starts the chain again (`BringUpSubject.onTip`). The free and the new take both happen inside that one turn of the base. Another work item's read of the base waits for that turn, so it cannot take the turn between them. The mark decided nothing, so `23329f1d7` removed it. The read's call for the reads made in the turn stands inside the turn for that reason, as its comment says. Judged against `frame/design.md` H4 and `skills/core/SKILL.md` *The rule a mechanism is kept against*. Reader: the round.

**Further gaps of the frame, filled.** Each was judged against `frame/design.md` H4 and A12. Reader: the round.

- A turn found freed stays free. Another read can find a freed turn and then start nothing, as where the start is refused. The holder can later stand again, as where it is taken out of the archive. The turn is still not its own again. So `ahead` frees the turn as it finds it freed, and does not only skip it.
- A work item for which nothing starts frees each turn it holds: git cannot merge the base, the test gave no answer, nothing is to be merged, the start was made at the same head and commit, or the start is refused (`BringUpSubject.leaves`). A12 says such a work item never takes the turn. A holder that meets such a case later frees it the same way.
- Checks that GitHub lists as `none` keep the turn, as `pending` does. H4 frees the turn on `failed` and on `passed` alone, and a pushed head lists no check until its workflows start. Owlery merges no pull request whose check `inspection` has not concluded `SUCCESS`. A holder whose head never lists a check would therefore keep the turn until another event of H4 frees it.
- A turn is freed for each of its bases where its holder frees one. A holder's pull request can change its base on GitHub. The read at the new base then finds that the choice no longer gives Owlery the merge into it. Without this, the turn of the old base would stay held.

**H2's sixth sentence**, in `base-bring-up.ts#behindSays`, names the work item ahead by its title, as `request-hold.ts#holdSays` names the work items a request waits on. It follows the tip's sentence: "Owlery brings one work item of <base> up to its tip at a time, so it merges <base> into this branch after the work item ahead of it, <title>." H2's order is kept: the sixth case comes after cases 2 to 5 and before the seventh. Reader: the person, under the pull request in the work item's view.

**A choice from the `left to the build` row 22, which case of H2 each world of this phase's cases meets.** The new world of `apps/desktop/test/daemon-bring-up.test.ts` holds two work items of `origin/release/x` on a bare remote, built by the same chain as the world of one. Its stand-in for `gh`, `turnGh`, answers each pull request by the number its address ends with. GitHub's comparison counts the commits of the remote's base the head lacks, read with real git. Its `pr merge` pushes the head to the remote's base, as GitHub's merge moves it. In A11's case the second work item first meets the sixth case of H2 and, after the first's pull request merged, the eighth. The cases of A12 and A8 meet the sixth case, then the eighth. Reader: the proofer.

**A choice from the `left to the build` row 23, the further places that state that a merge held on the tip waits with no act of Owlery's.** The search is `grep -n "base's tip\|once the head holds\|waits on the tip\|still waits\|merges nothing"` over the five source files this phase changes, in `<root>/apps/desktop` at `23329f1d7`, with `grep -rln "base's tip" role-bundle ../../docs`. It is a sample, as contract rule 12 names one, since a sentence in other words escapes it. Its lines name the hold and the bring-up, and none says that a held merge waits with no act of Owlery's. The second search names `docs/aicd.md` and `docs/architecture.md`, whose sentences this phase wrote. Reader: the proofer.

**The operations of `frame/design.md` `## Rule changes`, written by `8b779ef5a`.** The rule added at the end of `docs/architecture.md` *Code runs the order, the orchestrator judges*, which opens "Where a work item's merge that Owlery owes waits only for the head to hold the base's tip", and its Korean edition at the end of `docs/architecture.ko.md` *순서는 코드가, 판단은 orchestrator가*. Each `to` stands as the design states it, with its `check:` line. In `docs/aicd.md` *What holds for every workflow*, item 7, the sentence "A pull request whose head lacks the base's tip waits, since GitHub runs no check again when a base moves." now reads as the `to` gives it, and so does its Korean edition in `docs/aicd.ko.md` *모든 워크플로에 성립하는 것*. Reader: the orchestrator, for `## Rule changes` against HEAD, and the round.

**A16 read from the diff.** `git diff --name-only origin/release/v0.12.0...HEAD -- apps/desktop/src/shared` printed nothing at `8b779ef5a`. So no field of the store or of a message between the daemon and the window changed. Reader: the round.

**Each new case was seen red by a break of the unit it holds.** `<scratch>` is the phase's scratch folder, whose `in-desktop.sh` runs `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs` in `<root>/apps/desktop` with the arguments given.

The cases of `apps/desktop/test/base-bring-up.test.ts` under "the turn of a base, which one work item holds at a time", seen red against 13 breaks of `base-bring-up.ts`: the sentence's title, each guard of `turnFreed`, the key of `BaseTurns#take`, `BaseTurns#holds` and the holder's test in `BaseTurns#free`. The batch ran at `dbdbaba49`:

```
agentic mutate src/daemon/base-bring-up.ts --replace … (13 pairs) --tests "<scratch>/in-desktop.sh test/base-bring-up.test.ts --bail=1" --out <scratch>/mutants-base-bring-up
agentic mutate: 13 mutants, 13 red, 0 SURVIVED, 0 with no verdict (14.9s)
```

Its tenth pair broke the mark of the tip that `23329f1d7` removed. The line that replaced it, and the inspection's guard beside it, were broken again at `23329f1d7`:

```
agentic mutate src/daemon/base-bring-up.ts --replace ' || read.checks === "passed";' ';' --replace 'return !read.cleared || read.checks' 'return read.checks' --tests "<scratch>/in-desktop.sh test/base-bring-up.test.ts --bail=1" --out <scratch>/mutants-base-bring-up-2
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (3.2s)
```

The cases of `apps/desktop/test/daemon-bring-up.test.ts` under "what the bring-up reads of the clone" that open "starts the chain of one work item of a base at a time", "frees the turn at a read of the watch" and "frees the turn of a holder the store shows archived", seen red against 14 breaks of `daemon-bring-up.ts#BringUpSubject`: each call of `leaves`, the hold behind the work item ahead, the take of the turn, `onRead`'s free, `ahead`'s guard on the holder itself, its judgment and its free, each value `holderOf` reads and the free in `leaves`. The batch ran at `6d5541650`, and the break of `ahead`'s free survived:

```
agentic mutate src/daemon/daemon-bring-up.ts --replace … (14 pairs) --tests "<scratch>/in-desktop.sh test/daemon-bring-up.test.ts -t 'reads of the clone' --bail=1" --timeout 600 --out <scratch>/mutants-bring-up
agentic mutate: 14 mutants, 13 red, 1 SURVIVED, 0 with no verdict (77.4s)
```

So the case that opens "frees the turn of a holder the store shows archived" gained a holder that stands again after a refused start, in `7ebbebb43`. The same mutant is seen red after it. The call printed its verdict as its first line, which is quoted here:

```
agentic mutate src/daemon/daemon-bring-up.ts --replace '      this.turns.free(holder);' '' --tests "<scratch>/in-desktop.sh test/daemon-bring-up.test.ts -t 'reads of the clone' --bail=1" --timeout 600 --out <scratch>/mutants-bring-up-2
red: the cases failed against the mutation (exit 1) (14.5s)
```

**Each seam the change touches was broken.** The seams are the watch's three calls of `BringUpSubject.onRead` in `daemon-pull-request.ts#mergeRead`, at a routing that delegates no merge, at a hold read before the turn and at the answer read in the turn, with what the read found (`found`), and the wiring of the store into the bring-up, `daemon-wiring-pull-request.ts#wirePullRequest`. The cases are those of `daemon-bring-up.test.ts` under "the turn of a base among the delegated work items that wait on its tip". The four breaks of `mergeRead` failed, in order, the case that opens "frees the turn at the read that finds the holder's routing no longer delegating the merge", the one that opens "frees the turn at the read that finds a check of the holder's merged head failed", the one that opens "frees the turn at the read that finds the holder's checks passed and holds its merge on a workflow run", and the second again, as `<scratch>/mutants-seam-watch` shows. They ran at `23329f1d7`:

```
agentic mutate src/daemon/daemon-pull-request.ts --replace … (4 pairs) --tests "<scratch>/in-desktop.sh test/daemon-bring-up.test.ts -t 'turn of a base among' --bail=1" --timeout 900 --out <scratch>/mutants-seam-watch
agentic mutate: 4 mutants, 4 red, 0 SURVIVED, 0 with no verdict (194.9s)
```

With the store's read taken out of the wiring, the case that opens "merges the base into the work item made first alone" failed, since the second work item was brought up beside the first:

```
agentic mutate src/daemon/daemon-wiring-pull-request.ts --replace 'workItem: (workItemId) => parts.store.workItem(workItemId)?.item });' 'workItem: () => undefined });' --tests "<scratch>/in-desktop.sh test/daemon-bring-up.test.ts -t '\(A11\)'" --timeout 600 --out <scratch>/mutants-seam-wiring
red: the cases failed against the mutation (exit 1) (45.1s)
```

The case of A8 rests on the chain stored `stopped` after a failed gate, which `turnFreed` reads, and on the gate owed where the merge brought a path of its input, which phase 2 broke in `chain/step.ts#gateHolds`.

**The phase's runs, at `8b779ef5a`.** This is the plan's last phase, so its set is the test files the phase changed and the cases its plan row names, `apps/desktop/test/base-bring-up.test.ts` and `apps/desktop/test/daemon-bring-up.test.ts`. The runs also took `apps/desktop/test/merge-tree.test.ts`, which the new rule's `check:` line names, `apps/desktop/test/watch-merge.test.ts`, which reads `daemon-pull-request.ts`, and the four files `node apps/desktop/scripts/tests-reading.mjs` prints for the four documents the phase changed. The other test files that read a changed path, the built-app files among them, and the tree-wide files are the broad run's, since `node scripts/gate.mjs` runs each of them.

- `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/base-bring-up.test.ts test/daemon-bring-up.test.ts test/merge-tree.test.ts test/watch-merge.test.ts test/records-place-workflow-text.test.ts test/tests-reading.test.ts test/usage-forecast.test.ts test/usage-hold.test.ts` in `<root>/apps/desktop`: exit 0, 8 files and 81 cases passed.
- The one file of layer `daemon` this phase changed, slowed once, `OWLERY_TEST_SLOW=1 OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/daemon-bring-up.test.ts`: exit 0, 19 cases passed. The other changed test file, `test/base-bring-up.test.ts`, is of layer `logic`, which the slowing does not reach.
- `pnpm run typecheck` in `<root>/apps/desktop`: exit 0.

`agentory/config.json` holds no `Fast checks` key, so no such run was made. The broad gate is the orchestrator's.
