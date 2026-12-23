# Phase 1: 1798039753-the-chain-leaves-other-pull-requests-alone

## What this phase found

**The choices the plan left to the build.**

- The words. A stopped chain says "The chain stopped: the work item's pull request #N merged, so no step of its route is left to run.", in the words of the daemon's own refusal of a start. The stage and the press say "the work item's pull request #N merged, so Owlery opens no other" after a merge, and "the work item's pull request #N was not read again, so Owlery opens no other: <why>" after a read that failed.
- The module takes the store's read of a work item and the subject's acts by name, each a function (`apps/desktop/src/daemon/merged-meanwhile.ts#MergedMeanwhileUses`), so its cases run it on a store of their own. The pull request's subject builds it once.
- When GitHub last changed the pull request starts no last read of its comments, so a comment written right before the merge is not listed in the window.
- Statements beyond *Scope* items 5 and 6 and `## Removes`, for the proofer. In `apps/desktop/src/daemon/daemon-pull-request.ts`, the module's header and the docstring of `storeRead`, each of which lists who reads or stores. In the tests, four cases that count a running chain's calls of `gh`: in `apps/desktop/test/chain-pull-request.test.ts` the case that opens "updates the open pull request of a branch cleared again at a later head", in `apps/desktop/test/chain-pull-request-fork.test.ts` the one that opens "is told from the pull request the work item stores", and in `apps/desktop/test/daemon-pull-request-retry.test.ts` the ones that open "runs the pull request stage alone on a press" and "runs no stage and calls".

**A departure from the frame: one more sentence of the architecture document.** `docs/architecture.md` *Code runs the order, the orchestrator judges* said that each read of a pull request with `gh pr view` by the stage, the watch and the press stores what GitHub says of its merge. The read before the create stores nothing where the pull request has not merged, so the sentence now speaks of each read that one of them stores. Both editions hold it, and `frame/design.md` `## Rule changes` holds an item for it in each edition, which the commit 202585e31 added after the phase.

**Gaps of the frame, filled, for the proofer.**

- Where the work item stores another pull request once GitHub answered the read before the create, as one the look found during a press, that one is read too before a pull request opens.
- Where GitHub gave a merge that no store took, as of a work item deleted meanwhile, no pull request opens either.
- A chain that waits for a session of its work item stops on a merge without waiting for that session to end, since the merge is read before the wait and leaves no stage to wait for.
- After a press that found a merge, the lists go to every client before the refusal, so the window shows the merge.

S2's change of the route that waits for its commit is held by the case of S1. There the change waits for the round under way, and the next turn, which would have committed it, stops first.

The cases that start a daemon were seen red against the four sources as they stood before the change, with `merged-meanwhile.ts` left in place so that the file loads. S1 to S4, S6 to S9 and S11's close failed:

```
agentic red --from 5ef761397 --tests "pnpm --dir apps/desktop exec node scripts/test-in-electron.mjs test/chain-merged-meanwhile.test.ts" apps/desktop/src/daemon/daemon-chain-run.ts apps/desktop/src/daemon/daemon-pull-request.ts apps/desktop/src/daemon/daemon-open-pull-request.ts apps/desktop/src/daemon/pull-request-send.ts
agentic red: red (exit 1 with the paths as 5ef761397 holds them, exit 0 at HEAD bbb6a26ff; 0 of 4 paths did not stand at 5ef761397, and 0 files of HEAD's were taken out; 153.7s)
```

The module's units were seen red against a break of each. `<cases>` is `pnpm --dir apps/desktop exec node scripts/test-in-electron.mjs --bail 1 test/chain-merged-meanwhile.test.ts`, and `<scratch>` the phase's scratch folder. In the first run the fourth break, a merge read and not stored, survived, and the last case of the file gained the assertions on a work item deleted and on a merge stored meanwhile, which the second run shows red:

