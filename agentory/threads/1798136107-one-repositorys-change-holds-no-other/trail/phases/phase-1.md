# Phase 1: 1798136107-one-repositorys-change-holds-no-other

## What this phase found

For phase 2:

- Every block is chosen by `PortClaims.claim` of `apps/desktop/src/daemon/port-claims.ts`, which reads the store and the keeper at the choice's own turn. No maker relies on the order of the changes for its block any more.
- A creation that took a ready worktree lets the block it chose go when it ends, not when it takes. Until then a choice of another repository passes that block by.
- The two holds pass the repository's id to `turnSoon`. Each `queueChange` they call sits where `held.repository` or that id is at hand, so the step can name its repository there.
- `apps/desktop/test/usage-hold-turns.test.ts` runs the steps of two repositories side by side, as the order for each repository will. C1 and C2 with a held change of one repository, in a queue that keeps an order for each, are still phase 2's.
- The hold on the usage limit keeps one timer for the chains of every repository. It only reads the daemon's memory and then asks for the turns that are owed.

The ways out of each maker of a block, and what holds each (P3). The class was listed from the calls of `claim` and `hold` that `git grep -nE "portClaims\.(claim|hold)" -- apps/desktop/src` prints, and each call was followed to every return and throw after it:

| Maker | Way out | Held by |
|---|---|---|
| A choice (`PortClaims.claim`) | the probe throws: nothing is held, and the next choice runs | `test/port-claims.test.ts`, "go on after a probe that throws" |
| | no block is free: the hold is on none | the cases of P4 in `test/daemon-creation-ports.test.ts` and `test/daemon-archive-panes.test.ts` |
| A creation (`daemon-creation.ts#createWorkItem`) | it fails before the choice, or the choice throws: it holds nothing yet | the line `claim?.done()` of its `finally` |
| | a hook refuses, and what was made is undone | `test/daemon-creation-issues.test.ts`, "undoes a creation from an issue whose commit a hook refuses", over a running daemon and a real hook |
| | the daemon's close ends it | `test/daemon-worktree-making.test.ts`, "is ended once the close's wait is over", for each kind of creation |
| | it stored its work item, whose block a delete then frees | `test/daemon-work-items-archive.test.ts`, "frees the block of a work item a delete takes out of the store" |
| | it took a ready worktree and did not use the block, or it fails after its work item is stored | the same `finally` |
| | its turn comes after the close | the step does not run, so nothing is chosen: `daemon.ts#queueChange` |
| A hand-over (`daemon-creation.ts#handIssuesOver`) | an issue after the first fails, with the blocks of those before it | `test/daemon-creation-issues.test.ts`, "undoes a hand-over of two issues whose second commit a hook refuses" |
| | the daemon's close ends it | `test/daemon-worktree-making.test.ts`, "is ended in a hand-over of two issues and in a restore too" |
| | it stored every work item, or fails between two stores | the loop of its `finally`, the same line |
| The daemon's start (`daemon-creation.ts#portsAtStart`) | the block is stored, or the store throws | `test/daemon-start-ports.test.ts`, "gives each work item of a repositories.json"; the `finally` for the throw |
| A restore (`daemon-archive.ts#restoreRemoved`) | it is refused or ended before the folder stands | it has chosen nothing: the choice stands after `restoreFromStore` |
| | the block is stored, or the store throws | `test/daemon-archive.test.ts`, "leaves a work item as it was, its block held"; the `finally` for the throw |
| The making of a ready worktree (`ready-worktree.ts#make`) | git or a hook refuses | `test/ready-worktree-ports.test.ts`, "is held while git makes the worktree" |
| | the daemon's close ends it | the same file, "is free again where the daemon's close ends the making" |
| | it stands: the keeping lists the block before the hold goes, with no wait between | the same file, the first case |
| The take of a ready worktree (`ready-worktree.ts#take`) | it takes none: the hold comes after every check | the line's place |
| | git refuses the move | the same file, "is free again where git refuses the take" |
| | the creation stores its work item or fails, and calls `done` | the same file, "is given to no other choice from the take"; the call is in the creation's `finally` |

A hold lives in memory alone, so a daemon that is killed leaves none behind.

Choices from the `left to the build` rows of `frame/plan.md`:

- The hold on a taken ready worktree's block stands in `port-claims.ts`, as `PortClaims.hold`. The keeper takes it in the same turn of the event loop in which it stops listing the block.
- Cases stand in the new files `test/port-claims.test.ts` (P1, P2, P3), `test/ready-worktree-ports.test.ts` (P2, P3) and `test/usage-hold-turns.test.ts` (C1, H2), in one new case of `test/prerequisites-turn.test.ts` (C2, H2), and as assertions added to the cases the table names. They are the ones the `check:` line of the added rule can name for the ports.
- Comments on two choices of a block apart: the four R2 marks `rewritten` were rewritten or removed, and so were the head of `worktree-ports.ts`, its `chooseBlock`, and `ReadyTaken` of `ready-worktree.ts`. R1's rows on the two holds were rewritten for a turn of each repository, and still say "the queue of changes", which is one until phase 2.

