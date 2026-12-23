# Phase 1: 1798019228-a-merge-a-limit-held-goes-back-to-the-crafter

## What this phase found

**The choices the plan left to the build.**

- How the start tells the bring-up to forget: `apps/desktop/src/daemon/daemon-chain-start.ts#ChainStartSubject.startResting` calls it before any of its refusals. The hold's turn and a person's "Start now" both start a chain that rests on the limit through that act, so the attempt is forgotten where the start is refused too, as A13 asks. The act serves the hold on the work a build is built after as well, so such a chain forgets too, as the plan allows. The bring-up's act was named `personStarted` and is now `forgetsStart`, since no person starts a chain at a reset.
- How the paths of H3 are read: before the merge begins, in the turn of the worktree in which the chain's run makes the merge (`apps/desktop/src/daemon/daemon-chain-run.ts#ChainRunSubject.runChain`), and only where the chain would hand a conflict over. `apps/desktop/src/daemon/merge-pass-stages.ts#mergeStage` leaves the record of decisions out.
- The words of H3: "An earlier stage left these paths uncommitted, before this merge began. They are a draft no party has read: read each, then commit it with your work, in the merge commit or in a commit after it, or remove it, since the chain stops on a change outside the work item's own directory that no commit holds."
- The comments and headers rewritten beside those of *Scope* item 5: the headers of `apps/desktop/src/daemon/usage-hold.ts`, `apps/desktop/src/daemon/daemon-usage-hold.ts`, `apps/desktop/src/daemon/daemon-chain-stage.ts` and `apps/desktop/src/daemon/daemon-bring-up.ts`, the docstrings of `apps/desktop/src/daemon/daemon-chain-start.ts#ChainStartSubject.startResting` and `#beginChain`, of `apps/desktop/src/daemon/daemon-usage-hold.ts#UsageHoldSubject.startPastHold` and of `apps/desktop/src/daemon/base-bring-up.ts#bringUpOf`, and the headers of the test files the phase changed whose facts moved.

**A comment left as it is.** The comment on `startPastHold` in `apps/desktop/src/shared/protocol.ts` says that the run the press starts reads no hold. That is still true, and it does not name the next run of H2. The file is a path of the `screenshots` entry of `Check inputs` in `agentory/config.json`, so an edit of the comment would owe a screenshot run for a window nothing here changes.

**The rule in `docs/architecture.md` says a little more than its row.** The rule on the base's tip lists when a work item frees the turn of its base. That list now also names a read that finds the merge waiting for the usage limit, because A1 frees the turn there. Both editions hold it.

**A file of cases of its own.** The cases of A1 to A3, A6 to A10 and A13 stand in `apps/desktop/test/daemon-merge-pass-limit.test.ts` and not in `apps/desktop/test/daemon-merge-pass.test.ts`, which took 51 s of the 60 s the layer `daemon` gives a file with them in it. What both files start from moved to `apps/desktop/test/merge-pass-world.ts`.

**The run with real agents.** The case of `apps/desktop/test/role-session-merge.test.ts` was changed and not run. Its adapter declares the limits again and drops each limit value a session reports, so the value the case writes is the only one the daemon keeps. A copy of the case on the fake adapter, with the layer, the gate variable, the bundle's folder and the adapter changed, was run once and passed: the chain rested, the pull request said H1, the raised share let the chain go on, and the merge was handed over once.

The unit cases were seen red against a break of each unit the phase adds. `<runner>` is `pnpm --dir apps/desktop exec node scripts/test-in-electron.mjs`, and `<scratch>` the phase's scratch folder:

```
agentic mutate apps/desktop/src/daemon/base-bring-up.ts --replace 'return reads.rests ? { merges: false, held: limitHoldsSays(base, test.paths) } : { merges: true, held: tipSays };' 'return { merges: true, held: tipSays };' --replace 'if (!reads.hands) return' 'if (!reads.hands && !reads.rests) return' --tests "<runner> --bail 1 test/base-bring-up.test.ts" --out <scratch>/m1
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (3.7s)
```

```
agentic mutate apps/desktop/src/daemon/usage-hold.ts --replace 'chain?.state === "rested" && chain.waits === "usage"' 'chain?.state === "rested"' --replace 'chain?.state === "rested" && chain.waits === "usage"' 'chain?.waits === "usage"' --replace 'past === "press" && !ran.sessions && ran.atEnd' '!ran.sessions && ran.atEnd' --replace 'past === "press" && !ran.sessions && ran.atEnd' 'past === "press" && ran.atEnd' --replace 'past === "press" && !ran.sessions && ran.atEnd' 'past === "press" && !ran.sessions' --tests "<runner> --bail 1 test/usage-hold.test.ts" --out <scratch>/m2
agentic mutate: 5 mutants, 5 red, 0 SURVIVED, 0 with no verdict (6.6s)
```