```
agentic mutate apps/desktop/src/daemon/merged-meanwhile.ts --timeout 2400 --replace 'if (!this.uses.isClosed()) console.error(' 'if (this.uses.isClosed()) console.error(' --replace 'if (stored?.state === "merged") throw' 'if (stored !== null) throw' --replace 'if (stored === null) return;' 'if (stored?.state !== "open") return;' --replace '[read, now].find(' '[now].find(' --replace 'if (now !== null && now.url !== stored.url) await this.beforeCreate(workItemId);' '' --replace 'if (this.uses.isClosed()) throw new Error("the daemon closed");' '' --replace ' || stored.state === "merged" || this.uses.isClosed()) return stored;' ' || this.uses.isClosed()) return stored;' --replace 'read.state !== "merged" || this.uses.isClosed() || item' 'this.uses.isClosed() || item' --replace 'read.state !== "merged" || this.uses.isClosed() || item' 'read.state !== "merged" || item' --replace ' || item?.archivedAt !== null' ' || item === undefined' --replace ' || current?.url !== stored.url || current.state' ' || !current || current.state' --replace ' || current.state === "merged") return read;' ') return read;' --replace '    this.uses.broadcastInbox();' '' --tests "<cases>" --out <scratch>/n1
agentic mutate: 13 mutants, 12 red, 1 SURVIVED, 0 with no verdict (228.3s)
```

```
agentic mutate apps/desktop/src/daemon/merged-meanwhile.ts --timeout 2400 --replace '[read, now].find(' '[now].find(' --replace '[read, now].find(' '[read].find(' --tests "<cases>" --out <scratch>/n7
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (149.3s)
```

Each seam was seen red against its break: the read at the top of a turn and the stop after it in `daemon-chain-run.ts#ChainRunSubject.runChain`, the call before the create in `pull-request-send.ts#sendHead`, what the press and the stage each hand it, and the signal of the daemon's close on the read:

```
agentic mutate apps/desktop/src/daemon/daemon-chain-run.ts --timeout 2400 --replace '        await this.pullRequest.mergedMeanwhile.atTurn(workItemId);' '' --replace '        this.pullRequest.mergedMeanwhile.stopsMerged(workItemId);' '' --tests "<cases>" --out <scratch>/n2
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (85.4s)
```

```
agentic mutate apps/desktop/src/daemon/daemon-pull-request.ts --timeout 2400 --replace 'beforeCreate: () => this.mergedMeanwhile.beforeCreate(item.id)' 'beforeCreate: () => Promise.resolve()' --replace 'cli: async (held) => this.watchCli(await this.commandEnvironment(), ghFolder(held))' 'cli: async (held) => this.githubCli(await this.commandEnvironment(), ghFolder(held), "read the pull request")' --tests "<cases>" --out <scratch>/n5
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (92.2s)
```

A call with one break prints its verdict first and then the failing run, so its verdict line stands here:

```
agentic mutate apps/desktop/src/daemon/pull-request-send.ts --timeout 2400 --replace '    await sending.beforeCreate();' '' --tests "<cases>" --out <scratch>/n3
red: the cases failed against the mutation (exit 1) (205.8s)
```

```
agentic mutate apps/desktop/src/daemon/daemon-open-pull-request.ts --timeout 2400 --replace 'beforeCreate: () => this.pullRequest.mergedMeanwhile.beforeCreate(item.id)' 'beforeCreate: () => Promise.resolve()' --tests "<cases>" --out <scratch>/n4
red: the cases failed against the mutation (exit 1) (675.7s)
```

**The run on the real path.** A probe of one case, run once at `bbb6a26ff` and removed, started a daemon on a copy of the cleared world with the machine's own `gh`, behind a script that noted each call and let reads alone through. The store held pull request #1896 of this repository as closed. A start stopped the chain with "The chain stopped: the work item's pull request #1896 merged, so no step of its route is left to run.", with no stage and no session. The work item stored it as merged, with the merge commit `50364b7c19f59215a913885668cbc76061fb3e26` that `gh pr view 1896` gives. The bare remote held no branch and the worktree's head had not moved. `gh` was called twice: `gh pr view` of the address, and `gh api` for the statuses of the pull request's head.

The suites ran as `node scripts/test-in-electron.mjs test/<file>` in `apps/desktop`: the new file, the test files the phase changed, and the other files *Phases* names.