No departure from the frame and no gap of it was found.

`seen red`, the two holds against the code before the phase:

```
agentic red --from 9602e2d4d --timeout 1200 --tests "pnpm --dir apps/desktop exec node scripts/test-in-electron.mjs test/prerequisites-turn.test.ts" apps/desktop/src/daemon/daemon-prerequisites.ts
agentic red: red (exit 1 with the paths as 9602e2d4d holds them, exit 0 at HEAD ef28f379c; 0 of 1 paths did not stand at 9602e2d4d, and 0 files of HEAD's were taken out; 1059.4s)
```

```
agentic red --from 9602e2d4d --timeout 1200 --tests "pnpm --dir apps/desktop exec node scripts/test-in-electron.mjs test/usage-hold-turns.test.ts" apps/desktop/src/daemon/daemon-usage-hold.ts
agentic red: red (exit 1 with the paths as 9602e2d4d holds them, exit 0 at HEAD ef28f379c; 0 of 1 paths did not stand at 9602e2d4d, and 0 files of HEAD's were taken out; 10.9s)
```

The mutants, each run with `--tests "node scripts/test-in-electron.mjs --bail=1 <the files named>"` in `apps/desktop`:

| File | What each mutant broke | Cases | Result |
|---|---|---|---|
| `port-claims.ts` | choices side by side; the held blocks not read; `done` freeing nothing; a throw holding back the next choice | `port-claims.test.ts` | 4 red |
| `ready-worktree.ts` | no hold at the take; `done` keeping it; the making keeping it | `ready-worktree-ports.test.ts` | 3 red |
| `daemon-creation.ts` | the creation's `finally`; the hand-over's | `daemon-creation-issues.test.ts`, and again `daemon-worktree-making.test.ts` | 2 red in each |
| `daemon-creation.ts` | the start's `finally` | `daemon-start-ports.test.ts` | red |
| `daemon-archive.ts` | the restore's `finally` | `daemon-archive.test.ts` | red |
| `daemon-wiring-sessions.ts` | the seam: a choice that does not read the keeper's blocks, or the store's | `daemon-ready-worktree.test.ts`, `daemon-start-ports.test.ts` | 2 red |
| `daemon-usage-hold.ts` | a turn over every repository; no turn at the start; a second turn asked for; a turn asked for once only | `usage-hold-turns.test.ts` | 4 red |
| `daemon-prerequisites.ts` | a turn over every repository; a turn that waits for the others'; the close waiting for one alone; what was seen never forgotten | `prerequisites-turn.test.ts` | 4 red |
| `daemon-prerequisites.ts` | no turn at the start, which survived `prerequisites-turn.test.ts` | `daemon-prerequisites.test.ts`, "at the next daemon's start" | red |

Three of those batches as typed, each in `apps/desktop`; every mutant of the other rows takes out the one `done()` line or the one argument its row names:

```
agentic mutate src/daemon/port-claims.ts --cwd . --replace 'const chosen = this.choosing.then(' 'const chosen = Promise.resolve().then(' --replace ', ...[...this.held].map(({ ports }) => ports)' '' --replace 'void this.held.delete(claim)' 'undefined' --replace 'this.choosing = chosen.catch(() => undefined);' 'this.choosing = chosen; chosen.catch(() => undefined);' --tests "node scripts/test-in-electron.mjs --bail=1 test/port-claims.test.ts"
mutant 4: red (exit 1, 3.4s)
```

```
agentic mutate src/daemon/daemon-usage-hold.ts --cwd . --replace 'this.resting().filter(({ repository }) => repository.id === repositoryId)' 'this.resting()' --replace 'for (const { repository } of this.resting()) this.turnSoon(repository.id);' '' --replace 'if (this.queued.has(repositoryId)) return;' '' --replace '      this.queued.delete(repositoryId);' '' --tests "node scripts/test-in-electron.mjs --bail=1 test/usage-hold-turns.test.ts"
agentic mutate: 4 mutants, 4 red, 0 SURVIVED, 0 with no verdict (8.2s)
```

```
agentic mutate src/daemon/daemon-prerequisites.ts --cwd . --replace 'this.resting().filter(({ repository }) => repository.id === repositoryId)' 'this.resting()' --replace '(this.turns.get(repositoryId) ?? Promise.resolve())' 'Promise.all(this.turns.values())' --replace 'for (const { repository } of this.resting()) this.turnSoon(repository.id);' '' --replace 'Promise.all(this.turns.values()).then(() => undefined)' '[...this.turns.values()].at(-1) ?? Promise.resolve()' --replace 'if (!waiting.has(id)) this.seen.delete(id);' '{}' --tests "node scripts/test-in-electron.mjs --bail=1 test/prerequisites-turn.test.ts"
agentic mutate: 5 mutants, 4 red, 1 SURVIVED, 0 with no verdict (132.8s)
```

`node apps/desktop/scripts/tests-reading.mjs` prints 410 files for the phase's paths, near the whole suite, so the phase ran those it changed and those whose cases reach a creation, a restore, a ready worktree, the start's blocks, the two holds or the close, with the cases that read the folders as text. The broad run answers for the rest.
