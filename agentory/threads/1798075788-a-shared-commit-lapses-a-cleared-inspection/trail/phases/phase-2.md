# Phase 2: 1798075788-a-shared-commit-lapses-a-cleared-inspection

## What this phase found

### The round is owed in fewer histories than the frame says

`frame/grounding.md` F6 reads the walk of `Standing.changed` and concludes that the daemon owes a round for a plain commit of the base. The walk did list that commit, and the inspection's prompt named it as one no round read. The order owed no round for it all the same: it weighs the paths by the count of `apps/desktop/src/daemon/small-change.ts#smallChangeAt`, which already left out the base's name, so the count was zero and small. Before this phase the base's commit owed a round where one of these held:

- the base's commit is a merge whose resolution a party wrote, which owes the round whatever the count (`apps/desktop/src/daemon/chain/step.ts#stepOwed`, `resolved`)
- the route takes no inspection, so no count is small (the same function, `inspects`)
- the count cannot be read, so it is not small

The first was run, and the other two are read in the code. The first cases of S3 and S4 had a plain commit there and passed against the code before the phase. So the base's own commit in both is now such a merge, and both then failed there. Judged against `frame/plan.md`, which asks that S3 and S4 are shown red against that code.

### Choices the frame left to the build

- Each of the four walks asks git for the base's own commit (`commit-reads.ts#commitNamed`) in place of the commit it last shared, one command for one command. (Corrected 2026-12-24: where the shared commit had been read once for a standing, this added a process, which failed two cases of the broad gate. Since `f2f8285bb` the standing keeps the commit its read of the base printed.) The comments and docstrings that named the shared commit at those walks were rewritten: `commit-reads.ts#pathsOfCommits`, `#commitsOutside`, `round-commits.ts#mergesAfter`, `gate-checks.ts#inputSince`, `chain/standing.ts#standingOf` and `build-stages.ts#roundStage`. `docs/aicd.md` and `docs/aicd.ko.md` say that the base's commits are not walked, which now holds here too, so neither changes.
- S3 stands in `apps/desktop/test/pr-check-shared-commits.test.ts`, beside S1 and S2, and not in `pr-check-gate.test.ts`. S4 stands in a file of its own, `apps/desktop/test/daemon-shared-commit.test.ts`. The world of `bring-up-world.ts` takes the whole route where a case gives the branches' change, because its other worlds take the inspection alone, and a route with no round owes none.
- `dated`, which sets the date of a commit, moved from the first of those files into `apps/desktop/test/dated-commits.ts`, since S4 uses it too.

### What the cases hold against a change left unread

- A commit of the branch's own after the last round owes its round in both orders, in the daemon and in the check, and the prompts of the round and of the inspection name it and none of the base's. So does a merge into the branch whose resolution a party wrote. The commit is one of 60 lines, past the bound: a smaller one owes no round under an inspection, as before, and the inspection's prompt names it.
- Where the base's name names no commit, the four walks leave out nothing. The case deletes the base's branch, and reads the order, the round's prompt, the inspection's list and a check's input.
- S4 is the run on the real path. The daemon brings the base into the first work item and merges it, the base moves again, and the daemon merges the base into the second and merges its pull request. The second's chain ran the pull request stage alone, and its records hold the one round and the one verdict from before. `gh` is a stand-in there, so GitHub's own part is not run.

### Runs

The code stands in `44bf25819` and the cases as they now read in `7475193f9`. Both orders of S4 ran. The one whose base's commit is the newer passes before the phase too, and is a guard.

```
agentic red --from 380894109 --timeout 1500 --tests "sh -c 'cd apps/desktop && node scripts/test-in-electron.mjs test/pr-check-shared-commits.test.ts test/daemon-shared-commit.test.ts -t \"S3|S4\"'" apps/desktop/src/daemon/chain/standing.ts apps/desktop/src/daemon/gate-checks.ts apps/desktop/src/daemon/stage-records.ts apps/desktop/src/daemon/build-stages.ts
agentic red: red (exit 1 with the paths as 380894109 holds them, exit 0 at HEAD 7475193f9; 0 of 4 paths did not stand at 380894109, and 0 files of HEAD's were taken out; 97.3s)
```

