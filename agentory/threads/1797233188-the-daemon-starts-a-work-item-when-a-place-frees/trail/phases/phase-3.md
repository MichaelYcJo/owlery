# Phase 3: 1797233188-the-daemon-starts-a-work-item-when-a-place-frees

## What this phase found

**The frame holds, but for the departure below.** It was read against HEAD `c8077fe48` before the build. *Judgments of the run* holds one correction row, on where the sentences of a wait stand. It holds: the sentence of a failed fetch stands in `apps/desktop/src/daemon/prerequisite-hold.ts`, beside the others, and `apps/desktop/src/daemon/chain/says.ts` is unchanged. The phase did not merge the base again: it reads nothing the base gained after `9279e3929`. What phase 2 left for this phase holds at HEAD: `daemon-prerequisites.ts#PrerequisitesSubject.waitsAt` gave the sentence alone, and with a remote's base the hold kept "does not hold yet" until something fetched (`trail/phases/phase-2.md`, *What phase 3 builds on*).

**Decision: the merge is an act of the run, which the hold's read owes.** `waitsAt` becomes `daemon-prerequisites.ts#PrerequisitesSubject.builtAfterAt`, which gives `chain-turn.ts#BuiltAfter`: a wait with its sentence, the merge of the base where the hold passes and the head does not hold each merge commit, or nothing. `chain-turn.ts#stepAct` turns the merge into the act `takes base`, after the request's hold and with the start of the request's others. The run (`daemon-chain-run.ts#ChainRunSubject.runChain`) makes the merge in the worktree's turn through `take-base.ts#mergeBase`, then reads the step again at the head the merge made, as it does after the batch's write. The hold's turn starts a chain whose hold passed and lets the run merge, so one place merges whether a turn or a person started the chain. Grounds: `chain-turn.ts` decides from values and the run keeps the acts (the file's opening comment), and `frame/design.md` G13 shows the order owes the same build after the merge. Judged against *Scope* item 7, P4 and P18. Who reads it: the round's proofer.

**Decision: the fetch is read once for a read of the hold, and only for a merge commit the base does not hold.** `take-base.ts#baseHoldsRead` answers a commit the base's ref holds with no fetch. For the first commit it does not hold, a remote's base is fetched through the daemon's keeper of fetches with `reuse: false`, so an earlier fetch's result is never taken for the hold. A local base asks no remote (`take-base.ts#fetchForHold`). The base's commit the merge takes is the one its ref holds after that read, so the branch holds the base as the daemon read it (P4). Judged against H1, P4, P16 and P17. Who reads it: the round's proofer.

**Decision: the sentence of a failed fetch.** Where the fetch failed, the part of an issue that merged and that the base does not hold reads "`#7 (First work) merged as <7 hex>, which `origin/main` does not hold yet, since Owlery's fetch of it failed (<git's first line, less its full stop>), and a start of the chain fetches it again`". Judged against P14. Who reads it: the orchestrator, which owes no screenshot run for it, since `says.ts` is unchanged.

**Decision: the merge commit.** Its subject is "`Merge branch '<base>' into <branch>`", the form of the merges of the base this branch already holds, and its second paragraph is the work item's `IADD-Routing:` trailer, as the daemon's other commits on a work item's branch carry it (`daemon-line-comments.ts`). It is made with `--no-ff --no-edit` at the commit the hold read, with the person's identity and the repository's hooks, under the bounds of a commit of Owlery's (`worktree-stands.ts#commitRunner`). A conflict is taken back with `git merge --abort`. Judged against *Scope* item 7, P15 and G14.

**Decision: a merge whose hook after the commit was ended is kept.** Git notes a merge as under way until its `post-merge` hook ends, so a merge whose hook the bounds ended leaves `MERGE_HEAD` beside the merge commit. A `git merge --abort` there takes the commit back. `mergeBase` reads first whether the head moved to a commit that holds the base, and then forgets the note with `git merge --quit`, which leaves the index and the files. A probe in the crafter's scratch folder showed the state: a merge ended in its `post-merge` hook left `.git/MERGE_HEAD` with the merge commit at `HEAD`. Judged against `worktree-stands.ts#commitPaths`, which keeps a commit whose `post-commit` hook was ended.

**Departure: a stored pull request with no merge commit passes with no fetch and no merge.** P19 says such a pull request "passes the hold on its state alone, after the fetch", and *Scope* item 7 merges the base "where the branch's head does not hold each prerequisite's merge commit". A pull request an earlier build stored names no merge commit, so no commit tells what a fetch would be read for or whether the branch holds the work. The build fetches nothing for it and merges nothing, and its build starts on the branch as it stands, as before this work. What the build made instead of P19's fetch: none. Who reads it: the round's proofer, and the orchestrator, which writes the correction row or sends it to a framer.

**Decision: P20's case shows P14 through a start.** The case of P20, in `apps/desktop/test/daemon-prerequisites.test.ts`, hands the two issues over from `origin/main` of the world's bare remote. Once the first's work lands on the remote's `main`, the case renames the bare remote away before the stand-in `gh` reads the first's pull request merged, so the hold's fetch fails and the second rests with git's reason (P14). A person's start then reads the hold again and rests again. The remote comes back, and a second start fetches, merges the base and builds. A turn of the hold that a write queued before the first start may also fetch, and the case waits for the start's rest so that no such turn is left when the remote comes back. A first form of the case brought the remote back at once, and such a turn started the chain before the person's start in two runs of six. Who reads it: the round's proofer.

**Choice taken from no row: no timer fetches again.** `gaps.md` *Not done* holds it.

**Each new case was seen red.** Each unit the phase adds was broken through `agentic mutate`, each break standing in for the code before the unit stood. The commands were typed in `apps/desktop`, and `<cases X>` is `node scripts/test-in-electron.mjs test/X`. The module that takes the base was broken at `fa0ea83f8` in the local base's guard, the fetch's `reuse`, the read of the fetch's failure and of a refusal, the guard of the branch, the merge's subject, its trailers and its commit, the keep of a merge whose hook was ended and its `--quit`, the `--abort` of a conflict, the conflict's stop and its sentence.

```
agentic mutate src/daemon/take-base.ts --replace … (13 pairs) --tests "<cases take-base.test.ts>"
agentic mutate: 13 mutants, 13 red, 0 SURVIVED, 0 with no verdict (57.5s)
```

The read of whether the base holds a merge commit was broken, at `43925cdca`, in its answer with no fetch, its one fetch for a read, its wait for that fetch, and the failure it gives.

```
agentic mutate src/daemon/take-base.ts --replace … (4 pairs) --tests "<cases take-base.test.ts>"
agentic mutate: 4 mutants, 4 red, 0 SURVIVED, 0 with no verdict (21.0s)
```

The sentence of a failed fetch was broken in its part and in its full stop, and the act of the merge in `stepAct` in its return and its start of the request's others.

```
agentic mutate src/daemon/prerequisite-hold.ts --replace … (2 pairs) --tests "<cases prerequisite-hold.test.ts>"
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (2.1s)
```

```
agentic mutate src/daemon/chain-turn.ts --replace … (2 pairs) --tests "<cases chain-turn.test.ts>"
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (2.6s)
```

The hold's subject was broken at `fa0ea83f8` in the merge `builtAfterAt` owes, the base `holdOf` gives it, the failure it gives the sentence, the wait for the fetch and the read of the base for a work item. Two mutants stayed green: the answer with no fetch for a commit the base holds, and the one fetch for a read. Neither changed what the daemon cases show, only how often git asks the remote. The commit `43925cdca` moved that read into `take-base.ts#baseHoldsRead`, whose case counts the fetches, and the batch above shows both red there.

```
agentic mutate src/daemon/daemon-prerequisites.ts --replace … (7 pairs) --tests "<cases daemon-prerequisites.test.ts> -t 'P17|P20'"
agentic mutate: 7 mutants, 5 red, 2 SURVIVED, 0 with no verdict (186.8s)
```

**Each seam the change touches was broken, and each break was seen red.** The seams are the subject's calls of `take-base.ts#baseHoldsRead` and of its failure, the run's act `takes base` and its read of `builtAfterAt`, and the root's wiring of the keeper of fetches. Each break failed the cases of `test/daemon-prerequisites.test.ts` that open "builds the second of two work items handed over from a remote's base" and, but for the failure and the keeper, "rests each of two work items built after the first".

```
agentic mutate src/daemon/daemon-prerequisites.ts --replace … (2 pairs) --tests "<cases daemon-prerequisites.test.ts> -t 'P17|P20'"
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (121.7s)
```

```
agentic mutate src/daemon/daemon-chain-run.ts --replace … (2 pairs) --tests "<cases daemon-prerequisites.test.ts> -t 'P17|P20'"
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (155.0s)
```

```
agentic mutate src/daemon/daemon.ts --replace … (1 pair) --tests "<cases daemon-prerequisites.test.ts> -t 'P17|P20'"
red: the cases failed against the mutation (exit 1) (72.7s)
```

**The phase's runs, at `43925cdca`, in `apps/desktop`.** The phase is the plan's last, so its set is the four test files it changed, two of which the plan's row names by name: `test/take-base.test.ts` and `test/daemon-prerequisites.test.ts`, the file of P20's case. The 168 files `node apps/desktop/scripts/tests-reading.mjs <paths>` prints for its paths, the built-app files among them, are the broad run's (`gaps.md` *Not verified*). `test/citations.test.ts` and `test/file-sizes.test.ts` ran as checks of the slice, since the phase cites units in its comments and grows `daemon-chain-run.ts` to 904 lines. The repository has no `Fast checks` key, so no run of it was made.

```
pnpm exec tsc --noEmit -p .
exit 0
```

```
node scripts/test-in-electron.mjs test/take-base.test.ts test/chain-turn.test.ts test/prerequisite-hold.test.ts test/daemon-prerequisites.test.ts
Tests  58 passed (58)
```

```
OWLERY_TEST_SLOW=1 node scripts/test-in-electron.mjs test/take-base.test.ts test/daemon-prerequisites.test.ts
Tests  14 passed (14)
```

```
node scripts/test-in-electron.mjs test/citations.test.ts test/file-sizes.test.ts
Tests  24 passed (24)
```

**The census of the old name.** `waitsAt` was renamed to `builtAfterAt` with a new result. `grep -rn 'waitsAt' apps/desktop/src apps/desktop/test` prints only `apps/desktop/test/waits-calls.test.ts`, whose `waitsAt` is a helper of its own. The phase records `trail/phases/phase-1.md` and `phase-2.md` name `waitsAt` as those phases left it.
