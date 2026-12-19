# Phase 2: 1797704552-the-daemon-merges-the-base-into-open-work-items

## What this phase found

**The frame holds, with one sentence of H2 that the tree contradicts.** It was read against the tree at `83d1dcd2c`, phase 1's close. `frame/plan.md` *Judgments of the run* holds no correction row. G3 and G8 hold as the runs below show them: after the daemon's merge of the base, the chain's order owes the broad gate only where the merge brought a path of the gate's input, owes no round and no inspection, and pushes the merged head through the pull request stage; a daemon that starts on a chain stored `running` pushes a merged head from the records alone. H2's first case reads "The chain's start refuses the work item, as for a pane's stage or a session at work". At `83d1dcd2c` the chain's start refuses a working session (`chain-start-refusal.ts#whyNoStart`), and reads no pane's stage: `daemon-work-items.ts#WorkItemsSubject.paneStageOf` is read by the person's press of "Merge" (`daemon-merge-pull-request.ts`) and by the hand acts, and not by a start. The next paragraph says what the build made instead. Judged against `skills/implement/SKILL.md` *The frame is judged before it is built to*. Reader: the orchestrator, for H2's line, and the round.

**A gap of the frame, filled: the start of a bring-up's chain refuses a pane's stage with a sentence of its own.** `daemon-chain-start.ts#ChainStartSubject.startBringUp` throws "A pane of work item <id> runs a stage, so Owlery merges nothing into its branch until the stage ends." where `paneStageOf` names a stage, before the start's other reads. A pane's stage reads the worktree's tree, and a merge would change it under the stage. The bring-up carries that sentence in `held`, as H2's first case carries the start's. A10's case holds it with a pane's broad gate in the machine's turns. Judged against `frame/design.md` H2 and A10. Reader: the round.

**A choice from the `left to the build` row 20 of `frame/plan.md` *Alternatives considered*, how the start carries the base to the run and how the run says it ended.** The bring-up calls `ChainStartSubject.startBringUp(workItemId, { name, commit })`, `name` being the work item's stored base and `commit` the commit of its ref that the test answered for. The start calls `beginChain` with that base as `takes`, and the run receives it as `runChain`'s fourth argument. The run hands it to `chain-turn.ts#stepAct` in `ActGiven.takes` at its first step and at no later one. `stepAct` owes `takes base` where that first step is `cleared`, after the accepted inspectors' guard and before the batch and the request's hold. The run's existing arm for `takes base` then merges through `take-base.ts#mergeBase` in the worktree's turn, with the routing trailer, and reads the step again at the merged head. `startBringUp` gives `{ ended }`, the promise of the run that `chains` holds, once the chain is stored `running`. Phase 2 reads nothing from it. How the run ended stands in the stored chain once `ended` settles: `rested` at the end of its route after the pull request stage, or `stopped` with the merge's sentence or another stage's. Reader: phase 3's builder, whose turn of a base H4 frees where the chain stops.

**A gap of the frame, filled: the run takes the named base only where its first step is `cleared`.** *Scope* item 5 says the run merges the base "as its first act", and G3 reads the step at the merged head. A head whose records owe another step at the run's start, such as one a person's commit moved between the watch's read and the run, owes that step first. There the run drops the base and runs as any start runs. The bring-up's memory below then keeps the same head and commit from being tried again until either moves or a person starts the chain. Judged against `frame/design.md` *Scope* item 5 and G3. Reader: the round.

**A gap of the frame, filled: how a merge that did not go through is kept from being tried again.** H2's seventh case and A7 say the daemon does not try again at the same head and commit of the base, and does try at a person's start of the chain and after the daemon starts again. `daemon-bring-up.ts#BringUpSubject` keeps in memory, for each work item, the head and the base's commit of its last start of a chain. A later read at the same head and commit starts nothing and carries the tip's sentence alone. A merge that went through moves the head, so a remembered pair means the merge did not go through, or the run dropped the base. `beginChain` tells the bring-up of each start on a person's word (`ChainStartUses.personStarted`), which forgets the pair. Every start a person's press makes counts as such a start: "Start", the way back to a cleared inspection and "Retry pull request". A daemon that starts again holds no pair. Judged against `frame/design.md` H2's seventh case and A7. Reader: the round.

**A gap of the frame, filled: the start of a bring-up's chain does not wait in the queue of changes.** The bring-up starts the chain inside the watch's read, in that read's turn of the base (G6). The daemon's queue of changes (`daemon.ts#Daemon.queueChange`) holds a repository's setup and a creation, which can take minutes, and a start queued behind them would hold the base's turn and the watch's turn for as long. `startBringUp` calls `beginChain` directly, which still waits for the worktree's turn of a person's word and reads every refusal of a start. Judged against `frame/design.md` G6 and the comment on `queueChange` in `daemon.ts`. Reader: the round.

