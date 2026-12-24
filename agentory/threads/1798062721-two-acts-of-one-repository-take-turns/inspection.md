# Inspection: 1798062721-two-acts-of-one-repository-take-turns

The red runs were made in a clone at the audited commit, in `apps/desktop`, as `node scripts/test-in-electron.mjs <file> -t <case>`. "Base code" is the named files of `apps/desktop/src/daemon` as the base holds them, with the cases of HEAD. At HEAD the seven changed test files pass together, 119 cases.

## Claims re-run

| Claim | Source | Command | Result |
|---|---|---|---|
| T1 is red without the turn | `trail/phases/phase-1.md`, T1's `agentic red` | `config-turns.test.ts -t 'T1\|T2'` on the base code of `github.ts`, `worktrees.ts`, `worktree-loss.ts` | holds: three writes began where one should |
| T2's two cases are red without the turn | `trail/phases/phase-1.md`, T2's `agentic red` | the same run | holds: seven lines of writes where one should stand, and git's words of the lock on the push |
| T5 is red without the read before the write | `trail/phases/phase-1.md`, T5's `agentic red` | `pull-request.test.ts -t T5` on the base code of `github.ts` | holds: `could not lock config file` |
| Two chains of a running daemon that push at once are red without the turn | `trail/phases/phase-1.md`, the case of the two chains | `daemon-usage-hold.test.ts -t 1569` on the base code of `github.ts` | holds: three lines of writes where one should stand |
| A failure passed on to the next turn is caught | `trail/phases/phase-1.md`, the mutation of `inConfigTurn` | `newest.set(repository, done)` in place of `ended`, `config-turns.test.ts -t T3` | holds: the second turn never begins |
| The folder as the key is caught | `trail/phases/phase-1.md`, the same mutation | the folder in place of the common git folder, `config-turns.test.ts -t T1` | holds: three writes began where one should |
| P1 with P2, P3, P5, R1 with R2, and R3 are red before the phase | `trail/phases/phase-2.md`, the `agentic red` of phase 2 | `daemon-open-pull-request.test.ts daemon-route-commit.test.ts -t '967\|987'` on the base code of the whole folder | holds: those five cases fail, and P4 passes, as the record says |
| The press without the worktree's turn is caught | `trail/phases/phase-2.md`, the mutation of the press | `act()` in place of the turn, `-t '967 P[13]'` | holds: both cases fail |
| The press without its first check of the close is caught | `trail/phases/phase-2.md`, the same mutation | the first `isClosed` check taken out, `-t '967 P5'` | holds: `gh` got further calls |
| P4 is red with a press that never ends | `trail/phases/phase-2.md`, P4's mutation | an endless wait after the refusal, `-t P4` | holds: the start never goes on |
| R1 with R2, and R3, are red without the pass's check | `trail/phases/phase-2.md`, the mutation of `daemon-word.ts` | the check of `routeRunning` taken out of the pass, `daemon-route-commit.test.ts -t 987` | holds: the next try came 82 ms after the release where 1,500 were owed, and the pass queued a try behind the second change's |
| The count that takes another try's mark away is caught | `trail/phases/phase-2.md`, the mutation of `whileCounted` | `others >= 0` in place of `others === 0`, `word-tries.test.ts` | holds |
| C1 is red with the earlier repair of #956 taken out | `trail/phases/phase-2.md`, C1's mutation | the start waits for the turn and then makes its checks outside it, `daemon-line-comments.test.ts -t '#956'` | holds: the send committed and answered `lineCommentsSent` |
| Under a held config lock a rename and a tracking branch fail though git made them, and a removal ends well and leaves the section | `trail/phases/phase-1.md`, its first finding | `git branch -m`, `-D` and `--track` beside a `config.lock` in a scratch clone | holds: exit 128, 0 and 1, both branches made, the section left |
| `git switch -c` from a detached `HEAD` writes no section | `trail/rounds/round-1.md`, *Probes* | the same scratch clone, with `branch.autoSetupMerge=always` | holds: no section, so `worktrees.ts#makeBranch` is no fifth writer |

## The change against the issue

| Item of the issue | Read against | Result |
|---|---|---|
| #1569: what takes the config lock beside the stage is named | `apps/desktop/src/daemon/config-turns.ts`, its opening comment; each git command under `apps/desktop/src/daemon` | holds: the four writers are named, and the search found no other that writes a shared `config` |
| #1569: the case or the code no longer meets it | `github.ts#writeUpstream`, `worktrees.ts#createWorktree`, `worktrees.ts#renameBranch`, `worktree-loss.ts#removeBranch` | holds for the daemon's own writes. A git of another process can still hold the lock, which `docs/architecture.md` and `changelog.md` say |
| #956: a start and a send take one turn, so the second reads what the first committed or started | `daemon-chain-start.ts#beginChain`, `daemon-line-comments.ts#commitBatch` | holds: both read what runs inside the worktree's turn. An earlier change made it so |
| #956: a case orders the two so that the window opens, red before the fix | `apps/desktop/test/daemon-line-comments.test.ts`, C1 | holds: red with that repair taken out |
| #967: a start is refused during a press, or waits for it and reads the pull request it opened | `daemon-open-pull-request.ts#openAtRequest`, `daemon-chain-start.ts#beginChain` | holds by the wait |
| #967: a case starts the chain during a held press and reads one push and one pull request | `apps/desktop/test/daemon-open-pull-request.test.ts`, P1 and P2 | holds, with a stand-in for `gh` |
| #987: one try at a time, whichever of the request and the pass started it | `daemon-route.ts#countedTry`, `daemon-word.ts#passWords` | holds: the request's try is counted in the same step that queues it |
| #987: the request's try held in its commit, the pass run, no second try started | `apps/desktop/test/daemon-route-commit.test.ts`, R1 and R3 | holds |

Two turns that wait on each other: none was found. A step of the queue of changes and a base's turn wait for a worktree's turn, a worktree's turn waits for the config's turn, and the config's turn waits for git alone. The press awaits git, `gh`, the login shell's environment and the ledger's entries on their way. An act in a worktree's turn that owes a step of the queue does not await it. Each turn goes on after a throw, and the press's after a time limit and at the close, by the runs above.

## Notes

| Record | What HEAD or the issue gives |
|---|---|
| `frame/plan.md`, *Alternatives considered*, the row on the press: "each call is bounded" | The push, git's write of the upstream and each call of `gh` are bounded at 60 seconds each, one after another. The press's own reads of git have no limit, as `gaps.md` *Not done* says |

```aicd
target: a4170ce56f92e39e4403c5f98a91c4eb7bb1af10 against 5bd26c99701cc7598ec60cc69e5f4fd9e4b3dec4
Verdict: cleared
```
