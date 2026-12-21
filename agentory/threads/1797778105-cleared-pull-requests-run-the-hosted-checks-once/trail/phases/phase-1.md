# Phase 1: 1797778105-cleared-pull-requests-run-the-hosted-checks-once

## What this phase found

**The frame holds for phase 1, as its correction row of 2026-12-21 corrects it.** The paths of `frame/plan.md` *Technical context* stand at `edbc59d18`. The stage stores the pull request it read before it ends, and the run then rests the chain, as G14 states. The take is built where the `chosen` row on `daemon-bring-up.ts` places it: `apps/desktop/src/daemon/daemon-bring-up.ts#BringUpSubject.onStage` keeps the turn, `apps/desktop/src/daemon/base-bring-up.ts#takesAtStage` judges from values, and `apps/desktop/src/daemon/daemon-pull-request.ts#PullRequestSubject.runPullRequest` asks once the stage stored the open pull request. Judged against `frame/design.md` H2 and *Scope* items 1, 3 and 6, and `frame/plan.md` *Alternatives considered*.

**A departure from H2: the stage's judgment reads the routing, the stored base and the holder, and leaves what the store holds of the work item to `base-bring-up.ts#turnFreed`.** H2 names, among who takes the turn, a work item whose stored route gives Owlery the merge, and a stage that left the pull request open. The first build read both at the stage, and mutation showed that no case could fail on either read: at `d54c57143`, of the batch below over `apps/desktop/src/daemon/daemon-bring-up.ts`, the choice read as given and the pull request read as open survived, and the stage that frees the turn, the holder ahead read as none and the local base read as a remote's went red.

```
agentic mutate src/daemon/daemon-bring-up.ts --timeout 1500 --replace <the take made a free> --replace <the holder ahead read as none> --replace 'chosen: mergeChosen(now)' 'chosen: true' --replace <the local base read as a remote's> --replace 'pullRequest: now.pullRequest?.state ?? null' 'pullRequest: "open"' --tests "env OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/daemon-bring-up.test.ts test/daemon-stage-turn.test.ts -t 'at the end of (a|its) pull request stage' --bail=1" --out "<scratch>/mutants-daemon-bring-up"
agentic mutate: 5 mutants, 3 red, 2 SURVIVED, 0 with no verdict (988.7s)
```

A turn taken by a work item that the store shows freeing it, because the person's choice does not give Owlery its merge or its pull request is not open, is freed by `turnFreed` at the first read of the turn, and every read of a turn judges `turnFreed` first (`BringUpSubject.ahead` and `BringUpSubject.onRead`). The two reads were a second source of a fact that `turnFreed` already holds, and the build took them out (commit `bbb407256`). What a person sees is H2's: such a work item holds no turn that holds another back. Who reads this: the round, and the framer where the orchestrator writes it as a correction row. Judged against `frame/design.md` H2 and `skills/core/SKILL.md` *The rule a mechanism is kept against*, that a fact has one source.

**Choices taken from the `left to the build` row on each case of the take that H2 and the acceptance rows do not name.** The proofer and the inspector read them here.

- A stage that runs nothing takes no turn. That is where the routing sends the work to no pull request, or where the open pull request already carries the head (`chain/pull-request.ts#pullRequestOwed`). The stage then sends nothing, and the turn is H2's for a stage that sent the head.
- A daemon that closes during the stage takes no turn: the stage throws `ChainStop` before it asks. The turn is in memory, so a closing daemon has none to keep anyway.
- A routing that does not read at the stage's end gives `merge` and `destination` as null, and the work item takes no turn.
- The turn is keyed by the base of the pull request the store holds after the stage, as GitHub names it, which is the key the bring-up's own reads use (`daemon-pull-request.ts#mergeRead` passes `viewed.base`). A stored pull request with no base, as a store of an earlier build holds, takes no turn.
- The stored base is read from the work item as the chain's run holds it (`held.item.baseBranch`), as `worktree-bases.ts#baseRef` reads it. A remote's branch is a ref that is not `refs/heads/<the stored name>`, which is how `BringUpSubject.onTip` tells a local base.

**Choices taken from the `left to the build` row on each further place that states when a turn is taken.** The build rewrote the comments that state it: the opening comment of `apps/desktop/src/daemon/daemon-bring-up.ts`, the opening comment of `apps/desktop/src/daemon/base-bring-up.ts` and the docstring of its `BaseTurns`, the docstring of `PullRequestSubject.runPullRequest` and of `PullRequestUses.bringUp` in `apps/desktop/src/daemon/daemon-pull-request.ts`, and the opening comments of `apps/desktop/test/base-bring-up.test.ts`, `apps/desktop/test/daemon-bring-up.test.ts` and `apps/desktop/test/bring-up-world.ts`. The list came from `git grep -n -i "base's turn\|turn of a base\|turn of the base\|takes the turn\|takes a turn"` over `apps/desktop/src`, `apps/desktop/role-bundle` and `docs/*.md`, and from reading each file the change touches. It is a sample of the wordings that search spells. The proofer reads it.