Five of its six cases failed there: S1 to S3 of the inspection, the round for the branch's own commit, the base's merge, the path the base took back, and S4 with the older commit of the base.

The breaks of the four walks ran at `44bf25819`, each with the cases of S3 and of the unresolved name. `<scratch>` is the builder's scratch directory. In each file a walk was put back to the one shared commit, and made to leave out everything where the base's name names no commit.

```
agentic mutate apps/desktop/src/daemon/chain/standing.ts --timeout 1500 --out <scratch>/p2-m1 --replace 'pathsOfCommits(worktree, last.target.commit, head, held)' 'pathsOfCommits(worktree, last.target.commit, head, await sharedCommit(worktree, head, against))' --replace 'mergesAfter(worktree, last.target.commit, head, held)' 'mergesAfter(worktree, last.target.commit, head, await sharedCommit(worktree, head, against))' --replace 'const held = await commitNamed(worktree, against);' 'const held = (await commitNamed(worktree, against)) ?? head;' --tests "sh -c 'cd apps/desktop && node scripts/test-in-electron.mjs --bail 1 test/pr-check-shared-commits.test.ts -t \"S3|leaves out nothing\"'"
agentic mutate: 3 mutants, 3 red, 0 SURVIVED, 0 with no verdict (86.4s)
```

```
agentic mutate apps/desktop/src/daemon/gate-checks.ts --timeout 1500 --out <scratch>/p2-m2 --replace 'head, await commitNamed(worktree, against), input' 'head, await sharedCommit(worktree, head, against), input' --replace 'head, await commitNamed(worktree, against), input' 'head, (await commitNamed(worktree, against)) ?? head, input' --tests "sh -c 'cd apps/desktop && node scripts/test-in-electron.mjs --bail 1 test/pr-check-shared-commits.test.ts -t \"S3|leaves out nothing\"'"
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (79.3s)
```

```
agentic mutate apps/desktop/src/daemon/stage-records.ts --timeout 1500 --out <scratch>/p2-m3 --replace 'inspected, await commitNamed(worktree, standing.base)' 'inspected, await (await import("./commit-reads")).sharedCommit(worktree, standing.head, standing.base)' --replace 'inspected, await commitNamed(worktree, standing.base)' 'inspected, (await commitNamed(worktree, standing.base)) ?? inspected' --tests "sh -c 'cd apps/desktop && node scripts/test-in-electron.mjs --bail 1 test/pr-check-shared-commits.test.ts -t \"S3|leaves out nothing\"'"
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (63.9s)
```

```
agentic mutate apps/desktop/src/daemon/build-stages.ts --timeout 1500 --out <scratch>/p2-m4 --replace 'mergesAfter(worktree, step.from, standing.head, held)' 'mergesAfter(worktree, step.from, standing.head, await sharedCommit(worktree, standing.head, standing.base))' --replace 'roundChanges(worktree, step.from, standing.head, held, merges)' 'roundChanges(worktree, step.from, standing.head, await sharedCommit(worktree, standing.head, standing.base), merges)' --replace 'await commitNamed(worktree, standing.base);' '(await commitNamed(worktree, standing.base)) ?? standing.head;' --tests "sh -c 'cd apps/desktop && node scripts/test-in-electron.mjs --bail 1 test/pr-check-shared-commits.test.ts -t \"S3|leaves out nothing\"'"
agentic mutate: 3 mutants, 3 red, 0 SURVIVED, 0 with no verdict (76.5s)
```

The files of the plan's *Verified by* cell ran and passed at `7475193f9`, with `gate-checks`, `stage-records`, `commit-reads`, `chain-test-runner`, `inspection-state`, `merge-pass-stages`, `chain-command-stages` and `pr-check-records`, the four daemon files on a merge of the base whose worlds or walks this phase touches (`daemon-stage-turn`, `daemon-bring-up`, `daemon-merge-leaves`, `daemon-merge-pass`), and four files that read the whole tree. The typecheck of `apps/desktop` and the documents' check passed too. `daemon-stage-turn.test.ts` took 67.8 s of its layer's 60 s, in a run beside other work on the machine. The phase adds no case to it. The rest of the suite is left to the broad run.