**A decision: the start of a bring-up's chain does not read why nothing runs in the work item.** A first version read `daemon-work-items.ts#WorkItemsSubject.whyNoRun` first, as `startResting` does. Its break survived every case (below). The watch reads no archived work item (`pull-request-watch.ts#watches`), and the run's first turn stops, before any merge, the chain of a work item being deleted or that lost its folder (`chain-turn.ts#turnOpens`). So the read guarded nothing a case can reach, and `afdfed045` removed it. Judged against `skills/core/SKILL.md` *The rule a mechanism is kept against*. Reader: the round.

**A choice for A15's case, which "merge the person keeps" it reads.** The case gives the repository the pattern `release/*` among the branches the person merges, so the watch holds the merge into `release/x` with that sentence before the tip. A routing that leaves the merge to the person, a merge the person did not choose, an inspection not cleared and checks not passed stop the watch at the same judgment before the tip, which `apps/desktop/test/pull-request-owed.test.ts` holds, as A15 states. Reader: the proofer.

**A choice from the `left to the build` row 23, the further places that state that a merge held on the tip waits with no act of Owlery's.** The search is `grep -rn "base's tip\|once the head holds\|Nothing is merged here\|waits on the tip\|still waits" src test --include=*.ts` in `apps/desktop` at `46b695ba1`, which printed 63 lines in 28 files. It is a sample, as contract rule 12 names one, since a sentence in other words escapes it. Of the units this phase changes, it named the docstrings of `daemon-bring-up.ts`, whose header and `onTip` said that nothing is merged and the pull request waits on the tip as before, and of `daemon-parts.ts#DaemonParts.bringUp`, which named the fetch and the test alone. Each now names the start of the chain that merges the base. Reader: the proofer.

**Each new or changed case was seen red, by a break of the unit it holds.** `<scratch>` is the phase's scratch folder, whose `in-desktop.sh` runs `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs` in `<root>/apps/desktop` with the arguments given. A batch printed its verdict last. A call with one `--replace` pair printed it first, which is quoted, since its last line names a file of the machine.

The cases of `apps/desktop/test/daemon-bring-up.test.ts` under "what the bring-up reads of the clone", which call the subject on the world's clone with no daemon, seen red against eight breaks of `daemon-bring-up.ts#BringUpSubject`: the memory's check, its head, its commit, its write and its forgetting, the start's base name, the refusal's sentence, and the start itself:

```
agentic mutate apps/desktop/src/daemon/daemon-bring-up.ts --replace … (8 pairs) --tests "<scratch>/in-desktop.sh test/daemon-bring-up.test.ts -t 'reads of the clone' --bail=1" --timeout 900 --out <scratch>/mutants-bring-up
agentic mutate: 8 mutants, 8 red, 0 SURVIVED, 0 with no verdict (41.9s)
```

The head's part of the memory had no case before `46b695ba1`, which added a read at a head the branch moved to. The batch above ran after it.

The case of `apps/desktop/test/chain-turn.test.ts` that opens "owes at `cleared` the merge of the base the run's start named", seen red against the act taken out, the act at every step, and a start of the request's others with it:

```
agentic mutate apps/desktop/src/daemon/chain-turn.ts --replace … (3 pairs) --tests "<scratch>/in-desktop.sh test/chain-turn.test.ts --bail=1" --out <scratch>/mutants-chain-turn
agentic mutate: 3 mutants, 3 red, 0 SURVIVED, 0 with no verdict (4.9s)
```

**Each seam the change touches was broken.** The seams are the run's hand of the base to the turn and its drop after the first step (`daemon-chain-run.ts#ChainRunSubject.runChain`); the start's hand of the base to the run, its word to the bring-up at a person's start, its read of a pane's stage and its hand of the base to `beginChain` (`daemon-chain-start.ts#ChainStartSubject.beginChain`, `#startBringUp`); the wiring of `personStarted`, `runChain` and `paneStageOf` into the start (`daemon-wiring-load.ts#wireLoad`); and the wiring of the bring-up's `start` (`daemon-wiring-pull-request.ts#wirePullRequest`). The cases are those of `daemon-bring-up.test.ts` that open "merges a base git can merge into the branch in one commit of its own", "takes back a merge a hook refuses" and "merges nothing while a pane of the work item runs a stage". `<cases>` is `-t 'merged head at the read after the push|\(A7\)|\(A10\)' --bail=1`.

```
agentic mutate apps/desktop/src/daemon/daemon-chain-run.ts --replace … (2 pairs) --tests "<scratch>/in-desktop.sh test/daemon-bring-up.test.ts <cases>" --timeout 600 --out <scratch>/mutants-seam-run
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (77.9s)
```

```
agentic mutate apps/desktop/src/daemon/daemon-chain-start.ts --replace … (5 pairs) --tests "<scratch>/in-desktop.sh test/daemon-bring-up.test.ts <cases>" --timeout 600 --out <scratch>/mutants-seam-start
agentic mutate: 5 mutants, 4 red, 1 SURVIVED, 0 with no verdict (200.6s)
```

The mutant that survived took out the start's read of `whyNoRun`, which `afdfed045` then removed, as the decision above says.