**The choice taken from the `left to the build` row on where code goes past a file's guide.** No file passed the limit of 1000 lines. `apps/desktop/src/daemon/daemon-pull-request.ts` grew from 916 lines to 923, past the guide of 800, by the ask at the stage's end and its comments, which the stage's subject holds. `node scripts/file-sizes-notice.mjs --grew origin/release/next` names that file alone. The proofer judges it.

**Departures from the *Verifiable how* cells of A6, A7, A9 and A14.**

- A6 has no case of the layer `daemon`. A stage that failed stops its chain, and `turnFreed` frees the turn of a holder whose chain stopped, so no daemon case can tell a turn taken at a failed stage from none. The take stands after the stage's throw. A mutant that asks before the throw survived, below.
- A7's case of the layer `daemon` is the case of A10: a holder's own later stage that pushes to its open pull request, whose turn came from the bring-up. A holder whose turn came from its own first stage reaches a second stage only after a commit on its branch, which lapses the inspection, so the chain runs rounds and an inspection before the stage. The subject's case in `apps/desktop/test/daemon-bring-up.test.ts`, "takes the turn at the end of a pull request stage", holds a holder's second stage.
- A9's case has no guard to take out, since the turn has no stored form. It was shown red against the base at its step of A2.
- A14's case of the layer `daemon` is the subject's case named above, on the world's clone with no daemon. A case through a daemon pinned no one guard: the stage takes the turn, `turnFreed` frees it from the store, and the holder's read of the watch frees it again where its routing or the choice does not give Owlery the merge. A mutant that took out `turnFreed`'s check of the choice survived on that case, so commit `9e28755fa` took the case out.
- A3's "C takes the turn" is not asserted by a case of its own. With two work items no third waits to show it, and the bring-up's take is the tree's from before this work.

**The stand-in `turnGh` gained what the cases need.** In `apps/desktop/test/bring-up-world.ts`, `pr list` lists nothing where the case gave no pull request, `pr create` opens the number the case gave, `pr edit` fails while `edit-fails` stands, `pr view` gives the check running while `pending-<number>` stands, and merged while `merged-<number>` stands. The cases of `apps/desktop/test/daemon-bring-up.test.ts` and `apps/desktop/test/daemon-merge-leaves.test.ts`, which use it, passed after the change.

**The watch reads the work item made first first, and a case does not count on it.** After the holder's pull request reads merged or its check failed, the case of A3 and the case of A4 wait for the holder's stored read and then make the watch read every pull request once more. The other's read in the same turn of the watch may come before the holder's.

**The runs of the phase boundary took the test files that read the change, beside the files it changed.** `skills/verify/SKILL.md` *Scope: cheap and often, broad and once* gives the readers of a last phase's change to the broad run, where the broad gate runs their suite. `docs/testing.md` *The runs of a work item* has a phase run the files it changed and the files that read what it changed, and the built-app files in one batch at its end where it changed what the built app is built from, and the phase's *Verified by* cell names both. The policy root outranks the method's default, so the phase ran them. Judged against `skills/implement/SKILL.md` *1. Read the documents that outrank the code first*.

**The runs of the phase, at `9e28755fa`, in `apps/desktop`.** The typecheck ran once, `pnpm run typecheck`, and exited 0. The test files `node apps/desktop/scripts/tests-reading.mjs` printed for the paths the phase changed since `edbc59d18`, 210 files, ran in two commands. The 142 of the layers before the built app ran in one command, `<files>` standing for them, and the files the phase changed are among them:

```
OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs <files>
 Test Files  142 passed (142)
```

The built-app files ran in one batch:

```
OWLERY_BACKGROUND=1 pnpm run test:app
 Test Files  59 passed | 9 skipped (68)
```

That run skipped nine files whole, each by its own guard: `test/editor-measurement.test.ts`, `test/editor-typed.test.ts`, `test/launch.test.ts`, `test/memory.test.ts`, `test/pane-session.test.ts`, `test/role-session-proposal-dialog.test.ts`, `test/role-session-proposal.test.ts`, `test/role-session.test.ts` and `test/screenshots.test.ts`. What each reaches stayed unrun by this run, and `gaps.md` holds the row. The repository's `agentory/config.json` declares no `Fast checks` key, so no such run was made.

**Seen red against the code before the change.** The cases of A1 to A4, A8's press of "Retry pull request" and A9 were shown red by `agentic red` with the three source files as `edbc59d18` holds them. Each timed out waiting for the other work item's sentence that names the holder, since the daemon brought it up beside the holder's open pull request. The cases of A5, A8's press of "Open pull request" and A10 passed there, and each is shown red below by a break of the unit.

```
agentic red --from edbc59d18 --tests "pnpm --dir apps/desktop exec node scripts/test-in-electron.mjs test/daemon-stage-turn.test.ts" --timeout 0 apps/desktop/src/daemon/daemon-pull-request.ts apps/desktop/src/daemon/daemon-bring-up.ts apps/desktop/src/daemon/base-bring-up.ts
agentic red: red (exit 1 with the paths as edbc59d18 holds them, exit 0 at HEAD 32551114c; 0 of 3 paths did not stand at edbc59d18, and 0 files of HEAD's were taken out; 694.8s)
```

