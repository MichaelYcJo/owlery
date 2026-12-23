# Phase 2: 1798062721-two-acts-of-one-repository-take-turns

## What this phase found

**The press asks for no turn that waits for it.** What the press awaits was read from `daemon-open-pull-request.ts#OpenPullRequestSubject.press` down: `pressPlan`'s reads of git, the login shell's environment, `ledger.ts#Ledger.readSettled`, which waits for entries of ended sessions alone, `testRunnerAt` and `recordedBase`, and `sendHead` with `MergedMeanwhile.beforeCreate`. None calls `inWorktree`, `queueChange` or a base's turn. The one turn inside is the repository's config, whose act awaits git alone (H1). `storeRead`, `scheduleWatch` and `addHotfixPullRequest` await nothing. This matters since a chain's start holds the queue of changes while it waits for the worktree's turn. The case of P1 and P2 runs both to their end, and would stand still if either waited on the other. Judged against `docs/architecture.md` *Overall layout*.

**The turn goes on however the press ends.** The case of P4 holds three ends: `gh` refuses, a call runs into its limit, and the press is refused before a call. The case is green against the code before the change too, where a start waited for no press, so it was seen red against a press that never gives its turn back. git's push, git's write of the upstream and each call of `gh` carry the daemon's limit. The press's own reads of git carry none, as a start's checks carry none.

**The press refuses first where the daemon closed.** The frame's P5 asks that a press whose turn comes after the close call neither git nor `gh`. Its check of the close stood after its reads of git alone, so one stands before them now. In the close, a press now has the wait of a commit before its calls are ended. The case of a press that the close cuts names a wait of 200 ms, and asserts no length of it.

**Choices taken from the `left to the build` rows.** The mark counts through `word-tries.ts#whileCounted`, which gives a try's count back in a `finally`, so a try that throws holds the pass off no longer than it ran. `routeRunning` is a map from a work item's id to its count. The pass alone reads it, and the same check in `RouteSubject.tryRoute` went, since no case could tell it from the pass's. The press is given `WordSubject.inWorktree` by the wiring, as the line comments are. Its own queue of presses went: the worktree's turn orders two presses of one work item, and a set of the presses that have not ended is what the close waits for.

**The chain's own commit of a route change is not counted.** The pass starts no try while the chain runs (`word-tries.ts#tryHeld`), so it needs no mark.

**Comments rewritten.** On what takes the worktree's turn: `daemon.ts`, `daemon-parts.ts`, `daemon-word.ts`, `daemon-work-items.ts` and `daemon-chain-start.ts`. On whose tries the mark holds: `daemon.ts`, `daemon-word.ts` and `daemon-route.ts`. On what ends a press at the close: `daemon.ts`.

**Runs.** Each ran in `apps/desktop` as `node scripts/test-in-electron.mjs <files>`, and exited 0. The broad run answers for the other files `tests-reading.mjs` prints, nearly every daemon file.

- `word-tries`, `daemon-open-pull-request`, `daemon-open-pull-request-pane`, `daemon-route-commit`, `daemon-route-commit-panes`, `daemon-line-comments`, `daemon-hand-git`, `daemon-hand-save`, `daemon-word`, `daemon-word-panes`, `daemon-word-questions`, `chain-route-change`, `citations`: 153 cases
- `chain-start`, `chain-start-stopped`, `chain-pull-request`, `chain-resume`, `daemon-pull-request`, `daemon-pull-request-retry`, `daemon-new-inspection`, `daemon-restart`, `daemon-usage-hold`, `daemon-merge-pull-request`, `file-sizes`: 195 cases

`node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` printed no line, with phase 1's rewritten cases among those it read.

P1 with P2, P3, P5, R1 with R2, and R3, seen red against the code before the phase. P4 was green there, as said above:

```
agentic red --from 2591a79e8 --timeout 500 --tests 'pnpm --dir apps/desktop exec node scripts/test-in-electron.mjs test/daemon-open-pull-request.test.ts test/daemon-route-commit.test.ts -t "967|987"' apps/desktop/src/daemon
agentic red: red (exit 1 with the paths as 2591a79e8 holds them, exit 0 at HEAD 50f1975d5; 0 of 1 paths did not stand at 2591a79e8, and 0 files of HEAD's were taken out; 91.6s)
```

C1, seen red with the repair of `c1dc81e7b` taken out of `ChainStartSubject.beginChain`: the start waits for the turn as before that commit, and then makes its checks and stores its chain outside it. The send then commits its batch and answers `lineCommentsSent`. OLD is the statement `const started = ...` with the `wordCommits.set` after it, and NEW is `await this.wordCommits.get(worktree);` with the same act run outside the turn:

```
agentic mutate apps/desktop/src/daemon/daemon-chain-start.ts --timeout 400 --replace OLD NEW --tests "pnpm --dir apps/desktop exec node scripts/test-in-electron.mjs test/daemon-line-comments.test.ts -t '#956'"
red: the cases failed against the mutation (exit 1)
```

P4, seen red with a press that never ends after its refusal:

```
agentic mutate apps/desktop/src/daemon/daemon-open-pull-request.ts --timeout 400 --replace 'message: error instanceof Error ? error.message : String(error) });' 'message: error instanceof Error ? error.message : String(error) }); await new Promise(() => undefined);' --tests "pnpm --dir apps/desktop exec node scripts/test-in-electron.mjs test/daemon-open-pull-request.test.ts -t 'P4' --bail 1"
red: the cases failed against the mutation (exit 1) (81.5s)
```

The press without the worktree's turn, and without its first check of the close:

```
agentic mutate apps/desktop/src/daemon/daemon-open-pull-request.ts --timeout 400 --replace 'worktree === undefined ? act() : this.inWorktree(worktree, act)' 'act()' --replace '    if (this.isClosed()) throw new Error(pressSays("the daemon closed"));\n    const turn' '    const turn' --tests "pnpm --dir apps/desktop exec node scripts/test-in-electron.mjs test/daemon-open-pull-request.test.ts -t 967 --bail 1"
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (53.3s)
```

`word-tries.ts#whileCounted`: one in place of the count, a try that takes the other's mark away, a mark that stays, and the count given back only where the try does not throw:

```
agentic mutate apps/desktop/src/daemon/word-tries.ts --replace '(running.get(id) ?? 0) + 1' '1' --replace 'if (others === 0)' 'if (others >= 0)' and two more pairs, --tests "pnpm --dir apps/desktop exec node scripts/test-in-electron.mjs test/word-tries.test.ts --bail 1"
agentic mutate: 4 mutants, 4 red, 0 SURVIVED, 0 with no verdict (4.9s)
```

The seams of the mark. The request's try without it was red. The check in `RouteSubject.tryRoute` taken out survived, and the check then went, as said above. The pass's check, the one left, was red:

```
agentic mutate apps/desktop/src/daemon/daemon-route.ts --replace 'await this.countedTry(held);' 'await this.commitRouteChange(held, false);' --replace '    if (this.routeRunning.has(held.item.id)) return;\n' '' --tests "pnpm --dir apps/desktop exec node scripts/test-in-electron.mjs test/daemon-route-commit.test.ts -t 987 --bail 1"
agentic mutate: 2 mutants, 1 red, 1 SURVIVED, 0 with no verdict (13.3s)
agentic mutate apps/desktop/src/daemon/daemon-word.ts --replace ' && !this.routeRunning.has(id)) {' ') {' --tests "pnpm --dir apps/desktop exec node scripts/test-in-electron.mjs test/daemon-route-commit.test.ts -t 987 --bail 1"
red: the cases failed against the mutation (exit 1) (12.6s)
```