```
agentic mutate apps/desktop/src/daemon/merge-pass-stages.ts --replace 'drafts: drafts.filter((path) => path !== record).sort()' 'drafts: [...drafts].sort()' --replace 'drafts: drafts.filter((path) => path !== record).sort()' 'drafts: []' --tests "<runner> --bail 1 test/merge-pass-stages.test.ts" --out <scratch>/m3
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (17.1s)
```

The cases of `apps/desktop/test/daemon-merge-pass-limit.test.ts` were seen red against a break of each seam: the bring-up's read of the rest and its forgotten attempt, the call at the start of a resting chain and its place before the refusals, the read of the drafts, the press kept for the next run, the press itself, the wiring, and the stop on a limit that names no reset time. `<limit>` is `<runner> --bail 1 test/daemon-merge-pass-limit.test.ts`:

```
agentic mutate apps/desktop/src/daemon/daemon-bring-up.ts --replace 'rests: restsOnLimit(this.workItem(item.id)?.chain)' 'rests: false' --replace 'this.tried.delete(workItemId);' '' --tests "<limit>" --out <scratch>/m4
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (176.1s)
```

```
agentic mutate apps/desktop/src/daemon/daemon-chain-run.ts --replace 'if (hands) drafts = await uncommittedPaths(worktree);' '' --replace 'else this.pastHold.set(workItemId, past);' 'else this.pastHold.delete(workItemId);' --replace 'sessions: this.chainStaged.has(workItemId)' 'sessions: true' --tests "<limit>" --out <scratch>/m6
agentic mutate: 3 mutants, 3 red, 0 SURVIVED, 0 with no verdict (252.7s)
```

```
agentic mutate apps/desktop/src/daemon/daemon-usage-hold.ts --replace 'this.chainStage.pastHold.set(workItemId, "press");' 'this.chainStage.pastHold.set(workItemId, "next");' --tests "<limit>" --out <scratch>/m7
red: the cases failed against the mutation (exit 1) (253.3s)
```

```
agentic mutate apps/desktop/src/daemon/daemon-wiring-load.ts --replace 'forgetsStart: (workItemId) => parts.bringUp.forgetsStart(workItemId),' 'forgetsStart: () => undefined,' --tests "<limit>" --out <scratch>/m8
red: the cases failed against the mutation (exit 1) (124.0s)
```

```
agentic mutate apps/desktop/src/daemon/daemon-chain-stage.ts --replace '<the line that throws a StageStopped where the value names no reset time, and the throw after it>' '        throw new UsageHeld(says, limited.value.resetsAt ?? 0);' --tests "<runner> test/daemon-merge-pass-limit.test.ts -t A7" --timeout 1800 --out <scratch>/m10
red: the cases failed against the mutation (exit 1) (43.6s)
```

The call in `startResting` was broken twice. The first command removed it, which the cases noticed, and added a second call after the start, which left the first in place and so broke nothing. The second command moved the one call after the start, and the case of A13 failed on it:

```
agentic mutate apps/desktop/src/daemon/daemon-chain-start.ts --replace '<the call before the refusals>' '' --replace '<the start>' '<the start, then a second call>' --tests "<limit>" --out <scratch>/m5
agentic mutate: 2 mutants, 1 red, 1 SURVIVED, 0 with no verdict (167.2s)
```

```
agentic mutate apps/desktop/src/daemon/daemon-chain-start.ts --replace '<the body of startResting from the call to the start>' '<the same body with the call after the start>' --tests "<runner> test/daemon-merge-pass-limit.test.ts -t A13" --timeout 1800 --out <scratch>/m9
red: the cases failed against the mutation (exit 1) (44.0s)
```

The case of A1 and A4 in `apps/desktop/test/daemon-bring-up.test.ts` was seen red against the same two breaks of the bring-up:

```
agentic mutate apps/desktop/src/daemon/daemon-bring-up.ts --replace 'rests: restsOnLimit(this.workItem(item.id)?.chain)' 'rests: false' --replace 'this.tried.delete(workItemId);' '' --tests "<runner> test/daemon-bring-up.test.ts -t #1738" --timeout 1800 --out <scratch>/m11
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (15.3s)
```

The files that read the change were run at `8b029a867`, the 164 that are no built-app file and then the built-app files:

```
node scripts/test-in-electron.mjs <the 164 files of the listing>
Test Files  162 passed | 2 skipped (164)
```

```
OWLERY_BACKGROUND=1 pnpm run test:app
Test Files  63 passed | 12 skipped (75)
```