**Seen red by `agentic mutate`, against breaks of `base-bring-up.ts#takesAtStage`, at `bbb407256`.** Each of its four conditions taken out, the `Merge` row, the `Destination` row, the remote base and the holder ahead, went red on the cases of `apps/desktop/test/base-bring-up.test.ts` under "the turn a work item takes at the end of its pull request stage that ended well". `<scratch>` is the crafter's scratch folder for this phase.

```
agentic mutate src/daemon/base-bring-up.ts --replace 'reads.merge === "Owlery" && ' '' --replace 'reads.destination === OPEN_PULL_REQUEST && ' '' --replace 'reads.remote && ' '' --replace ' && !reads.ahead' '' --tests "node scripts/test-in-electron.mjs test/base-bring-up.test.ts --bail=1" --out "<scratch>/mutants-base-bring-up-2"
agentic mutate: 4 mutants, 4 red, 0 SURVIVED, 0 with no verdict (4.2s)
```

**Seen red by `agentic mutate`, against breaks of `daemon-bring-up.ts#BringUpSubject.onStage`, at `bbb407256`.** The subject's case "takes the turn at the end of a pull request stage" in `apps/desktop/test/daemon-bring-up.test.ts` went red on a stage that frees the turn in place of taking it, on a holder ahead read as none, and on a local base read as a remote's. It stayed green on the guard that returns where the stored pull request names no base: a turn under no base is a key that no read of the bring-up looks up, since each read names the base of a pull request it read, so the guard keeps the key's type and nothing a case can see.

```
agentic mutate src/daemon/daemon-bring-up.ts --timeout 900 --replace 'if (takesAtStage(reads)) this.turns.take(repository.folder, base, item.id);' 'this.turns.free(item.id);' --replace 'ahead: this.ahead(repository.folder, base, item.id) !== null' 'ahead: false' --replace 'remote: ref !== null && ref !== `refs/heads/${stored ?? ""}`' 'remote: ref !== null' --replace 'if (base === undefined) return;' 'if (base === undefined && stored === "never") return;' --tests "env OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/daemon-bring-up.test.ts -t 'takes the turn at the end of a pull request stage' --bail=1" --out "<scratch>/mutants-daemon-bring-up-2"
agentic mutate: 4 mutants, 3 red, 1 SURVIVED, 0 with no verdict (19.4s)
```

The case of A10 in `apps/desktop/test/daemon-stage-turn.test.ts`, "stays one turn held by a work item brought up", went red on the stage that frees the turn, and the case of A5, "is taken by no second work item", went red on the holder ahead read as none, as each mutant's output file shows.

```
agentic mutate src/daemon/daemon-bring-up.ts --timeout 900 --replace 'if (takesAtStage(reads)) this.turns.take(repository.folder, base, item.id);' 'this.turns.free(item.id);' --replace 'ahead: this.ahead(repository.folder, base, item.id) !== null' 'ahead: false' --tests "env OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/daemon-stage-turn.test.ts -t 'A5|A10'" --out "<scratch>/mutants-daemon-bring-up-3"
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (90.7s)
```

The subject's case also holds what `turnFreed` reads of the store for a turn taken at a stage: it went red with `turnFreed`'s check of the person's choice taken out, and with its check of an open pull request taken out.

```
agentic mutate src/daemon/base-bring-up.ts --timeout 900 --replace ' || !holder.chosen' '' --replace ' || holder.pullRequest !== "open"' '' --tests "env OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/daemon-bring-up.test.ts -t 'takes the turn at the end of a pull request stage'" --out "<scratch>/mutants-base-bring-up-4"
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (10.7s)
```

**The seam the change touches, broken with `agentic mutate` at `bbb407256`: `daemon-pull-request.ts#PullRequestSubject.runPullRequest`'s ask of `daemon-bring-up.ts#BringUpSubject.onStage`.** The ask taken out went red on the case of A1, A2 and A3 in `apps/desktop/test/daemon-stage-turn.test.ts`. The ask placed in `PullRequestSubject.storeRead`, where the press of "Open pull request" also stores, went red on the case "is taken by no pull request a press of \"Open pull request\" opened". Two breaks survived. The `Merge` row passed as `Owlery` whatever the routing says survived, since in the world of the case every routing gives Owlery the merge, and a holder whose routing does not is freed at its own first read of the watch (`PullRequestSubject.mergeRead` tells the bring-up `{ given: false }`), which reads the work item made first before the other. The ask moved before the stage's throw of a failure survived for A6's reason above. The logic cases and the subject's case hold the `Merge` row, and no case holds the ask's place after the throw.

```
agentic mutate src/daemon/daemon-pull-request.ts --timeout 1500 --replace <the ask taken out> --replace 'merge: rows?.merge ?? null' 'merge: "Owlery"' --replace <the ask placed in storeRead> --replace <the ask moved before the throw> --tests "env OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/daemon-stage-turn.test.ts --bail=1" --out "<scratch>/mutants-daemon-pull-request-2"
agentic mutate: 4 mutants, 2 red, 2 SURVIVED, 0 with no verdict (152.6s)
```