```
agentic mutate apps/desktop/src/daemon/daemon-wiring-load.ts --replace … (3 pairs) --tests "<scratch>/in-desktop.sh test/daemon-bring-up.test.ts <cases>" --timeout 600 --out <scratch>/mutants-seam-load
agentic mutate: 3 mutants, 3 red, 0 SURVIVED, 0 with no verdict (176.0s)
```

```
agentic mutate apps/desktop/src/daemon/daemon-wiring-pull-request.ts --replace 'start: (workItemId, base) => parts.chainStart.startBringUp(workItemId, base) });' 'start: () => Promise.reject(new Error("no start")) });' --tests "<scratch>/in-desktop.sh test/daemon-bring-up.test.ts <cases>" --timeout 600 --out <scratch>/mutants-seam-pr
red: the cases failed against the mutation (exit 1) (79.4s)
```

**The cases that hold behaviour the tree had before this phase were seen red against a break of what they rest on.** The case that opens "pushes, at the next daemon's start, the merge of the base" (A9) rests on the pull request stage owed where the stored pull request was last pushed at another commit (`chain/pull-request.ts#pullRequestOwed`). The case that opens "merges no base into the branch of a work item whose merge the person keeps" (A15) rests on the judgment that holds a merge into a branch the person merges. Each mutant failed its own case alone, as `<scratch>/mutants-structural` shows:

```
agentic mutate apps/desktop/src/daemon/chain/pull-request.ts --replace 'return stored.state === "open" && stored.pushed !== head;' 'return false;' --replace '  if (!mergesInto(pullRequest.base, false, given.personMerges, facts.defaultBranch)) {' '  if (false) {' --tests "<scratch>/in-desktop.sh test/daemon-bring-up.test.ts -t '\(A9\)|\(A15\)'" --timeout 600 --out <scratch>/mutants-structural
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (64.4s)
```

The gate's half of A2 rests on the broad gate owed where a path of its input changed (`chain/step.ts#gateHolds`). The case that opens "runs the broad gate at the merged head" failed where `gateHolds` read no changed path:

```
agentic mutate apps/desktop/src/daemon/chain/step.ts --replace '  return standing.gateCommit !== null && standing.sinceGate.every((path) => closingRecord(path, standing.directory)) && standing.droppedSinceGate.length === 0;' '  return standing.gateCommit !== null;' --replace … '  return false;' --tests "<scratch>/in-desktop.sh test/daemon-bring-up.test.ts -t 'merged head at the read after the push|commits its run'" --timeout 600 --out <scratch>/mutants-gate
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (689.1s)
```

Its second mutant, a gate owed at every head, failed at the hook that builds the file's world, so it shows no case red. The other half of A2, no gate where the merge brought no path of the input, was seen red against a gate input that ignores `Check inputs`: the case that opens "merges a base git can merge" ran the gate, which fails in that case, and waited for a push that never came.

```
agentic mutate apps/desktop/src/daemon/records-place.ts --replace '  return { pathspecs: [...listed], unread: null };
}' '  return { pathspecs: defaultGateInput(directory), unread: null };
}' --tests "<scratch>/in-desktop.sh test/daemon-bring-up.test.ts -t 'merged head at the read after the push'" --timeout 600 --out <scratch>/mutants-gate-input
red: the cases failed against the mutation (exit 1) (39.4s)
```

**The phase's runs, at `afdfed045`.** The set is the test files that read the phase's paths, as `node apps/desktop/scripts/tests-reading.mjs <the paths `git diff --name-only 83d1dcd2c HEAD` names>` lists them from `<root>`: 199 files, the tree-wide files `test/file-sizes.test.ts` and `test/judgment-records.test.ts` among them.

- The 134 files of the layers `logic`, `process`, `daemon` and `pty`, in one call of `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs <files>` in `<root>/apps/desktop`: exit 0, 134 files and 1,444 cases passed.
- The one file of layer `daemon` this phase changed, slowed once, `OWLERY_TEST_SLOW=1 OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/daemon-bring-up.test.ts`: exit 0, 11 cases passed. The other changed file, `test/chain-turn.test.ts`, is of layer `logic`, which the slowing does not reach.
- The 65 built-app files, `OWLERY_BACKGROUND=1 pnpm run test:app`, since `apps/desktop/src/` changed: exit 1, 57 files passed, 7 skipped, and four cases of `test/unsaved-edit-kept.test.ts` failed, each waiting for a file of the tree "Files" the window did not draw. That file reads none of the paths this phase changed. Run alone again at the same commit, `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs --project app test/unsaved-edit-kept.test.ts`, it passed its 19 cases (exit 0). It is failing in one run of two, and was not chased.
- `pnpm run typecheck` in `<root>/apps/desktop`: exit 0.

No *Verified by* cell of phase 2 gives a run on the real path to the build. `frame/questions.md` Q1 leaves the run against GitHub to a person, and the row of `gaps.md` that names it is phase 3's to write. `agentory/config.json` holds no `Fast checks` key, so no such run was made. The broad gate is the orchestrator's.
