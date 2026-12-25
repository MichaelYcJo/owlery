# Inspection: 1798136107-one-repositorys-change-holds-no-other

The runs were made in `apps/desktop` of a clone at the audited commit, each unit broken there, the cases run with `node scripts/test-in-electron.mjs <files>`, and the unit restored. `git status --porcelain` of the clone was empty before the runs and after them.

## Claims re-run

| Claim | Source | Command | Result |
|---|---|---|---|
| The hold on the usage limit was red against the code before the phase | `trail/phases/phase-1.md`, the second `agentic red` | `daemon-usage-hold.ts` as `9602e2d4d` holds it, `test/usage-hold-turns.test.ts` | holds: both cases fail, the first with one turn asked for in place of two |
| A turn of the usage hold over every repository is red | `trail/phases/phase-1.md`, the mutants' table | the filter by repository taken out of `turn`, the same file | holds: both cases fail, on the chains started |
| Held blocks not read are red | `trail/phases/phase-1.md`, the mutants' table | the held blocks taken out of `PortClaims.claim`, `test/port-claims.test.ts` | holds: 3 cases fail, each on a block given twice |
| No hold at the take of a ready worktree is red | `trail/phases/phase-1.md`, the mutants' table | `portClaims.hold` taken out of `ReadyKeeper.take`, `test/ready-worktree-ports.test.ts` | holds: the case of the take fails, on the block given |
| One order for all is red | `trail/phases/phase-2.md`, the mutants' table | `orderOf` giving one name, `test/change-queue.test.ts`, and `test/daemon-two-repositories.test.ts -t S1` | holds: 4 cases of the first fail, and in the running daemon the creation of the other repository is not answered |
| A later step that waits for the end and not the place is red | `trail/phases/phase-2.md`, the mutants' table | `placing` set to the step's end, `test/change-queue.test.ts` | holds: 5 cases fail |
| One order for the steps of no repository is red, and so is an end that does not wait for a folder's read | `trail/phases/phase-2.md`, the first batch as typed | the two replacements of that batch, one at a time, the same file | holds: one case fails for each, on the promise named |
| The archive and the restore naming no work item are red | `trail/rounds/round-1.md`, the answer of finding 2 | `{ workItem: -1 }` in both calls of `daemon-archive.ts`, `test/changes-named.test.ts` | holds: the table of the named steps fails |
| One order for the presses of every repository is red | `trail/rounds/round-1.md`, the answer of finding 1 | every press queued under one checkout in `daemon-releases.ts`, `test/daemon-releases.test.ts -t '#1981'` | holds: the press of the other repository is not answered |
| The one promise of the changes and its queueing are gone | `frame/design.md` `## Removes` | `git grep -nw changing -- apps/desktop scripts`, and a search of the comments, the cases and the documents joined over their line breaks for the words of one queue, one order, every step and every repository | holds: no unit of either stands, and no sentence states the removed rule of the tree at HEAD |

## The change against the issue

| Item of the issue | Read against | Result |
|---|---|---|
| **another repository** | `apps/desktop/src/daemon/change-queue.ts#ChangeQueue`, the repository each caller of `queueChange` names, and `apps/desktop/test/daemon-two-repositories.test.ts` (S1), over a running daemon and a hook that hangs | holds |
| **the same repository** | the same module, and the same file (S2): a main folder, a folder inside it, a linked worktree and an id, answered in the order asked | holds |
| **two repositories whose folders bear one name** | `change-queue.ts#orderOf`, and `apps/desktop/test/change-queue.test.ts` (S3) | holds |
| **ports** | `apps/desktop/src/daemon/port-claims.ts`, each maker's `done` in a `finally`, `apps/desktop/test/port-claims.test.ts` and `daemon-two-repositories.test.ts` (P1) | holds |
| **chains** | `turnSoon` and `turn` of `daemon-usage-hold.ts` and `daemon-prerequisites.ts`, `apps/desktop/test/usage-hold-turns.test.ts` and `apps/desktop/test/prerequisites-turn.test.ts` (C1, C2) | holds |
| **the start and the close** | `ChangeQueue.first` and `ended`, `daemon.ts#Daemon.close`, and `daemon-two-repositories.test.ts` (S6, S7) | holds |
| The one promise goes and its queueing lands in `change-queue.ts` | `apps/desktop/src/daemon/daemon.ts`, `apps/desktop/src/daemon/change-queue.ts` | holds |
| The rule in *Overall layout* of `docs/architecture.md` and in *전체 구성* of `docs/architecture.ko.md` | both editions at HEAD | holds: the wording differs from the issue's, each part of the rule stands, and the two editions say one thing. A chain's start is named in the rule on the starts, which both editions now give to the repository's order |
| The release note | `changelog.md` | holds: no sentence of it is contradicted by HEAD or the issue |

## Notes

No note.

```aicd
target: 70c5b594562c18d68025ec9a7935f6b7f38317d5 against 94d1aa6d4f58e724f10e8884a6b876a5a6a6ec91
Verdict: cleared
```
