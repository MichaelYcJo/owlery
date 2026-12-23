# Grounding: a work item whose worktree is gone frees its base's turn

## Policy clauses

| Policy clause | What it fixes for this work |
|---|---|
| `docs/architecture.md` *Code runs the order, the orchestrator judges*, the rule that opens "Where a work item's merge that Owlery owes waits only for the head to hold the base's tip": one work item of a base at a time, and the list of what ends the wait of the others | *Scope* items 1 and 4. The list names nothing for a read that cannot judge the merge |
| The same rule: a pull request that waits on its checks holds the turn, because its merge would leave every branch brought up beside it without the tip | *Scope* Out 1 and 2: a turn is not freed while checks run, nor at each call of `gh` that fails |
| `docs/architecture.md` *Overall layout*, with the limit in `scripts/file-sizes.mjs` | F6 |

## Facts

- **F1. The defect stands, and what produces it.** The turn is freed in three ways: by what the store holds of the holder, asked when another work item wants the turn; by the holder's own bring-up, where nothing starts; and by what a read of the holder's pull request reports. A holder whose worktree is gone is freed by none of them. The store holds it as before: not archived, its pull request open, its merge chosen, its chain not stopped. The merge read in `apps/desktop/src/daemon/daemon-pull-request.ts` returns before it reports, so the bring-up is not reached either.
- **F2. The paths of the merge read, listed from each of its returns and its one catch** (`executed`, 2026-12-24). A probe ran two work items of one base through a daemon with real git and the suite's stand-in for `gh`, in a clone in the framer's scratch folder: `node scripts/test-in-electron.mjs test/test_tmp_turn.test.ts`. It broke the holder in one way, then had the watch read up to five times.

  | What the read of the holder meets | At `e5d831c61` | With a report added at that place |
  |---|---|---|
  | the worktree's folder is gone | not freed in 5 reads | freed at read 1 |
  | the branch renamed by git outside Owlery | not freed in 5 reads | freed at read 1 |
  | the branch deleted | not freed in 5 reads | the same return as the row before; not run |
  | no directory of records names the branch | not freed in 5 reads | freed at read 1 |
  | an error while the merge is judged: the remote of the holder's base removed, two others left, none named `origin` | not freed in 5 reads, and the log says each time that the merge was not read | freed at read 1 |
  | the worktree's `.git` file gone, its folder standing | freed at read 1, since the routing then does not read and the read reports that | not run |

  The returns left are not the cause. Where GitHub gives the pull request as closed or merged, the store holds that after the read, and it frees the turn. A work item with no branch holds no turn, since both ways of taking one need a branch and nothing takes a stored branch away. Every return after the judgment follows a report.
- **F3. Three other states keep a turn with no end** (`executed` by the same probe at `e5d831c61`, five reads each). They are a holder whose checks still run at each read, a holder GitHub lists no check for, and a holder whose `gh pr view` fails each time while the other's succeeds. The first two are judged and reported, and a report of checks that run or are not listed keeps the turn. GitHub should start no `pull_request` workflow for a pull request that conflicts with its base, so a pull request opened in such a conflict would stay in the second state: `unverified`, and whoever takes that issue answers it with a run on GitHub.
- **F4. States that end by themselves.** A chain that runs keeps the turn until it ends, and one that stopped is freed by the store. A chain that waits on a question or rests on a limit is still read by the watch, so its reads report. A daemon that starts again holds no turn.
- **F5. The cases that stand hold with the reports added** (`executed` in the same clone): `test/daemon-bring-up.test.ts` 23 passed, `test/watch-merge.test.ts` 25 passed, `test/daemon-stage-turn.test.ts` 8 passed. No other test file was run.
- **F6. Size** (`executed`, `wc -l`): `apps/desktop/src/daemon/daemon-pull-request.ts` has 963 lines of the 1,000 that `apps/desktop/test/file-sizes.test.ts` allows, and `apps/desktop/test/daemon-bring-up.test.ts` has 616.
- **F7. Time.** Each broken state took the probe 2.4 to 2.7 seconds where the turn was freed at the first read (`executed`, on a loaded machine). #1814 lists `apps/desktop/test/daemon-bring-up.test.ts` past its layer's budget in a loaded whole run, 80.3 s of 60 s.
- **F8. What the probe did not reach.** GitHub was a stand-in throughout, since a run on GitHub pushes a branch and merges a pull request.

## Alternatives dropped

| Approach | Failure scenario | Why dropped |
|---|---|---|
| The one step the issue names, a report at the return of a gone folder alone | A person renames the holder's branch in a terminal, and the next work item of the base waits with no end | The same missing report stands at three other places (F2) |
| The turn asks the disk whether the holder's folder stands, when another work item wants it | As above for the branch, the records and the error, and the turn gains a second reader of the worktree | It covers one of the four places |
| Free the turn after a time, or after a count of reads | A pull request whose checks run longer than the bound loses its turn, and its merge leaves the next branch without the tip | A limit answers the symptom, and the cause is a report that is missing |
| Free the turn at a failed call of `gh` too | One break of the network frees the turn while the holder's checks run, and the next work item runs a gate and a hosted run that the holder's merge wastes | The read found nothing of the work item (*Scope* Out 2) |
| Free the turn only after the same failure at several reads | A count kept for each holder, for a failure of git that passes by itself | What a freed turn costs is one bring-up beside the holder, as after a start of the daemon |
| Replace the turn in memory by one worked out from the store at each read | What a read finds of the checks, the routing and the inspection would have to be stored, with a change of the stored pull request | The structure is sound once every read reports, which F2 shows |
| A module of its own for the report | A module that holds one call | The report is part of what the merge read answers for, and no subject is new |
