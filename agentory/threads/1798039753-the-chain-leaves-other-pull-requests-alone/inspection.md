# Inspection: 1798039753-the-chain-leaves-other-pull-requests-alone

`<case file>` is `test/chain-merged-meanwhile.test.ts`, and `<run>` is `node scripts/test-in-electron.mjs <case file>` in `apps/desktop` of a clone of the branch at f2ec7ef4f. Each such run was taken at that commit. The rows that were read were read at 1b2e3d404, and the comments and docstrings changed since at f2ec7ef4f: between the two, outside the records, the diff changes comments of four source files alone.

## Claims re-run

| Claim | Source | Command | Result |
|---|---|---|---|
| The cases that start a daemon fail against the code before the change | `trail/phases/phase-1.md`, the `agentic red` call | `<run>` with each changed file of `apps/desktop/src` but `merged-meanwhile.ts` as 3703de544 holds it | holds: 14 of 18 cases failed, each of the first group, and 18 passed with the code put back |
| The read at the top of a turn is held by a case | `trail/phases/phase-1.md`, the run on `daemon-chain-run.ts` | `<run>` with the call of `atTurn` in `runChain` taken out | holds: 6 cases failed |
| The stop after that read is held by a case | `trail/phases/phase-1.md`, the run on `daemon-chain-run.ts` | `<run>` with the call of `stopsMerged` in `runChain` taken out | holds: 2 cases failed |
| A session that starts later in a turn is held back by a read of its own | `trail/rounds/round-2.md`, the confirmation of `round-1#1` | `<run>` with the call of `atTurn` in `runStage` taken out | holds: 5 cases failed |
| A second run of a check is held back by a read of its own | `trail/rounds/round-2.md`, the first broken run of *Probes* | `<run>` with the call of `atTurn` in `gateRun` taken out | holds: 2 cases failed, the second run and the crafter's pass |
| The call before the create is held by a case | `trail/phases/phase-1.md`, the run on `pull-request-send.ts` | `<run>` with `await sending.beforeCreate();` taken out of `sendHead` | holds: 3 cases failed |
| What the press hands the sending is held by a case | `trail/phases/phase-1.md`, the run on `daemon-open-pull-request.ts` | `<run>` with the press's `beforeCreate` answering at once | holds: 1 case failed, the press's |
| The daemon's close ends the read under way | `trail/phases/phase-1.md`, the run on `daemon-pull-request.ts` | `<run>` with `githubCli` in place of `watchCli` in the reads' `cli` | holds: 1 case failed, the close's |
| A pull request stored meanwhile is read too before a create, and a merge that no store took holds the create back | `trail/phases/phase-1.md`, the runs on `merged-meanwhile.ts` | `<run>` with the second read taken out of `beforeCreate`, then with `[now].find(` in place of `[read, now].find(` | holds: 1 case failed under each |
| The two assertions of `## Removes` are gone, and no sentence outside the records states them | `frame/design.md` `## Removes` | read `apps/desktop/test/chain-pull-request.test.ts`; `git grep` on `calls no gh`, `calls gh no more` and `no call of gh` in `docs` and `apps/desktop` | holds: both cases assert the reads instead, and the search, a sample, gave no sentence that states the old fact |

## The change against the issue

| Item of the issue | Read against | Result |
|---|---|---|
| A chain whose pull request merged while it ran stops at its next stage, with a sentence that says so, and opens no pull request | `apps/desktop/src/daemon/daemon-chain-run.ts`, `runChain`; `apps/desktop/src/daemon/daemon-chain-stage.ts`, `runStage`; `apps/desktop/src/daemon/daemon-gate.ts`, `gateRun`; `apps/desktop/src/daemon/pull-request-send.ts`, `sendHead` | holds |
| A start pressed after a merge on GitHub reads the pull request before the first stage runs | `apps/desktop/src/daemon/daemon-chain-run.ts`, the first act of each turn | holds |
| Each sentence of `changelog.md` | HEAD and the issue body | holds |
| Each sentence the change adds to `docs/architecture.md` and `docs/architecture.ko.md` | HEAD | holds |
| Each comment and docstring the change adds or rewrites | HEAD | holds. The comment the first verdict withheld on, now at `apps/desktop/src/daemon/daemon-chain-run.ts:483`, names the reads for a merge and the pull request stage's store apart, as `apps/desktop/src/daemon/daemon-pull-request.ts:325` has it. The headers of `daemon-pull-request.ts`, `daemon-pull-request-comments.ts` and `merged-meanwhile.ts` hold against the calls at `daemon-pull-request.ts:326`, `:526` and `:809`, and against each call of `viewPullRequest` |

## Notes

No note.

```aicd
target: 1b2e3d404 against 3703de544
Verdict: withheld reason: the comment the build added at `apps/desktop/src/daemon/daemon-chain-run.ts:483` says that a running chain's turns and stages read the pull request for a merge alone, and the code contradicts it: the pull request stage reads it whole with `gh pr view` and stores it (`apps/desktop/src/daemon/daemon-pull-request.ts:320` and `:323`), as the comment on `watches` in `apps/desktop/src/daemon/pull-request-watch.ts` says
```

```aicd
target: f2ec7ef4f against 3703de544
Verdict: cleared
```
